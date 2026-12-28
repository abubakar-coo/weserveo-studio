// Serves the static site and applies the same rewrites as vercel.json.
const STUDIO = new Set(["/portfolio", "/work", "/about", "/services", "/studio",
  "/contact", "/get-in-touch", "/solar", "/atlas", "/bakery"]);
const PAGES = new Set(["/privacy-policy", "/terms-of-service", "/faq"]);
// Pages of the old site that no longer exist: send visitors to the new site.
const RETIRED = new Set(["/workplace-policy", "/offers/zero-dollar-website", "/ai-growth-audit", "/resources.html"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (RETIRED.has(path)) return Response.redirect(new URL("/", url), 302);
    if (/^\/services\/[^/]+$/.test(path)) return Response.redirect(new URL("/services", url), 302);
    let target = null;
    if (STUDIO.has(path)) target = "/index.html";
    else if (PAGES.has(path)) target = path + "/index.html";

    let res;
    if (target) {
      const u = new URL(target, url);
      res = await env.ASSETS.fetch(new Request(u, request));
      // index.html and the page folders can redirect to the clean URL; follow it internally
      if (res.status >= 300 && res.status < 400) {
        res = await env.ASSETS.fetch(new Request(new URL(res.headers.get("Location"), url), request));
      }
    } else {
      res = await env.ASSETS.fetch(request);
    }
    res = new Response(res.body, res);
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return res;
  },
};
