import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import Space, { empty } from "./LearningSpace";
import { learningData as data } from "./learning-data";
import { replyFromCourse } from "./course-chat";
import "./theme.css";
const request = async (action, body = {}, keepalive = false) => {
  const r = await fetch("/api/membre", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Espace": "1" },
    body: JSON.stringify({ ...body, action }),
    keepalive,
  });
  if (!r.ok) throw Object.assign(Error(), { status: r.status });
  return r.json();
};
const channel =
  "BroadcastChannel" in window ? new BroadcastChannel("lri-session") : null;
if (channel) channel.onmessage = () => location.reload();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
function Entry({ enter }) {
  const [mode, choose] = useState("login"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const labels = {
    login: "Me connecter",
    create: "Créer mon compte",
    recover: "Changer mon mot de passe",
  };
  async function submit(e) {
    e.preventDefault();
    let form = Object.fromEntries(new FormData(e.target));
    form.name = form.name.trim().toLowerCase();
    if (form.again !== undefined && form.again !== form.password)
      return setError("Les deux mots de passe sont différents.");
    delete form.again;
    setBusy(true);
    setError("");
    try {
      let user = await request(mode, form);
      channel?.postMessage("login");
      enter(user);
    } catch (e) {
      setError(
        {
          400: "Vérifie ton identifiant et ton mot de passe.",
          401:
            "Vérifie ton identifiant et " +
            (mode === "recover" ? "ton code." : "ton mot de passe."),
          409: "Cet identifiant est déjà pris. Choisis-en un autre.",
          429: "Trop de tentatives. Réessaie dans dix minutes.",
        }[e.status] || "Connexion impossible. Réessaie dans un instant.",
      );
      setBusy(false);
    }
  }
  return (
    <main className="entry">
      <section>
        <img src="/images/lets-reiki-it/logo.png" alt="Let’s Reiki It" />
        <h1>
          Mon espace
          <br />
          <em>d’auto-soin</em>
        </h1>
        <p>
          12 leçons, un défi de 14 jours et un carnet pour avancer à ton rythme.
        </p>
        <p className="caption">
          Ce parcours s’adresse aux personnes déjà initiées au Reiki.
        </p>
      </section>
      <form className="panel" onSubmit={submit}>
        <h2>
          {
            {
              login: "Bon retour",
              create: "Créer mon compte",
              recover: "Retrouver mon accès",
            }[mode]
          }
        </h2>
        <label>
          Identifiant
          <input
            name="name"
            autoCapitalize="none"
            autoComplete="username"
            required
            pattern="[a-zA-Z0-9_\-]{4,36}"
            maxLength="36"
            title="4 à 36 lettres sans accents, chiffres, tirets ou tirets bas"
          />
        </label>
        {mode === "create" && (
          <small>
            4 à 36 lettres sans accents, chiffres ou tirets. Choisis un
            pseudonyme, sans adresse e-mail.
          </small>
        )}
        {mode === "recover" && (
          <label>
            Code de récupération
            <input name="code" autoComplete="off" required />
          </label>
        )}
        <label>
          {mode === "recover" ? "Nouveau mot de passe" : "Mot de passe"}
          <input
            type="password"
            name="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            minLength="12"
            maxLength="128"
            required
          />
        </label>
        {mode !== "login" && (
          <>
            <small>12 caractères minimum.</small>
            <label>
              Confirmer le mot de passe
              <input
                type="password"
                name="again"
                autoComplete="new-password"
                required
              />
            </label>
          </>
        )}
        {mode === "create" && (
          <p className="caption">
            Tes notes et ta progression seront enregistrées dans ton compte.
            Évite les informations médicales ou sensibles. Tu peux supprimer ton
            compte à tout moment. <a href="#vie-privee">Confidentialité</a>
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="primary">
          {busy ? "Un instant…" : labels[mode]}
        </button>
        {Object.keys(labels)
          .filter((k) => k !== mode)
          .map((k) => (
            <button
              type="button"
              className="link"
              key={k}
              disabled={busy}
              onClick={() => {
                choose(k);
                setError("");
              }}
            >
              {k === "recover" ? "Mot de passe oublié ?" : labels[k]}
            </button>
          ))}
      </form>
    </main>
  );
}
function Help({ last }) {
  const [reply, set] = useState();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        set(replyFromCourse(new FormData(e.target).get("q"), last));
      }}
    >
      <label>
        Ta question
        <input required name="q" maxLength={400} />
      </label>
      <button className="primary">Chercher dans les cours</button>
      {reply && (
        <div aria-live="polite">
          <p>{reply.answer}</p>
          {reply.sources
            .filter((x) => !x.href.startsWith("mailto:"))
            .map((x) => (
              <p key={x.href}>
                <a href={x.href.startsWith("/espace") ? "#" + x.href : x.href}>
                  {x.title} ↗
                </a>
              </p>
            ))}
        </div>
      )}
    </form>
  );
}
function route() {
  let path = location.hash.startsWith("#/espace")
    ? location.hash.slice(1)
    : location.pathname;
  let parts = path.split("/espace").pop().split("/").filter(Boolean);
  if (!["challenge", "auto-soin", "aide", "communaute"].includes(parts[0]))
    return [];
  if (parts[0] === "auto-soin" && !data.lessons.some((l) => l.id === parts[1]))
    return ["auto-soin"];
  return parts;
}
function Course({ user }) {
  const [segments, navigate] = useState(route),
    [state, setState] = useState(user.state || empty),
    [status, mark] = useState("Progression enregistrée"),
    [settings, toggle] = useState(false),
    [warning, warn] = useState(""),
    [busy, lock] = useState(false);
  const sync = useRef({
    revision: user.revision,
    current: state,
    saved: state,
  }).current;
  const credentials = { account: user.account };
  async function flush(hide = false) {
    clearTimeout(sync.timer);
    while (sync.pending) await sync.pending;
    if (sync.saved === sync.current) return;
    const snapshot = sync.current;
    mark("Enregistrement…");
    sync.pending = request(
      "save",
      { ...credentials, state: snapshot, revision: sync.revision },
      hide,
    )
      .then((result) => {
        sync.saved = snapshot;
        sync.revision = result.revision;
        mark(
          sync.saved === sync.current
            ? "Progression enregistrée"
            : "Enregistrement…",
        );
        warn("");
      })
      .catch((e) => {
        mark("Non enregistré");
        warn(
          e.status === 409
            ? "Un autre appareil a modifié ton parcours. Copie tes notes avant de recharger cette page."
            : e.status === 401 || e.status === 403
              ? "Session expirée ou modifiée. Copie tes notes puis reconnecte-toi."
              : "Échec de la sauvegarde. Vérifie ta connexion et réessaie.",
        );
      })
      .finally(() => (sync.pending = null));
    await sync.pending;
  }
  useEffect(() => {
    sync.current = state;
    if (sync.saved !== state) {
      mark("Enregistrement…");
      sync.timer = setTimeout(flush, 450);
    }
    return () => clearTimeout(sync.timer);
  }, [state]);
  useEffect(() => {
    function move() {
      if (location.hash === "#vie-privee" || location.hash === "#fermer")
        return;
      navigate(route());
      window.scrollTo(0, 0);
    }
    async function hide() {
      if (document.hidden) {
        flush(true);
        return;
      }
      try {
        const remote = await request("read");
        if (remote.account !== user.account) return location.reload();
        if (
          remote.revision > sync.revision &&
          !sync.pending &&
          sync.current === sync.saved
        ) {
          sync.saved = remote.state;
          sync.revision = remote.revision;
          setState(remote.state);
        }
      } catch (e) {
        if (e.status === 401) location.reload();
      }
    }
    function unload(e) {
      if (sync.saved !== sync.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    addEventListener("hashchange", move);
    addEventListener("beforeunload", unload);
    document.addEventListener("visibilitychange", hide);
    return () => {
      removeEventListener("hashchange", move);
      removeEventListener("beforeunload", unload);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function exit(action, password) {
    lock(true);
    try {
      await flush();
      if (
        sync.saved !== sync.current &&
        !confirm(
          "Des changements ne sont pas enregistrés. Continuer et les perdre ?",
        )
      )
        return;
      await request(action, { ...credentials, password });
      channel?.postMessage("logout");
      location.replace("/espace");
    } catch (e) {
      warn(
        e.status === 403
          ? "Mot de passe incorrect ou compte modifié."
          : "Opération impossible. Réessaie.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <div className="bar">
        <button onClick={() => toggle(!settings)}>
          Mon compte · {user.name}
        </button>
        <button disabled={busy} onClick={() => exit("logout")}>
          Me déconnecter
        </button>
      </div>
      {warning && (
        <div role="alert">
          {warning} <button onClick={() => flush()}>Réessayer</button>{" "}
          <button onClick={() => location.reload()}>Recharger</button>
        </div>
      )}
      {settings && (
        <section className="panel account">
          <h2>Mon compte</h2>
          <p>
            Ton identifiant est <b>{user.name}</b>. Conserve ton code de
            récupération hors de cet appareil.
          </p>
          <button
            className="link"
            onClick={() => {
              let link = document.createElement("a");
              link.download = "mon-parcours.json";
              link.href = URL.createObjectURL(
                new Blob([JSON.stringify(state)], { type: "application/json" }),
              );
              link.click();
              setTimeout(() => URL.revokeObjectURL(link.href), 3000);
            }}
          >
            Télécharger mes données
          </button>
          <details>
            <summary>Supprimer mon compte</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  confirm(
                    "Supprimer définitivement ton compte, tes notes et ta progression ?",
                  )
                )
                  exit("delete", new FormData(e.target).get("password"));
              }}
            >
              <label>
                Mot de passe
                <input
                  type="password"
                  name="password"
                  required
                  autoComplete="current-password"
                />
              </label>
              <button disabled={busy}>Supprimer définitivement</button>
            </form>
          </details>
          <button className="link" onClick={() => toggle(false)}>
            Fermer
          </button>
        </section>
      )}
      <Space
        state={state}
        setState={setState}
        status={status}
        segments={segments}
        data={data}
        help={<Help last={state.last} />}
      />
    </>
  );
}
function App() {
  let [user, set] = useState(),
    [offline, error] = useState(false);
  useEffect(() => {
    request("read")
      .then(set)
      .catch((e) => (e.status === 401 ? set(null) : error(true)));
  }, []);
  return (
    <>
      <nav className="home">
        <a href="/">← Let’s Reiki It</a>
        <a href="#vie-privee">Confidentialité</a>
      </nav>
      {offline ? (
        <p role="alert">
          Service momentanément indisponible.{" "}
          <button onClick={() => location.reload()}>Réessayer</button>
        </p>
      ) : user === undefined ? (
        <p className="panel">Ouverture de ton espace…</p>
      ) : !user ? (
        <Entry enter={set} />
      ) : user.backup ? (
        <section className="panel account">
          <h2>Garde ton code de récupération</h2>
          <p>
            Note ton identifiant <b>{user.name}</b> et ce code dans un endroit
            sûr. Il ne sera plus affiché. Tu en auras besoin si tu oublies ton
            mot de passe. Ne le partage jamais.
          </p>
          <code>{user.backup}</code>
          <button
            className="primary"
            onClick={() => set({ ...user, backup: null })}
          >
            J’ai conservé mon code
          </button>
        </section>
      ) : (
        <Course user={user} />
      )}
      <section id="vie-privee">
        <a href="#fermer" aria-label="Fermer">
          ×
        </a>
        <h2>Ton espace privé</h2>
        <p>
          Ton pseudonyme, tes résultats, tes notes et ton objectif sont
          conservés dans le stockage privé de Let’s Reiki It sur Vercel pour
          retrouver ton parcours sur tes appareils. Le mot de passe et le code
          de récupération sont enregistrés sous forme d’empreintes. Un cookie de
          session permet de rester connecté pendant 14 jours au maximum.
        </p>
        <p>
          Utilise un pseudonyme et ne note aucune donnée sensible. Depuis « Mon
          compte », tu peux télécharger tes données ou supprimer ton compte. Sur
          un appareil partagé, déconnecte-toi après chaque utilisation.
        </p>
        <a href="#fermer">Fermer</a>
      </section>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
