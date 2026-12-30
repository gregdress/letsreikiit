const esbuild = require("esbuild"),
  fs = require("fs"),
  path = require("path");
const personal =
  !!process.env.BLOB_READ_WRITE_TOKEN ||
  process.env.LOCAL_ACCOUNTS_TEST === "1";
const config = {
  bundle: true,
  jsx: "automatic",
  minify: true,
  external: ["/fonts/*"],
  define: {
    __PERSONAL__: JSON.stringify(personal),
    "process.env.NODE_ENV": '"production"',
  },
};
const output = "public";
fs.mkdirSync(output, { recursive: true });
fs.cpSync("assets", output, { recursive: true });
fs.copyFileSync("src/membre.html", output + "/membre.html");
for (const [entry, name] of [
  [personal ? "src/client.jsx" : "vitrine/local.jsx", "membre"],
  ["vitrine/hydrate.jsx", "site"],
]) {
  esbuild.buildSync({
    ...config,
    entryPoints: [entry],
    outfile: output + "/" + name + ".js",
  });
}
const { renderToString } = require("react-dom/server");
const runtime = esbuild
  .buildSync({
    ...config,
    entryPoints: ["vitrine/site.jsx"],
    platform: "node",
    packages: "external",
    write: false,
    outfile: "render.js",
  })
  .outputFiles.find((f) => f.path.endsWith(".js"));
const mod = { exports: {} };
new Function("require", "module", runtime.text)(require, mod);
const { page, pageTitles } = mod.exports;
const articles = require("./src/blog-content.json");
const routes = [
  "",
  ...Object.keys(pageTitles).filter(
    (k) => !["accueil", "espace", "journal", "newsletter", "guide"].includes(k),
  ),
  "paiement/60",
  ...articles.map((a) => "blog/" + a.slug),
];
const escape = (t) =>
  t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const origin = "https://letsreikiit.com";
const publicTitles = new Map([
  ["", "Let’s Reiki It — Le Reiki en toute simplicité"],
  ["reiki", "Découvrir le Reiki | Let’s Reiki It"],
  ["seances", "Les séances de Reiki | Let’s Reiki It"],
  ["catia", "Faire connaissance avec Cátia | Let’s Reiki It"],
  ["ressources", "Ressources pour explorer le Reiki | Let’s Reiki It"],
  ["contact", "Contacter Cátia | Let’s Reiki It"],
  ["tarifs", "Tarifs des séances de Reiki | Let’s Reiki It"],
  ["blog", "Le blog Reiki de Cátia | Let’s Reiki It"],
]);
const urls = new Set();
for (const route of routes) {
  const file = path.join(output, (route || "index") + ".html");
  const article = articles.find((a) => "blog/" + a.slug === route);
  const published = article
    ? ["complete-source", "original-agent"].includes(article.editorialStatus)
    : publicTitles.has(route);
  const canonical = origin + "/" + route;
  if (published) {
    if (article && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(article.slug))
      throw new Error("Slug invalide : " + article.slug);
    if (urls.has(canonical)) throw new Error("URL en double : " + canonical);
    urls.add(canonical);
  }
  const seo = published && process.env.VERCEL_ENV === "production"
    ? `<link rel="canonical" href="${canonical}"><meta name="robots" content="index,follow">`
    : '<meta name="robots" content="noindex,nofollow">';
  const title = article?.metaTitle || publicTitles.get(route) || "Let’s Reiki It — Reiki autrement";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const content = renderToString(page(route));
  fs.writeFileSync(
    file,
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${seo}<title>${escape(title)}</title>${article ? '<meta name="description" content="' + escape(article.description) + '">' : ""}<link rel="stylesheet" href="/site.css"><script defer src="/site.js"></script></head><body><div id="app" data-route="${route}">${content}</div></body></html>`,
  );
}
fs.writeFileSync(
  path.join(output, "sitemap.xml"),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(urls, (url) => `  <url><loc>${url}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n"),
);
fs.writeFileSync(
  path.join(output, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);
console.log(routes.length, "pages dont", articles.length, "articles");
