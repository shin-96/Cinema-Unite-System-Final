import React, { useState } from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveMoviePoster } from "@/lib/demoAssets";

export interface FallbackPosterProps {
  title?: string;
  className?: string;
  aspectRatio?: string;
  seedIndex?: number;
}

export const FallbackPoster: React.FC<FallbackPosterProps> = ({
  title = "Galaxy Cinema",
  className,
  aspectRatio = "aspect-[2/3]",
  seedIndex = 0,
}) => {
  const [demoLoaded, setDemoLoaded] = useState(true);
  const demoSrc = resolveMoviePoster(null, seedIndex);

  return (
    <div
      className={cn(
        "relative w-full h-full flex flex-col items-center justify-center p-4 overflow-hidden select-none bg-surface-soft border border-border rounded-xl text-center",
        aspectRatio,
        className
      )}
    >
      {/* If demo artwork exists, render clear artwork; else minimal placeholder */}
      {demoLoaded && demoSrc ? (
        <img
          src={demoSrc}
          alt={title}
          onError={() => setDemoLoaded(false)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-4 text-center">
          <div className="w-10 h-10 rounded-full bg-card/80 border border-border flex items-center justify-center text-primary mb-2.5 shadow-sm">
            <Film className="w-5 h-5 opacity-90" />
          </div>
          <p className="font-sora font-semibold text-xs text-foreground line-clamp-2 px-2 uppercase tracking-wide">
            {title}
          </p>
          <span className="text-[10px] text-muted-foreground font-mono mt-1 tracking-widest uppercase opacity-75">
            Galaxy Premiere
          </span>
        </div>
      )}
    </div>
  );
};

export interface CinematicImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string | null;
  alt?: string;
  title?: string;
  className?: string;
  fallbackClassName?: string;
  aspectRatio?: string;
  seedIndex?: number;
}

export const CinematicImage: React.FC<CinematicImageProps> = ({
  src,
  alt = "Cinema Poster",
  title,
  className,
  fallbackClassName,
  aspectRatio,
  seedIndex = 0,
  onError,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // If no valid src or error occurred during loading
  if (!src || hasError) {
    return (
      <FallbackPoster
        title={title || alt}
        aspectRatio={aspectRatio}
        seedIndex={seedIndex}
        className={cn("w-full h-full", fallbackClassName, className)}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      title={title}
      onError={(e) => {
        setHasError(true);
        if (onError) {
          onError(e);
        }
      }}
      onLoad={() => setLoaded(true)}
      loading="lazy"
      className={cn(
        "w-full h-full object-cover transition-opacity duration-300",
        !loaded && "opacity-80",
        className
      )}
      {...props}
    />
  );
};

export default CinematicImage;
