// Shows the published Lovable site under the workers.dev address.
// Set SITE to the published Lovable link, then deploy with: npx wrangler deploy
const SITE = "https://YOUR-SITE.lovable.app";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const target = new URL(url.pathname + url.search, SITE);
    const req = new Request(target, request);
    if (req.headers.has("Origin")) req.headers.set("Origin", SITE);

    const res = await fetch(req, { redirect: "manual" });
    const location = res.headers.get("Location");
    if (!location?.startsWith(SITE)) return res;

    const out = new Response(res.body, res);
    out.headers.set("Location", location.replace(SITE, url.origin));
    return out;
  },
};
