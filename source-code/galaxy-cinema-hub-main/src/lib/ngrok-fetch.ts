/**
 * Patch window.fetch so every request to a free ngrok tunnel automatically
 * carries the `ngrok-skip-browser-warning` header.
 *
 * Why: ngrok's free tier serves an HTML interstitial ("browser warning") page
 * to browser requests that lack this header. From the deployed site (Vercel),
 * that HTML page breaks every JSON API call. This codebase makes API calls
 * from many places (ApiClient, apiCall, direct fetch in pages/contexts), so
 * patching fetch once here covers all current and future call sites.
 *
 * The header is only added for https://*.ngrok-free.dev and
 * https://*.ngrok-free.app URLs; everything else passes through untouched.
 */

const NGROK_TUNNEL_RE = /^https:\/\/[^/]+\.ngrok-free\.(dev|app)(\/|$)/;

function needsNgrokHeader(input: RequestInfo | URL): boolean {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  return NGROK_TUNNEL_RE.test(url);
}

export function patchFetchForNgrok(): void {
  if (typeof window === "undefined") return;
  const currentFetch = window.fetch as typeof window.fetch & {
    __ngrokPatched?: boolean;
  };
  if (currentFetch.__ngrokPatched) return;

  const originalFetch = window.fetch.bind(window);

  const patchedFetch = (async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (needsNgrokHeader(input)) {
      if (input instanceof Request) {
        const headers = new Headers(input.headers);
        headers.set("ngrok-skip-browser-warning", "true");
        input = new Request(input, { headers });
      } else {
        const headers = new Headers(init?.headers);
        headers.set("ngrok-skip-browser-warning", "true");
        init = { ...init, headers };
      }
    }
    return originalFetch(input as RequestInfo, init);
  }) as typeof window.fetch & { __ngrokPatched?: boolean };
  patchedFetch.__ngrokPatched = true;

  window.fetch = patchedFetch;
}
