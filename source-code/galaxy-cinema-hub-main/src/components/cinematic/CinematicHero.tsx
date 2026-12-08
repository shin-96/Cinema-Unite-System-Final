import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { Play, Ticket, ChevronLeft, ChevronRight, X, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { apiCall, API_ENDPOINTS, getImageUrl } from "@/lib/api";
import { resolveMovieBackdrop } from "@/lib/demoAssets";
import { cn } from "@/lib/utils";

interface HeroSlide {
  image_url: string;
  title: string;
  target_url?: string | null;
  age_rating?: string;
  duration?: number;
  genre?: string;
  description?: string;
  movie_id?: number | string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    image_url: resolveMovieBackdrop(null, 0),
    title: "Chrono Odyssey: Du Hành Thời Gian",
    age_rating: "T16",
    duration: 148,
    genre: "Khoa Học Viễn Tưởng • IMAX Laser",
    description:
      "Khám phá chiều không gian song song với công nghệ hình ảnh Laser sắc nét và hệ thống âm thanh vòm Dolby Atmos.",
  },
  {
    image_url: resolveMovieBackdrop(null, 1),
    title: "Velocity Apex: Đường Đua Sinh Tử",
    age_rating: "T13",
    duration: 125,
    genre: "Hành Động • Giật Gân",
    description:
      "Những pha rượt đuổi nghẹt thở với tốc độ siêu thanh trên nền bối cảnh đô thị tương lai rực rỡ ánh đèn neon.",
  },
  {
    image_url: resolveMovieBackdrop(null, 2),
    title: "Hoàng Hôn Trên Đỉnh Everest",
    age_rating: "P",
    duration: 110,
    genre: "Phiêu Lưu • Hùng Vĩ",
    description:
      "Hành trình chạm tới nóc nhà thế giới trong khung cảnh tráng lệ của ánh hoàng hôn vĩnh cửu.",
  },
];

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

/**
 * State A Loading Skeleton:
 * Neutral backdrop and text skeleton placeholders.
 * Demo assets are strictly prohibited during loading state.
 */
const HeroLoadingSkeleton: React.FC = () => {
  return (
    <div className="relative w-full h-[85vh] min-h-[580px] max-h-[820px] overflow-hidden bg-background select-none transition-colors duration-500">
      {/* Neutral Background Canvas */}
      <div className="absolute inset-0 bg-surface-soft/40 dark:bg-[#0B0D14] transition-colors" />

      {/* Subtle Directional Overlay */}
      <div
        className="absolute inset-0 z-10 pointer-events-none dark:hidden"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,248,243,0.96) 0%, rgba(255,248,243,0.85) 30%, rgba(255,248,243,0.35) 55%, rgba(255,248,243,0.05) 75%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-0 z-10 pointer-events-none hidden dark:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(11,13,20,0.96) 0%, rgba(11,13,20,0.85) 30%, rgba(11,13,20,0.35) 55%, rgba(11,13,20,0.05) 75%, transparent 100%)",
        }}
      />

      {/* Skeleton Content Elements */}
      <div className="relative z-20 container mx-auto px-4 md:px-8 h-full flex flex-col justify-end pb-24 sm:pb-28">
        <div className="max-w-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-6 w-16 rounded bg-foreground/10 animate-pulse" />
            <div className="h-4 w-28 rounded bg-foreground/10 animate-pulse" />
            <div className="h-4 w-40 rounded bg-foreground/10 animate-pulse" />
          </div>

          <div className="space-y-2 py-1">
            <div className="h-10 sm:h-14 w-4/5 max-w-xl rounded-lg bg-foreground/10 animate-pulse" />
            <div className="h-8 sm:h-12 w-2/3 max-w-md rounded-lg bg-foreground/10 animate-pulse" />
          </div>

          <div className="space-y-2 pt-1 pb-2">
            <div className="h-4 w-full max-w-lg rounded bg-foreground/10 animate-pulse" />
            <div className="h-4 w-3/4 max-w-md rounded bg-foreground/10 animate-pulse" />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="h-11 w-36 rounded-md bg-foreground/10 animate-pulse" />
            <div className="h-11 w-32 rounded-md bg-foreground/10 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const CinematicHero: React.FC = () => {
  // Explicit 3-State Architecture:
  // State A: loading === true (renders HeroLoadingSkeleton, zero demo banners)
  // State B: loading === false, slides contains real uploaded banners (preloaded)
  // State C: loading === false, slides contains fallback demo banners (when no real banners exist)
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  // 1. Fetch Banners with Strict 3-State Priority:
  useEffect(() => {
    let isCancelled = false;

    const fetchBanners = async () => {
      try {
        setLoading(true);
        const res = await apiCall<{
          success: boolean;
          data: {
            posters: {
              image_url: string;
              title?: string | null;
              target_url?: string | null;
              is_active?: boolean;
            }[];
          };
        }>(API_ENDPOINTS.POSTERS);

        if (isCancelled) return;

        const activePosters =
          res.success && res.data?.posters
            ? res.data.posters.filter((p) => p.is_active === true)
            : [];

        if (activePosters.length > 0) {
          // State B: Real uploaded backend banners exist
          const mappedSlides: HeroSlide[] = activePosters.map((p, i) => {
            const rawUrl = p.image_url;
            const fullUrl = getImageUrl(rawUrl);
            return {
              image_url: fullUrl,
              title: p.title || `Galaxy Feature ${i + 1}`,
              target_url: p.target_url,
              age_rating: i % 2 === 0 ? "T16" : "T13",
              duration: 120 + ((i * 12) % 35),
              genre: "Phim Chiếu Rạp • Premiere",
              description:
                "Thưởng thức tác phẩm điện ảnh đỉnh cao với chất lượng âm thanh vòm Dolby Atmos và màn chiếu sắc nét chuẩn quốc tế.",
            };
          });

          // Preload primary banner
          if (mappedSlides[0]?.image_url) {
            await new Promise<void>((resolve) => {
              const img = new Image();
              img.onload = () => resolve();
              img.onerror = () => resolve();
              img.src = mappedSlides[0].image_url;
              setTimeout(resolve, 2500);
            });
          }

          if (!isCancelled) {
            setSlides(mappedSlides);
          }
        } else {
          // State C: Backend loaded, but no active real banners exist -> Demo fallback
          if (!isCancelled) {
            setSlides(DEFAULT_SLIDES);
          }
        }
      } catch (error) {
        console.warn("Could not fetch posters from backend, using fallback slides", error);
        if (!isCancelled) {
          setSlides(DEFAULT_SLIDES);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchBanners();

    return () => {
      isCancelled = true;
    };
  }, []);

  const totalSlides = slides.length;

  // Slide navigation handlers with continuous step progression:
  // Next: step increments by 1, track moves upward continuously
  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setStepCount((s) => s + 1);
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Prev: step decrements by 1, track moves downward continuously
  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setStepCount((s) => s - 1);
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = useCallback(
    (targetIdx: number) => {
      if (targetIdx === currentIndex || totalSlides <= 1) return;
      let diff = targetIdx - currentIndex;
      // Find shortest signed circular step
      if (diff > totalSlides / 2) diff -= totalSlides;
      if (diff < -totalSlides / 2) diff += totalSlides;
      setStepCount((s) => s + diff);
      setCurrentIndex(targetIdx);
    },
    [currentIndex, totalSlides]
  );

  // Autoplay: 7 seconds (6–8s range)
  // Pauses on hover, document hidden, or manual interaction
  useEffect(() => {
    if (loading || totalSlides <= 1 || isPaused) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsPaused(true);
      } else {
        setIsPaused(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    const timer = setInterval(() => {
      nextSlide();
    }, 7000);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loading, totalSlides, isPaused, nextSlide]);

  // Mobile Touch Swipe Handlers (Vertical swipe: swipe up -> next, swipe down -> prev)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY.current - touchEndY;
    touchStartY.current = null;

    if (deltaY > 50) {
      nextSlide();
    } else if (deltaY < -50) {
      prevSlide();
    }
  };

  const handleOpenTrailer = () => {
    const slide = slides[currentIndex];
    if (!slide) return;

    if (slide.target_url) {
      const ytId = extractYouTubeId(slide.target_url);
      if (ytId) {
        setTrailerUrl(`https://www.youtube.com/embed/${ytId}?autoplay=1`);
      } else {
        window.open(slide.target_url, "_blank", "noopener");
      }
    } else {
      setTrailerUrl("https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1");
    }
  };

  if (loading) {
    return <HeroLoadingSkeleton />;
  }

  const currentSlide = slides[currentIndex] || slides[0] || DEFAULT_SLIDES[0];

  // 3-Visible Banners Stack Geometry:
  // Active banner height: 76% of hero container
  // Visible upper preview portion: 12%
  // Visible lower preview portion: 12%
  // Sum = 12% + 76% + 12% = 100% of hero visual height
  //
  // Physical slot positions:
  // Step spacing between banner centers = 76%
  // Slot s top coordinate: top = 12% + s * 76%
  // Track vertical translation: y = -(stepCount * 76)%
  //
  // Visual positions:
  // Active (s = stepCount): top = 12%, height = 76%, bottom = 88% -> 76% dominant active
  // Previous (s = stepCount - 1): top = -64%, height = 76%, bottom = 12% -> 12% visible above
  // Next (s = stepCount + 1): top = 88%, height = 76%, bottom = 164% -> 12% visible below
  //
  // Transition: 800ms, cubic-bezier(.22, 1, .36, 1), strictly NO bounce, NO spring overshoot.
  const activeSlots = [
    stepCount - 2,
    stepCount - 1,
    stepCount,
    stepCount + 1,
    stepCount + 2,
  ];

  return (
    <div
      ref={heroRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[85vh] min-h-[580px] max-h-[820px] overflow-hidden bg-background select-none transition-colors duration-500"
    >
      {/* ─────────────────────────────────────────────────────────────
          THREE-BANNER CONTINUOUS VERTICAL REEL TRACK
          All layers participate in the exact same continuous vertical movement
          ───────────────────────────────────────────────────────────── */}
      <motion.div
        animate={{ y: `-${stepCount * 76}%` }}
        transition={{
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        {activeSlots.map((s) => {
          const slideIdx = ((s % totalSlides) + totalSlides) % totalSlides;
          const slide = slides[slideIdx];
          const offset = s - stepCount;
          const isActive = offset === 0;
          const isPrev = offset === -1;
          const isNext = offset === 1;

          return (
            <motion.div
              key={s}
              animate={{
                scale: isActive ? 1 : 0.95,
                opacity: isActive ? 1 : Math.abs(offset) === 1 ? 0.72 : 0.3,
                zIndex: isActive ? 10 : Math.abs(offset) === 1 ? 5 : 1,
              }}
              transition={{
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                top: `${12 + s * 76}%`,
                height: "76%",
              }}
              onClick={() => {
                if (isPrev) prevSlide();
                else if (isNext) nextSlide();
                else if (isActive) handleOpenTrailer();
              }}
              className={cn(
                "absolute inset-x-0 mx-auto w-full max-w-[1780px] overflow-hidden transition-all duration-300",
                isActive
                  ? "shadow-2xl ring-1 ring-border/50 cursor-pointer"
                  : "cursor-pointer hover:opacity-85"
              )}
            >
              {/* Crisp Movie Artwork (Unblurred, recognizable preview) */}
              <img
                src={slide.image_url}
                alt={slide.title || "Cinema Hero"}
                className="w-full h-full object-cover object-center"
              />

              {/* Directional Readability Gradients strictly on the ACTIVE banner */}
              {isActive && (
                <>
                  {/* Light Mode Directional Gradient behind text on the left */}
                  <div
                    className="absolute inset-0 z-10 pointer-events-none dark:hidden"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(255,248,243,0.96) 0%, rgba(255,248,243,0.85) 34%, rgba(255,248,243,0.35) 60%, rgba(255,248,243,0.05) 78%, transparent 100%)",
                    }}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-28 z-10 pointer-events-none dark:hidden"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, rgba(255,248,243,0.35) 60%, rgba(255,248,243,0.95) 100%)",
                    }}
                  />

                  {/* Dark Mode Directional Gradient behind text on the left */}
                  <div
                    className="absolute inset-0 z-10 pointer-events-none hidden dark:block"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(11,13,20,0.96) 0%, rgba(11,13,20,0.85) 34%, rgba(11,13,20,0.35) 60%, rgba(11,13,20,0.05) 78%, transparent 100%)",
                    }}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-28 z-10 pointer-events-none hidden dark:block"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, rgba(11,13,20,0.35) 60%, rgba(11,13,20,0.95) 100%)",
                    }}
                  />
                </>
              )}

              {/* Subtle seam shading on preview banners without obscuring artwork */}
              {!isActive && (
                <div className="absolute inset-0 bg-black/25 pointer-events-none transition-opacity" />
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          ACTIVE BANNER CONTENT LAYER
          Decoupled from physical image track translation.
          Only active banner shows full text with staggered entrance animation.
          ───────────────────────────────────────────────────────────── */}
      <div className="relative z-20 container mx-auto px-4 md:px-8 h-full flex flex-col justify-end pb-24 sm:pb-28 pointer-events-none">
        <AnimatePresence mode="wait">
          <div
            key={currentIndex}
            className="max-w-2xl space-y-3 pointer-events-auto"
          >
            {/* Metadata Badge: Delay ~60ms, y: 20px -> 0, opacity 0 -> 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.06,
              }}
              className="flex items-center gap-2.5 mb-2"
            >
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase bg-primary/15 text-primary border border-primary/30 backdrop-blur-md font-mono">
                {currentSlide.age_rating || "T16"}
              </span>
              <div className="flex items-center gap-1.5 customer-metadata text-foreground/90">
                <Clock className="w-3.5 h-3.5 text-gold" />
                <span>{currentSlide.duration || 120} phút</span>
              </div>
              <span className="text-muted-foreground text-xs">•</span>
              <span className="customer-metadata text-gold font-semibold uppercase">
                {currentSlide.genre || "IMAX Laser Premiere"}
              </span>
            </motion.div>

            {/* Title: Delay 0ms, y: 30px -> 0, opacity 0 -> 1, Sora 750–800 */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
                delay: 0,
              }}
              className="customer-hero-title text-foreground drop-shadow-sm mb-3"
            >
              {currentSlide.title}
            </motion.h1>

            {/* Description: Delay ~110ms, y: 20px -> 0, opacity 0 -> 1, Be Vietnam Pro */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.11,
              }}
              className="customer-body text-muted-foreground line-clamp-2 sm:line-clamp-3 mb-6"
            >
              {currentSlide.description}
            </motion.p>

            {/* CTA Buttons: Delay ~160ms, y: 20px -> 0, opacity 0 -> 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.16,
              }}
              className="flex items-center gap-3 sm:gap-4 pt-1"
            >
              <Link to="/movies">
                <Button className="h-11 px-7 rounded-md bg-primary hover:bg-primary/90 text-white customer-btn-label shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] active:scale-[0.98]">
                  <Ticket className="w-4 h-4 mr-2" />
                  ĐẶT VÉ NGAY
                </Button>
              </Link>

              <Button
                variant="outline"
                onClick={handleOpenTrailer}
                className="h-11 px-6 rounded-md bg-surface/80 hover:bg-surface border-border text-foreground customer-btn-label backdrop-blur-md transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm"
              >
                <Play className="w-3.5 h-3.5 mr-2 fill-current text-gold" />
                XEM TRAILER
              </Button>
            </motion.div>
          </div>
        </AnimatePresence>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CINEMATIC REEL NAVIGATION
          Positioned strictly inside the ACTIVE hero banner:
          Active banner frame occupies top: 12%, height: 76%.
          Controls are placed at bottom: 28-36px, right: 40-48px inside the active banner.
          Structure: [ previous ]   current / total   progress line   [ next ]
          No surrounding pill container, integrated seamlessly into cinema artwork.
          ───────────────────────────────────────────────────────────── */}
      <div className="absolute top-[12%] inset-x-0 h-[76%] pointer-events-none z-30">
        <div className="relative w-full h-full max-w-[1780px] mx-auto">
          <div className="absolute right-4 sm:right-10 lg:right-12 bottom-7 sm:bottom-9 pointer-events-auto flex items-center gap-3 sm:gap-4 select-none">
            {/* Previous Button (Rounded square, icon translates -3px on hover) */}
            <button
              type="button"
              aria-label="Banner trước"
              onClick={prevSlide}
              className={cn(
                "group relative flex items-center justify-center",
                "w-9 h-9 sm:w-10 sm:h-10",
                "min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px]",
                "rounded-[10px] sm:rounded-[12px]",
                "bg-[rgba(255,255,255,0.74)] dark:bg-[rgba(10,12,18,0.65)]",
                "border border-[rgba(60,40,30,0.13)] dark:border-[rgba(255,255,255,0.15)]",
                "text-foreground/90 hover:text-foreground",
                "backdrop-blur-[4px]",
                "transition-colors duration-200",
                "focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                "cursor-pointer shadow-sm active:scale-95"
              )}
            >
              <ChevronLeft className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-x-[3px]" />
            </button>

            {/* Slide Counter: Sora, animated current number (translateY -8px / +8px, opacity 0 -> 1) */}
            <div className="flex items-baseline gap-1 select-none font-['Sora',sans-serif] px-0.5">
              <div className="relative inline-flex h-7 items-center justify-center overflow-hidden min-w-[26px] sm:min-w-[28px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={currentIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-[20px] sm:text-[22px] font-bold text-foreground leading-none tracking-tight"
                  >
                    {String(currentIndex + 1).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-xs sm:text-[13px] font-medium text-muted-foreground/75 dark:text-muted-foreground/80 leading-none">
                / {String(slides.length).padStart(2, "0")}
              </span>
            </div>

            {/* Thin Horizontal Progress Line (Communicating time until next banner) */}
            <div
              className="relative h-[2px] w-16 sm:w-24 lg:w-28 rounded-full overflow-hidden bg-[rgba(60,40,30,0.14)] dark:bg-white/15"
              aria-hidden="true"
            >
              <motion.div
                key={`hero-progress-${currentIndex}-${isPaused}`}
                className="absolute inset-0 bg-[#FF6534] origin-left rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isPaused ? 0 : 1 }}
                transition={{
                  duration: isPaused ? 0 : 7,
                  ease: "linear",
                }}
              />
            </div>

            {/* Next Button (Rounded square, icon translates +3px on hover) */}
            <button
              type="button"
              aria-label="Banner tiếp theo"
              onClick={nextSlide}
              className={cn(
                "group relative flex items-center justify-center",
                "w-9 h-9 sm:w-10 sm:h-10",
                "min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px]",
                "rounded-[10px] sm:rounded-[12px]",
                "bg-[rgba(255,255,255,0.74)] dark:bg-[rgba(10,12,18,0.65)]",
                "border border-[rgba(60,40,30,0.13)] dark:border-[rgba(255,255,255,0.15)]",
                "text-foreground/90 hover:text-foreground",
                "backdrop-blur-[4px]",
                "transition-colors duration-200",
                "focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                "cursor-pointer shadow-sm active:scale-95"
              )}
            >
              <ChevronRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Video Trailer Modal */}
      {trailerUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setTrailerUrl(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-border shadow-2xl bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTrailerUrl(null)}
              className="absolute top-3 right-3 z-10 rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="w-4 h-4" />
            </Button>
            <iframe
              src={trailerUrl}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title="Movie Trailer"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CinematicHero;
