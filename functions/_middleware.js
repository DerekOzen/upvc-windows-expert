// Nifty — redirect handler (Cloudflare Pages Function). v3
// Managed by the dashboard — 301 Redirect Bulk Delete & Replace. Do not edit by hand.
//
// Jobs (all run ONLY after normal serving, and only when a request would otherwise 404 — real pages,
// assets and existing redirects are never touched; a path that looks like a file is left alone):
//  1) If this site has a live custom domain, send the Cloudflare *.pages.dev duplicate address to that
//     domain with a 301 (so the pages.dev copy doesn't linger or get indexed).
//  2) Old/deleted URL -> its redirect target, DIRECTLY. These sites use trailing-slash URLs, so an old
//     link requested without its slash (or in the wrong case) — exactly what Google indexed and what
//     people click — matches neither an asset nor Cloudflare's slash/case-sensitive _redirects, and
//     404s. REDIRECTS below is this site's own redirect map, keyed by the canonical (lowercase + single
//     trailing slash) old path; we send the visitor STRAIGHT to the final target in ONE 301 — no
//     /old -> /old/ -> /target chain, whatever capitalisation or trailing slash they used.
//  3) Otherwise, if only the slash/case differs from a real page, send them to its canonical form.

const REDIRECTS = {"/nsw/upvc-doors-bathurst/":"/nsw/upvc-windows-and-doors-bathurst/","/nsw/upvc-windows-eglinton/":"/nsw/upvc-windows-and-doors-bathurst/","/nsw/upvc-windows-raglan/":"/nsw/upvc-windows-and-doors-bathurst/","/nsw/upvc-doors-leura/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-blaxland/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-glenbrook/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-lawson/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-springwood/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-wentworth-falls/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-windows-winmalee/":"/nsw/upvc-windows-and-doors-blue-mountains/","/nsw/upvc-doors-camden/":"/nsw/upvc-windows-and-doors-camden/","/nsw/upvc-doors-islington/":"/nsw/upvc-windows-and-doors-newcastle/","/nsw/upvc-windows-newcastle/":"/nsw/upvc-windows-and-doors-newcastle/","/nsw/upvc-windows-orange/":"/nsw/upvc-windows-and-doors-orange/","/nsw/upvc-windows-heathcote/":"/nsw/upvc-windows-and-doors-sutherland-shire/","/upvc-windows-expert-lp/":"/","/from-aluminium-to-upvc-in-2026-does-switching-frame-material-really-boost-double-glazed-performance/":"/aluminium-vs-upvc-window-frames-in-nsw-energy-performance-maintenance-and-longevity-compared/","/is-switching-from-aluminium-to-upvc-worth-it-in-2026/":"/aluminium-vs-upvc-window-frames-in-nsw-energy-performance-maintenance-and-longevity-compared/","/upvc-vs-aluminium-in-2026-which-frame-handles-nsws-harsher-climate-swings-better/":"/aluminium-vs-upvc-window-frames-in-nsw-energy-performance-maintenance-and-longevity-compared/","/how-does-fitting-a-double-glazed-window-affect-comfort/":"/are-double-glazed-windows-worth-it/","/is-installing-double-glazed-windows-right-for-your-home/":"/are-double-glazed-windows-worth-it/","/why-choose-pvc-french-windows-instead-of-traditional-windows/":"/can-you-customise-upvc-french-style-windows/","/double-glazed-windows-and-doors-lp/":"/double-glazed-windows-and-doors/","/landing-page/":"/double-glazed-windows-and-doors/","/upvc-windows-lp/":"/services/","/how-upvc-tilt-and-turn-windows-improve-comfort-security-and-ventilation/":"/tilt-and-turn-vs-standard-windows-ventilation-security-and-comfort/","/is-installing-bifold-doors-worth-it-for-your-home/":"/upvc-bifold-doors/","/which-home-styles-suit-the-upvc-sliding-door-frame/":"/upvc-sliding-doors/","/why-is-upvc-window-framing-a-smart-choice-for-homes/":"/upvc-window-frames-guide/","/what-affects-the-cost-of-replacing-windows-with-double-glazing/":"/what-affects-upvc-window-costs-in-nsw/","/why-upvc-frames-remain-the-go-to-choice-for-energy-efficient-home-upgrades-in-2026/":"/what-are-the-advantages-of-upvc-windows-and-doors/","/why-upvc-frames-remain-the-low-maintenance-favourite-for-nsw-homes-in-2026/":"/what-are-the-advantages-of-upvc-windows-and-doors/","/when-should-you-consider-installing-slide-in-doors/":"/when-should-you-replace-old-windows-with-upvc-tilt-and-turn-windows/","/reno-now-pay-later/":"/contact/"};

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Health check — lets the dashboard confirm the handler is live on a site.
  if (url.pathname.toLowerCase() === "/__nifty-redirect-handler") {
    return new Response("nifty-redirect-handler-ok", {
      status: 200,
      headers: { "content-type": "text/plain", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }

  // 1) Send the Cloudflare *.pages.dev duplicate address to the live domain (301).
  if (url.hostname.endsWith(".pages.dev")) {
    url.protocol = "https:";
    url.hostname = "upvcwindowsexpert.com.au";
    return Response.redirect(url.toString(), 301);
  }

  const res = await next();
  if (res.status !== 404) return res;

  const path = url.pathname;
  const last = path.split("/").pop() || "";
  if (/\.[a-z0-9]{1,8}$/i.test(last)) return res; // looks like a file — leave alone

  // Canonical page form on these trailing-slash sites: lowercase, exactly one trailing slash.
  const canonical = path.toLowerCase().replace(/\/+$/, "") + "/";

  // 2) Old/deleted URL with a redirect -> straight to the final target (one hop), any case/slash.
  const target = REDIRECTS[canonical];
  if (target) return Response.redirect(new URL(target, url).toString(), 301);

  // 3) Only slash/case differs from a real page -> canonical form (the page itself then serves it).
  if (canonical !== path && canonical !== "/") {
    const u = new URL(url.toString());
    u.pathname = canonical;
    return Response.redirect(u.toString(), 301);
  }
  return res;
}
