// Serves the static site and applies the same rewrites as vercel.json.
const STUDIO = new Set(["/portfolio", "/work", "/about", "/services", "/studio",
  "/contact", "/get-in-touch", "/solar", "/atlas", "/bakery"]);
const RESOURCES = new Set(["/privacy-policy", "/terms-of-service", "/workplace-policy",
  "/offers/zero-dollar-website", "/ai-growth-audit", "/faq"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    let target = null;
    if (STUDIO.has(path)) target = "/index.html";
    else if (RESOURCES.has(path) || /^\/services\/[^/]+$/.test(path)) target = "/resources.html";

    let res;
    if (target) {
      const u = new URL(target, url);
      res = await env.ASSETS.fetch(new Request(u, request));
      // index.html / resources.html can redirect to the clean URL; follow it internally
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
