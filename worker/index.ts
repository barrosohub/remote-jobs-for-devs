interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

/**
 * Runs only when no file matches the request. While a new version spreads, a
 * place can still miss a file that the new pages ask for. The rule for
 * `/assets/*` in `public/_headers` would keep that error in the browser for a
 * year, so errors are never stored.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const found = await env.ASSETS.fetch(request);
    if (found.status < 400) return found;
    const response = new Response(found.body, found);
    response.headers.set("Cache-Control", "no-store");
    return response;
  },
};
