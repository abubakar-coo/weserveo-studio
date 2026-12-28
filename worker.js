// Serves the static site and applies the same rewrites, redirects and
// headers as vercel.json.
const STUDIO = new Set(["/portfolio", "/work", "/about", "/services", "/studio",
  "/contact", "/get-in-touch", "/solar", "/atlas", "/bakery"]);
const PAGES = new Set(["/privacy-policy", "/terms-of-service", "/faq"]);
const REDIRECTS = new Map([
  ["/workplace-policy", "/"],
  ["/offers/zero-dollar-website", "/"],
  ["/ai-growth-audit", "/"],
  ["/resources.html", "/"],
]);

function withHeaders(res) {
  res = new Response(res.body, res);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return res;
}

// Fetch an asset, following the asset server's own trailing-slash redirects
// internally so the visitor keeps the clean URL.
async function fetchAsset(env, request, path, base) {
  let res = await env.ASSETS.fetch(new Request(new URL(path, base), request));
  for (let i = 0; i < 3 && res.status >= 300 && res.status < 400; i++) {
    res = await env.ASSETS.fetch(new Request(new URL(res.headers.get("Location"), base), request));
  }
  return res;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    const to = REDIRECTS.get(path) ?? (/^\/services\/[^/]+$/.test(path) ? "/services" : null);
    if (to) return withHeaders(Response.redirect(new URL(to, url), 307));

    if (STUDIO.has(path)) return withHeaders(await fetchAsset(env, request, "/index.html", url));
    if (PAGES.has(path)) return withHeaders(await fetchAsset(env, request, `${path}/`, url));
    return withHeaders(await env.ASSETS.fetch(request));
  },
};
