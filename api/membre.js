const { get, put, del, BlobPreconditionFailedError } = require("@vercel/blob");
const {
  randomBytes,
  createHash,
  timingSafeEqual,
  scrypt,
} = require("node:crypto");
const derive = require("node:util").promisify(scrypt);
const random = () => randomBytes(32).toString("base64url");
const hash = (x) => createHash("sha256").update(x).digest("hex");
const match = (a, b) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const age = 86400 * 14;
const store = {
  async read(key) {
    const obj = await get(key, { access: "private", useCache: false });
    if (!obj) return null;
    if (obj.statusCode !== 200) throw Error("storage");
    return {
      value: await new Response(obj.stream).json(),
      etag: obj.blob.etag,
    };
  },
  async write(key, value, etag) {
    await put(key, JSON.stringify(value), {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
      ...(key.startsWith("limits/") ? { ttlDays: 1 } : {}),
      ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
    });
  },
  async remove(key, etag) {
    await del(key, { ifMatch: etag });
  },
};
const passwordHash = async (password, salt) =>
  (
    await derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 })
  ).toString("hex");
const maps = [
  "attempts",
  "done",
  "answers",
  "passed",
  "checks",
  "notes",
  "days",
  "dayNotes",
];
function valid(s) {
  return (
    s?.version === 1 &&
    typeof s.last === "string" &&
    typeof s.start === "string" &&
    Number.isInteger(s.goal) &&
    maps.every(
      (k) =>
        s[k] &&
        Object.getPrototypeOf(s[k]) === Object.prototype &&
        Object.entries(s[k]).every(
          ([id, v]) =>
            /^[a-z0-9-]{1,60}$/.test(id) &&
            (["notes", "dayNotes"].includes(k)
              ? typeof v === "string"
              : ["answers", "checks"].includes(k)
                ? Array.isArray(v) &&
                  v.every(
                    (item) =>
                      item === null ||
                      typeof item === "boolean" ||
                      Number.isInteger(item),
                  )
                : k === "attempts"
                  ? Number.isInteger(v)
                  : typeof v === "boolean"),
        ),
    )
  );
}
const fail = (status) => {
  throw Object.assign(Error(), { status });
};
function handler(db) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const send = (code, data = {}) => {
      res.statusCode = code;
      res.end(JSON.stringify(data));
    };
    const cookie = (t) =>
      res.setHeader(
        "Set-Cookie",
        "__Secure-lri=" +
          t +
          "; HttpOnly; Secure; SameSite=Strict; Path=/api/membre; Max-Age=" +
          (t ? age : 0),
      );
    try {
      if (
        req.method !== "POST" ||
        req.headers.origin !== "https://" + req.headers.host ||
        req.headers["x-espace"] !== "1" ||
        !req.headers["content-type"]?.startsWith("application/json")
      )
        fail(403);
      let body = req.body;
      if (!body) {
        let buf = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          buf += chunk;
          if (buf.length > 160000) fail(413);
        }
        body = JSON.parse(buf);
      }
      if (JSON.stringify(body).length > 160000) fail(413);
      let { action, name, password, code, state, revision, account } = body;
      let now = Date.now(),
        auth = ["create", "login", "recover"].includes(action);
      let [, id, token] =
        req.headers.cookie?.match(
          /(?:^|; *)__Secure-lri=([a-f0-9]{64})\.([\w-]{43})(?:;|$)/,
        ) || [];
      if (auth) {
        if (
          typeof name !== "string" ||
          !/^[a-z0-9_-]{4,36}$/.test(name) ||
          typeof password !== "string" ||
          password.length < 12 ||
          password.length > 128
        )
          fail(400);
        id = hash(name);
        const ip =
          req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress;
        const rateKey = "limits/" + hash(ip) + ".json",
          r = await db.read(rateKey);
        const counts = (r?.value || []).filter((n) => now - n < 600000);
        if (counts.length >= 20) fail(429);
        await db.write(rateKey, [...counts, now], r?.etag);
      } else if (!id) fail(401);
      let key = "members/" + id + ".json",
        row = await db.read(key),
        user = row?.value,
        backup;
      if (auth) {
        if (action === "create" && user) fail(409);
        const salt = action === "login" && user ? user.salt : random();
        const digest = await passwordHash(password, salt);
        if (action === "login" && (!user || !match(digest, user.digest)))
          fail(401);
        if (
          action === "recover" &&
          (!user ||
            typeof code !== "string" ||
            !match(hash(code), user.recovery))
        )
          fail(401);
        if (action !== "login") {
          backup = random();
          user = {
            name,
            account: random(),
            state: null,
            revision: 0,
            ...user,
            salt,
            digest,
            recovery: hash(backup),
            sessions: [],
          };
        }
        token = random();
        user.sessions = [
          ...user.sessions.filter((s) => s.until > now).slice(-7),
          { hash: hash(token), until: now + age * 1000 },
        ];
        await db.write(key, user, row?.etag);
        cookie(id + "." + token);
      } else {
        if (
          !user?.sessions.some(
            (s) => s.until > now && match(s.hash, hash(token)),
          )
        )
          fail(401);
        if (action !== "read" && user.account !== account) fail(403);
        if (action === "logout") {
          user.sessions = user.sessions.filter((s) => s.hash !== hash(token));
          await db.write(key, user, row.etag);
          cookie("");
          return send(200);
        }
        if (action === "delete") {
          if (
            typeof password !== "string" ||
            !match(await passwordHash(password, user.salt), user.digest)
          )
            fail(403);
          await db.remove(key, row.etag);
          cookie("");
          return send(200);
        }
        if (action === "save") {
          if (revision !== user.revision) fail(409);
          if (!valid(state)) fail(400);
          user.state = state;
          user.revision++;
          await db.write(key, user, row.etag);
          return send(200, { revision: user.revision });
        }
        if (action !== "read") fail(400);
      }
      send(200, {
        name: user.name,
        account: user.account,
        revision: user.revision,
        state: user.state,
        backup,
      });
    } catch (e) {
      send(
        e instanceof BlobPreconditionFailedError
          ? 409
          : [400, 401, 403, 409, 413, 429].includes(e.status)
            ? e.status
            : 503,
      );
    }
  };
}
module.exports = handler(store);
module.exports.handlerForTests = handler;
