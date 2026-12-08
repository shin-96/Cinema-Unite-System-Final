import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ConcessionImage } from "./ConcessionImage";
import { getConcessionImage } from "@/lib/concessionImages";
import { getImageUrl } from "@/lib/api";

afterEach(cleanup);

describe("concession product images", () => {
  it("distinguishes combo contents and drink sizes instead of using generic popcorn", () => {
    const products = [
      "Combo 1 (Bắp M + Nước M)",
      "Combo 2 (Bắp L + 2 Nước M)",
      "Coca Cola (M)",
      "Coca Cola (L)",
    ];
    const images = products.map(name => getConcessionImage({
      name,
      image_url: "https://example.com/seed-image.jpg",
    }));
    expect(new Set(images).size).toBe(products.length);
    expect(images.every(image => image.startsWith("/images/concessions/"))).toBe(true);
  });

  it("keeps uploaded and custom images, including after a product is renamed", () => {
    const image_url = "uploads/concessions/custom-combo.jpg";
    const item = { name: "Combo 1 (Bắp M + Nước M)", image_url };
    expect(getConcessionImage(item)).toBe(getImageUrl(image_url));
    expect(getConcessionImage({ ...item, name: "Combo Đôi" })).toBe(getImageUrl(image_url));
    expect(getConcessionImage({ ...item, image_url: "https://cdn.example.org/my-combo.jpg" }))
      .toBe("https://cdn.example.org/my-combo.jpg");
  });

  it("falls back by category for unnamed contents and resolves local photos without the API origin", () => {
    expect(getConcessionImage({ name: "ghdc", category: "Combo" }))
      .toBe("/images/concessions/combo-1.jpg");
    expect(getConcessionImage({ name: "hngfds", category: "Drink" }))
      .toBe("/images/concessions/coca-cola-m.jpg");
    expect(getConcessionImage({ name: "Nachos", image_url: "/images/concessions/nachos.jpg" }))
      .toBe("/images/concessions/nachos.jpg");
  });

  it("replaces a broken image with the matching food photo without retrying forever", () => {
    const { rerender } = render(<ConcessionImage item={{
      name: "Coca Cola (L)", image_url: "https://cdn.example.org/broken.jpg",
    }} />);
    const image = screen.getByRole("img", { name: "Coca Cola (L)" });
    fireEvent.error(image);
    expect(image).toHaveAttribute("src", "/images/concessions/coca-cola-l.jpg");
    fireEvent.error(image);
    expect(image).toHaveAttribute("src", "/images/concessions/coca-cola-l.jpg");
    rerender(<ConcessionImage item={{
      name: "Coca Cola (L)", image_url: "https://cdn.example.org/replacement.jpg",
    }} />);
    expect(image).toHaveAttribute("src", "https://cdn.example.org/replacement.jpg");
  });
});
