/**
 * Centralized Cinematic Demo & Production Asset System
 * 
 * Manages realistic cinematic posters and hero backdrops.
 * Priority order:
 * 1. Backend poster URL (if non-empty, valid, and not broken)
 * 2. Mapped realistic cinematic fictional poster / backdrop
 * 3. Minimal fallback placeholder
 */

export interface MovieAssetMapping {
  idKey: string;
  titleKeywords: string[];
  poster: string;
  backdrop: string;
}

export const CINEMATIC_DEMO_MOVIES: MovieAssetMapping[] = [
  {
    idKey: "chrono-odyssey",
    titleKeywords: ["chrono", "odyssey", "thời gian", "scifi", "vũ trụ", "laser", "imax"],
    poster: "/demo-assets/movies/chrono-odyssey.jpg",
    backdrop: "/demo-assets/backdrops/chrono-odyssey.jpg",
  },
  {
    idKey: "velocity-apex",
    titleKeywords: ["velocity", "apex", "đường đua", "sinh tử", "action", "hành động", "tốc độ"],
    poster: "/demo-assets/movies/velocity-apex.jpg",
    backdrop: "/demo-assets/backdrops/velocity-apex.jpg",
  },
  {
    idKey: "sunset-everest",
    titleKeywords: ["everest", "hoàng hôn", "đỉnh", "núi", "phiêu lưu", "adventure", "hùng vĩ"],
    poster: "/demo-assets/movies/sunset-everest.jpg",
    backdrop: "/demo-assets/backdrops/sunset-everest.jpg",
  },
  {
    idKey: "firefly-kingdom",
    titleKeywords: ["firefly", "kingdom", "đom đóm", "hoạt hình", "animation", "xứ sở", "phép thuật"],
    poster: "/demo-assets/movies/firefly-kingdom.jpg",
    backdrop: "/demo-assets/backdrops/chrono-odyssey.jpg",
  },
  {
    idKey: "midnight-symphony",
    titleKeywords: ["midnight", "symphony", "giao hưởng", "nửa đêm", "drama", "tâm lý", "trinh thám", "bí ẩn"],
    poster: "/demo-assets/movies/midnight-symphony.jpg",
    backdrop: "/demo-assets/backdrops/velocity-apex.jpg",
  },
];

export const DEMO_CINEMAS = [
  "/demo-assets/cinema-hall.svg",
];

export const DEMO_CONCESSIONS = [
  "/demo-assets/concession-combo.svg",
];

export const MINIMAL_FALLBACK_POSTER = "/placeholder.svg";

/**
 * Validates if a given URL points to a legitimate external/backend asset
 */
function isValidBackendUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "undefined") return false;
  if (trimmed.includes("placeholder") || trimmed.includes("via.placeholder")) return false;
  return true;
}

/**
 * Resolves a movie poster with prioritized fallback:
 * 1. Backend poster
 * 2. Mapped realistic cinematic fictional poster
 * 3. Minimal fallback placeholder
 */
export function resolveMoviePoster(
  url?: string | null,
  identifierOrIndex: string | number = 0
): string {
  // 1. Backend poster takes first priority
  if (isValidBackendUrl(url)) {
    return url!.trim();
  }

  // 2. Map via title keywords if string identifier provided
  if (typeof identifierOrIndex === "string" && identifierOrIndex.trim() !== "") {
    const lower = identifierOrIndex.toLowerCase();
    const matched = CINEMATIC_DEMO_MOVIES.find((item) =>
      item.titleKeywords.some((kw) => lower.includes(kw)) ||
      item.idKey.toLowerCase().includes(lower)
    );
    if (matched) {
      return matched.poster;
    }
  }

  // Deterministic seed fallback
  const numericSeed = typeof identifierOrIndex === "number"
    ? identifierOrIndex
    : (parseInt(identifierOrIndex, 10) || identifierOrIndex.length || 0);

  const idx = Math.abs(numericSeed) % CINEMATIC_DEMO_MOVIES.length;
  return CINEMATIC_DEMO_MOVIES[idx].poster;
}

/**
 * Resolves a movie backdrop with prioritized fallback:
 * 1. Backend backdrop
 * 2. Mapped realistic cinematic fictional backdrop
 * 3. Fallback to poster or minimal
 */
export function resolveMovieBackdrop(
  url?: string | null,
  identifierOrIndex: string | number = 0
): string {
  // 1. Backend backdrop takes first priority
  if (isValidBackendUrl(url)) {
    return url!.trim();
  }

  // 2. Keyword mapping
  if (typeof identifierOrIndex === "string" && identifierOrIndex.trim() !== "") {
    const lower = identifierOrIndex.toLowerCase();
    const matched = CINEMATIC_DEMO_MOVIES.find((item) =>
      item.titleKeywords.some((kw) => lower.includes(kw)) ||
      item.idKey.toLowerCase().includes(lower)
    );
    if (matched) {
      return matched.backdrop;
    }
  }

  const numericSeed = typeof identifierOrIndex === "number"
    ? identifierOrIndex
    : (parseInt(identifierOrIndex, 10) || identifierOrIndex.length || 0);

  const idx = Math.abs(numericSeed) % CINEMATIC_DEMO_MOVIES.length;
  return CINEMATIC_DEMO_MOVIES[idx].backdrop;
}

/**
 * Resolves cinema imagery
 */
export function resolveCinemaImage(url?: string | null, seedIndex: number = 0): string {
  if (isValidBackendUrl(url)) return url!.trim();
  return DEMO_CINEMAS[Math.abs(seedIndex) % DEMO_CINEMAS.length];
}

/**
 * Resolves concession imagery
 */
export function resolveConcessionImage(url?: string | null, seedIndex: number = 0): string {
  if (isValidBackendUrl(url)) return url!.trim();
  return DEMO_CONCESSIONS[Math.abs(seedIndex) % DEMO_CONCESSIONS.length];
}
