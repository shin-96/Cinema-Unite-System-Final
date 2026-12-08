import { describe, expect, it } from "vitest";
import { normalizeTrailerUrl, getTrailerLabel } from "./trailer";

describe("movie trailer links", () => {
  const id = "OzY2r2JXsDM";
  it.each([
    `https://youtu.be/${id}`,
    `youtube.com/watch?v=${id}&feature=share`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/shorts/${id}`,
  ])("normalizes supported YouTube formats: %s", value => {
    expect(normalizeTrailerUrl(value)).toBe(`https://www.youtube.com/watch?v=${id}`);
  });
  it.each([
    "https://youtube.com/watch?v=9",
    "https://youtube.com/watch?v=abc",
    `https://youtube.com.evil.example/watch?v=${id}`,
    `https://user@youtube.com/watch?v=${id}`,
    "javascript:alert(1)",
    "",
    null,
  ])("does not expose a broken or unsupported link: %s", value => {
    expect(normalizeTrailerUrl(value)).toBeNull();
  });
  it("labels announcements honestly and preserves their start time", () => {
    const url = "https://www.youtube.com/watch?v=nf1Xv-qTsuw&t=819";
    expect(normalizeTrailerUrl(url)).toBe(url);
    expect(getTrailerLabel(url)).toBe("Video công bố chính thức");
    expect(getTrailerLabel(`https://youtu.be/${id}`)).toBe("Trailer");
  });
});
