import type { ImgHTMLAttributes } from "react";
import {
  getConcessionImage,
  getConcessionFallbackImage,
  type ConcessionImageItem,
} from "@/lib/concessionImages";

type ConcessionImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "onError"> & {
  item: ConcessionImageItem;
};

export function ConcessionImage({ item, loading = "lazy", ...props }: ConcessionImageProps) {
  const fallback = getConcessionFallbackImage(item);
  return (
    <img
      {...props}
      src={getConcessionImage(item)}
      alt={item.name}
      loading={loading}
      decoding="async"
      onError={(event) => {
        // A failed local asset must not trigger an endless retry loop.
        if (event.currentTarget.getAttribute("src") !== fallback) {
          event.currentTarget.src = fallback;
        }
      }}
    />
  );
}
