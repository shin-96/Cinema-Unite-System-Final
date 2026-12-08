import { getImageUrl } from "@/lib/api";

export interface ConcessionImageItem {
  name: string;
  category?: string | null;
  image_url?: string | null;
}

const IMAGE_DIRECTORY = "/images/concessions";
const PRODUCT_IMAGES: Record<string, string> = {
  "combo 1 (bap m + nuoc m)": "combo-1.jpg",
  "combo 2 (bap l + 2 nuoc m)": "combo-2.jpg",
  "coca cola (m)": "coca-cola-m.jpg",
  "coca cola (l)": "coca-cola-l.jpg",
  "bap rang bo (l)": "popcorn-l.jpg",
  nachos: "nachos.jpg",
};

// Category photos also cover products whose names do not describe their contents.
const CATEGORY_IMAGES: Record<string, string> = {
  combo: "combo-1.jpg",
  drink: "coca-cola-m.jpg",
  popcorn: "popcorn-l.jpg",
  snack: "nachos.jpg",
};

const normalizeName = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export const getConcessionFallbackImage = (item: ConcessionImageItem): string => {
  const filename = PRODUCT_IMAGES[normalizeName(item.name)]
    || CATEGORY_IMAGES[item.category?.trim().toLowerCase() || ""];
  return filename ? `${IMAGE_DIRECTORY}/${filename}` : "/placeholder.svg";
};

// Replace the original seed placeholders and mismatched stock photos only.
// Uploaded images and other custom URLs continue to be controlled by the catalog.
const isDemoImage = (url: string) =>
  /^https?:\/\/(?:www\.)?example\.com(?:\/|$)/i.test(url)
  || /^https?:\/\/images\.unsplash\.com\/photo-(?:1505686994434-e3cc5abf1330|1622483767028-3f66f32aef97|1585647347384-2593bc35786b|1513456852971-30c0b8199d4d)(?:[?/#]|$)/i.test(url);

export const getConcessionImage = (item: ConcessionImageItem): string => {
  const image = item.image_url?.trim();
  if (!image || isDemoImage(image)) return getConcessionFallbackImage(item);
  if (image.startsWith(`${IMAGE_DIRECTORY}/`)) return image;
  return getImageUrl(image);
};
