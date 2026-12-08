export function normalizeTrailerUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const input = value.trim();
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null;
    let id: string | null = null;
    if (["youtu.be", "www.youtu.be"].includes(url.hostname)) {
      id = url.pathname.replace(/^\/|\/$/g, "");
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z\d_-]{11})\/?$/)?.[1] || null;
    }
    if (!id || !/^[A-Za-z\d_-]{11}$/.test(id)) return null;
    const time = url.searchParams.get("t") || url.searchParams.get("start");
    const start = time && /^\d+s?$/.test(time) ? parseInt(time, 10) : 0;
    return `https://www.youtube.com/watch?v=${id}${start > 0 ? `&t=${start}` : ""}`;
  } catch {
    return null;
  }
}

export const TRAILER_URL_ERROR = "Vui lòng nhập link video YouTube hợp lệ; không dùng link mẫu như watch?v=9.";

export function getTrailerLabel(value: string | null | undefined): string {
  const url = normalizeTrailerUrl(value);
  const id = url ? new URL(url).searchParams.get("v") : null;
  return id && ["nf1Xv-qTsuw", "wY8XcmrIujE"].includes(id) ? "Video công bố chính thức" : "Trailer";
}
