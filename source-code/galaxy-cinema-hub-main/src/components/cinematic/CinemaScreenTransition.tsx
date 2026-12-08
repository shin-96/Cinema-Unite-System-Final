import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface CinemaScreenTransitionProps {
  movieCount: number;
}

export const CinemaScreenTransition: React.FC<CinemaScreenTransitionProps> = ({ movieCount }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  // Scale: 0.72 -> 1.03 as viewer approaches the screen
  const screenScale = useTransform(scrollYProgress, [0, 1], [0.72, 1.03]);

  // Ambient light gradually increases
  const ambientGlow = useTransform(scrollYProgress, [0, 0.6, 1], [0.15, 0.55, 0.95]);

  // Content reveal near completion of transition
  const revealOpacity = useTransform(scrollYProgress, [0.45, 0.9], [0, 1]);
  const revealY = useTransform(scrollYProgress, [0.45, 0.9], [25, 0]);

  return (
    <div
      ref={containerRef}
      className="relative w-full pt-14 pb-6 overflow-hidden select-none"
    >
      {/* Dynamic ambient cinema projector beam & floor spill */}
      <motion.div
        style={{ opacity: ambientGlow }}
        className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[85vw] max-w-5xl h-64 bg-[radial-gradient(ellipse_at_top,rgba(255,90,31,0.18),rgba(233,168,32,0.08),transparent_70%)] blur-2xl z-0"
      />

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        {/* Stylized Curved Cinema Screen */}
        <motion.div
          style={{
            scale: screenScale,
            transformOrigin: "center bottom",
          }}
          className="relative w-full max-w-5xl mx-auto rounded-t-[32px] sm:rounded-t-[64px] border-t-2 border-x border-border bg-gradient-to-b from-card via-surface-soft to-background p-6 sm:p-10 shadow-xl flex flex-col items-center text-center overflow-hidden"
        >
          {/* Subtle curved screen top glare line */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          {/* Perspective projection light cone on screen face */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.05),transparent_65%)] pointer-events-none" />

          {/* Screen Header Badge */}
          <div className="flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-surface-soft border border-border">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-gold uppercase font-semibold">
              GALAXY PREMIERE AUDITORIUM
            </span>
          </div>

          {/* Reveal Content (NOW SHOWING) */}
          <motion.div
            style={{
              opacity: revealOpacity,
              y: revealY,
            }}
            className="space-y-2 max-w-xl"
          >
            <h2 className="font-sora text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
              NOW SHOWING
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground font-sans">
              Danh sách tuyển chọn {movieCount} tác phẩm điện ảnh đang trình chiếu tại các cụm rạp
            </p>
          </motion.div>

          {/* Screen curve bottom border indicator */}
          <div className="w-32 h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent rounded-full mt-6" />
        </motion.div>
      </div>
    </div>
  );
};

export default CinemaScreenTransition;
