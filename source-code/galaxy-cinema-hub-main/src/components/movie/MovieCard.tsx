import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Play, Clock, Flag, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import { Movie, AgeRating } from "@/types/cinema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CinematicImage } from "@/components/cinematic/CinematicImage";

interface MovieCardProps {
  movie: Movie;
  showBookButton?: boolean;
}

const getAgeRatingBadge = (rating: AgeRating) => {
  switch (rating) {
    case "P":
      return { bg: "bg-emerald-500/15 text-emerald-500 border-emerald-500/25", label: "P" };
    case "T13":
      return { bg: "bg-gold/15 text-gold border-gold/25", label: "T13" };
    case "T16":
      return { bg: "bg-primary/15 text-primary border-primary/25", label: "T16" };
    case "T18":
      return { bg: "bg-rose-500/15 text-rose-500 border-rose-500/25", label: "T18" };
    default:
      return { bg: "bg-blue-500/15 text-blue-500 border-blue-500/25", label: rating || "P" };
  }
};

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  showBookButton = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Clamped strictly to maximum 2 degrees of perspective tilt
    const rotX = Math.max(-2, Math.min(2, ((y - centerY) / centerY) * -2));
    const rotY = Math.max(-2, Math.min(2, ((x - centerX) / centerX) * 2));

    setRotateX(rotX);
    setRotateY(rotY);
    setSpotlightPos({
      x: Math.round((x / rect.width) * 100),
      y: Math.round((y / rect.height) * 100),
    });
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const ageInfo = getAgeRatingBadge(movie.ageRating);
  const seed = parseInt(movie.id, 10) || 0;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX,
        rotateY,
        y: isHovered ? -3 : 0,
      }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
      style={{ transformStyle: "preserve-3d" }}
      className="group relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/50 transition-colors duration-300 flex flex-col shadow-md shadow-black/10 select-none"
    >
      {/* Subtle contextual light spill */}
      <div
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 160px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(255, 90, 31, 0.1), transparent 75%)`,
        }}
      />

      {/* Poster dominant area */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-soft">
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.035] group-hover:-translate-y-0.5">
          <CinematicImage
            src={movie.poster}
            alt={movie.title}
            title={movie.title}
            seedIndex={seed}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Controlled subtle bottom gradient strictly on hover for action buttons */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

        {/* Floating Age Rating Badge */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span
            className={cn(
              "px-2 py-0.5 rounded text-[10px] font-bold tracking-wider font-mono uppercase backdrop-blur-md border shadow-sm",
              ageInfo.bg
            )}
          >
            {ageInfo.label}
          </span>
        </div>

        {/* Vietnamese film badge */}
        {movie.origin === "VN" && (
          <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-950/70 border border-red-500/30 backdrop-blur-md">
            <Flag className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
            <span className="text-[9px] text-white font-mono font-bold">VN</span>
          </div>
        )}

        {/* Quick Action Overlay on Hover */}
        <div className="absolute inset-0 z-20 flex flex-col justify-end p-3 gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          {movie.trailerUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(movie.trailerUrl, "_blank");
              }}
              className="w-full h-9 rounded-md bg-card/90 hover:bg-card text-foreground border-border customer-btn-label font-medium backdrop-blur-md transition-all shadow-sm"
            >
              <Play className="w-3.5 h-3.5 mr-1.5 text-gold fill-current" />
              Trailer
            </Button>
          )}

          {showBookButton && (
            <Link to={`/movie/${movie.id}`} className="w-full">
              <Button
                size="sm"
                className="w-full h-9 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground customer-btn-label shadow-md shadow-primary/25 transition-all"
              >
                <Ticket className="w-3.5 h-3.5 mr-1.5" />
                Chi Tiết & Đặt Vé
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Normalized Metadata Underneath */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-1.5 bg-card border-t border-border/40">
        <Link to={`/movie/${movie.id}`}>
          <h3 className="customer-card-title text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between customer-metadata text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gold" />
            <span>{movie.duration} phút</span>
          </div>
          <span className="truncate max-w-[120px] text-muted-foreground/80">
            {movie.genre.slice(0, 2).join(", ")}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default MovieCard;
