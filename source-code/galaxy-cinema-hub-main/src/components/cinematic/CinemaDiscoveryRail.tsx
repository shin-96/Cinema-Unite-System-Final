import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Flame,
  Calendar,
  X,
  Clock,
  Play,
  Ticket,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Movie } from "@/types/cinema";
import { cn } from "@/lib/utils";
import CinematicImage from "./CinematicImage";

interface CinemaDiscoveryRailProps {
  movies: Movie[];
}

type GatewayAction = "search" | "hot" | "upcoming" | null;

export const CinemaDiscoveryRail: React.FC<CinemaDiscoveryRailProps> = ({ movies }) => {
  const [activeAction, setActiveAction] = useState<GatewayAction>(null);
  const [hoveredAction, setHoveredAction] = useState<GatewayAction>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHotIndex, setSelectedHotIndex] = useState(0);
  const [activeTrailerUrl, setActiveTrailerUrl] = useState<string | null>(null);

  const sectionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Solar-inspired scroll entrance:
  // Discovery section translateY: 70px -> 0, opacity: 0.6 -> 1
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const discoveryY = useTransform(scrollYProgress, [0, 1], [70, 0]);
  const discoveryOpacity = useTransform(scrollYProgress, [0, 1], [0.6, 1]);

  // Now showing movies
  const nowShowing = useMemo(() => movies.filter((m) => m.isNowShowing), [movies]);

  // Upcoming movies sorted chronologically by releaseDate
  const upcomingMovies = useMemo(() => {
    return movies
      .filter((m) => !m.isNowShowing)
      .sort((a, b) => {
        const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
        const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
        return dateA - dateB;
      });
  }, [movies]);

  // Top ranked hot movies (up to 5)
  const rankedHotMovies = useMemo(() => {
    return nowShowing.slice(0, 5);
  }, [nowShowing]);

  const focusedHotMovie = rankedHotMovies[selectedHotIndex] || rankedHotMovies[0];

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.titleVi && m.titleVi.toLowerCase().includes(q)) ||
        m.genre.some((g) => g.toLowerCase().includes(q))
    );
  }, [movies, searchQuery]);

  // Group upcoming movies by Month for editorial timeline
  const timelineByMonth = useMemo(() => {
    const groups: { [monthKey: string]: { monthName: string; items: Movie[] } } = {};

    upcomingMovies.forEach((movie) => {
      let monthKey = "Upcoming";
      let monthName = "SẮP KHỞI CHIẾU";

      if (movie.releaseDate) {
        const d = new Date(movie.releaseDate);
        if (!isNaN(d.getTime())) {
          monthKey = `${d.getFullYear()}-${d.getMonth() + 1}`;
          monthName = `THÁNG ${d.getMonth() + 1} • ${d.getFullYear()}`;
        }
      }

      if (!groups[monthKey]) {
        groups[monthKey] = { monthName, items: [] };
      }
      groups[monthKey].items.push(movie);
    });

    return Object.values(groups);
  }, [upcomingMovies]);

  // Close panel on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveAction(null);
        setActiveTrailerUrl(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleAction = (action: GatewayAction) => {
    if (activeAction === action) {
      setActiveAction(null);
    } else {
      setActiveAction(action);
      if (action === "hot") setSelectedHotIndex(0);
      if (action === "search") setSearchQuery("");
      // Scroll panel into view smoothly after opening
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }
  };

  const getYouTubeEmbed = (url?: string) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([a-zA-Z0-9_-]{11})/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-30 w-full min-h-[35vh] lg:min-h-[42vh] flex flex-col justify-center py-12 sm:py-16 bg-background border-b border-border transition-colors select-none"
    >
      <motion.div
        style={{
          y: discoveryY,
          opacity: discoveryOpacity,
        }}
        className="container mx-auto px-4 md:px-8"
      >
        {/* Editorial Section Header */}
        <div className="text-center max-w-xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 mb-2 px-3 py-0.5 rounded-full bg-surface-soft border border-border">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">
              GATEWAY
            </span>
          </div>
          <h2 className="font-sora text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground uppercase">
            KHÁM PHÁ ĐIỆN ẢNH
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-1.5 font-sans">
            Hôm nay bạn muốn xem gì?
          </p>
        </div>

        {/* ────────────────────────────────────────────────
            THREE DISCOVERY ACTIONS GATEWAY
            ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {/* ACTION 01: TÌM PHIM */}
          <button
            onClick={() => toggleAction("search")}
            onMouseEnter={() => setHoveredAction("search")}
            onMouseLeave={() => setHoveredAction(null)}
            className={cn(
              "group relative overflow-hidden rounded-xl p-6 sm:p-7 border text-left transition-all duration-300 flex flex-col justify-between h-40 sm:h-44",
              activeAction === "search"
                ? "bg-card border-primary shadow-lg shadow-primary/10"
                : "bg-surface hover:bg-surface-soft border-border hover:border-border/80"
            )}
          >
            {/* Very large faint 01 behind action */}
            <span className="absolute right-4 -bottom-3 font-sora font-extrabold text-7xl sm:text-8xl select-none pointer-events-none text-foreground opacity-[0.05] group-hover:opacity-[0.09] transition-opacity">
              01
            </span>

            <div className="flex items-center justify-between relative z-10">
              <span className="font-mono text-xs tracking-widest text-muted-foreground font-semibold">
                01
              </span>
              <div
                className={cn(
                  "transition-transform duration-300",
                  (hoveredAction === "search" || activeAction === "search") && "translate-x-1 -translate-y-1"
                )}
              >
                <Search
                  className={cn(
                    "w-5 h-5 transition-colors",
                    activeAction === "search" ? "text-primary" : "text-muted-foreground group-hover:text-primary"
                  )}
                />
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-sora text-lg sm:text-xl font-bold tracking-wider text-foreground">
                TÌM PHIM
              </h3>
              <p className="text-xs text-muted-foreground mt-1 font-sans">
                Tra cứu theo tên, thể loại & diễn viên
              </p>

              {/* Expanding Underline */}
              <div className="relative w-full h-0.5 bg-border mt-3 overflow-hidden rounded-full">
                <div
                  className={cn(
                    "absolute left-0 top-0 bottom-0 bg-primary transition-all duration-300 ease-out",
                    activeAction === "search" || hoveredAction === "search" ? "w-full" : "w-0"
                  )}
                />
              </div>
            </div>
          </button>

          {/* ACTION 02: THỊNH HÀNH */}
          <button
            onClick={() => toggleAction("hot")}
            onMouseEnter={() => setHoveredAction("hot")}
            onMouseLeave={() => setHoveredAction(null)}
            className={cn(
              "group relative overflow-hidden rounded-xl p-6 sm:p-7 border text-left transition-all duration-300 flex flex-col justify-between h-40 sm:h-44",
              activeAction === "hot"
                ? "bg-card border-primary shadow-lg shadow-primary/10"
                : "bg-surface hover:bg-surface-soft border-border hover:border-border/80"
            )}
          >
            {/* Very large faint 02 behind action */}
            <span className="absolute right-4 -bottom-3 font-sora font-extrabold text-7xl sm:text-8xl select-none pointer-events-none text-foreground opacity-[0.05] group-hover:opacity-[0.09] transition-opacity">
              02
            </span>

            <div className="flex items-center justify-between relative z-10">
              <span className="font-mono text-xs tracking-widest text-muted-foreground font-semibold">
                02
              </span>
              <div
                className={cn(
                  "transition-transform duration-300",
                  (hoveredAction === "hot" || activeAction === "hot") && "translate-x-1 -translate-y-1"
                )}
              >
                <Flame
                  className={cn(
                    "w-5 h-5 transition-colors",
                    activeAction === "hot" ? "text-primary fill-current" : "text-muted-foreground group-hover:text-primary"
                  )}
                />
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-sora text-lg sm:text-xl font-bold tracking-wider text-foreground">
                THỊNH HÀNH
              </h3>
              <p className="text-xs text-muted-foreground mt-1 font-sans">
                Bảng xếp hạng Top 5 phim sốt vé
              </p>

              {/* Expanding Underline */}
              <div className="relative w-full h-0.5 bg-border mt-3 overflow-hidden rounded-full">
                <div
                  className={cn(
                    "absolute left-0 top-0 bottom-0 bg-primary transition-all duration-300 ease-out",
                    activeAction === "hot" || hoveredAction === "hot" ? "w-full" : "w-0"
                  )}
                />
              </div>
            </div>
          </button>

          {/* ACTION 03: SẮP CHIẾU */}
          <button
            onClick={() => toggleAction("upcoming")}
            onMouseEnter={() => setHoveredAction("upcoming")}
            onMouseLeave={() => setHoveredAction(null)}
            className={cn(
              "group relative overflow-hidden rounded-xl p-6 sm:p-7 border text-left transition-all duration-300 flex flex-col justify-between h-40 sm:h-44",
              activeAction === "upcoming"
                ? "bg-card border-gold shadow-lg shadow-gold/10"
                : "bg-surface hover:bg-surface-soft border-border hover:border-border/80"
            )}
          >
            {/* Very large faint 03 behind action */}
            <span className="absolute right-4 -bottom-3 font-sora font-extrabold text-7xl sm:text-8xl select-none pointer-events-none text-foreground opacity-[0.05] group-hover:opacity-[0.09] transition-opacity">
              03
            </span>

            <div className="flex items-center justify-between relative z-10">
              <span className="font-mono text-xs tracking-widest text-muted-foreground font-semibold">
                03
              </span>
              <div
                className={cn(
                  "transition-transform duration-300",
                  (hoveredAction === "upcoming" || activeAction === "upcoming") && "translate-x-1 -translate-y-1"
                )}
              >
                <Calendar
                  className={cn(
                    "w-5 h-5 transition-colors",
                    activeAction === "upcoming" ? "text-gold" : "text-muted-foreground group-hover:text-gold"
                  )}
                />
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="font-sora text-lg sm:text-xl font-bold tracking-wider text-foreground">
                SẮP CHIẾU
              </h3>
              <p className="text-xs text-muted-foreground mt-1 font-sans">
                Dòng thời gian khởi chiếu rạp
              </p>

              {/* Expanding Underline */}
              <div className="relative w-full h-0.5 bg-border mt-3 overflow-hidden rounded-full">
                <div
                  className={cn(
                    "absolute left-0 top-0 bottom-0 bg-gold transition-all duration-300 ease-out",
                    activeAction === "upcoming" || hoveredAction === "upcoming" ? "w-full" : "w-0"
                  )}
                />
              </div>
            </div>
          </button>
        </div>

        {/* ────────────────────────────────────────────────
            ACTIVE DISCOVERY PANEL (CONNECTED BELOW)
            ──────────────────────────────────────────────── */}
        <AnimatePresence>
          {activeAction && (
            <motion.div
              ref={panelRef}
              key={activeAction}
              initial={{ height: 0, opacity: 0, y: -8 }}
              animate={{ height: "auto", opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden mt-8 max-w-5xl mx-auto"
            >
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-xl relative">
                {/* Connecting indicator bar on top */}
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-border">
                  <div className="flex items-center gap-2">
                    {activeAction === "search" && (
                      <span className="text-primary font-semibold text-xs tracking-wider">TÌM KIẾM THEO YÊU CẦU</span>
                    )}
                    {activeAction === "hot" && (
                      <span className="text-primary font-semibold text-xs tracking-wider">BẢNG XẾP HẠNG THỊNH HÀNH</span>
                    )}
                    {activeAction === "upcoming" && (
                      <span className="text-gold font-semibold text-xs tracking-wider">DÒNG THỜI GIAN PHÁT HÀNH</span>
                    )}
                  </div>
                  <button
                    onClick={() => setActiveAction(null)}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors p-1"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-[11px] font-medium">Đóng [Esc]</span>
                  </button>
                </div>

                {/* ────────────────────────────────────────────────
                    PANEL 1: EDITORIAL SEARCH
                    ──────────────────────────────────────────────── */}
                {activeAction === "search" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="customer-section-title text-foreground mb-6">
                        Bạn muốn xem gì tối nay?
                      </h3>

                      {/* Minimal Underline Search Input */}
                      <div className="relative border-b-2 border-border focus-within:border-primary transition-colors pb-2">
                        <input
                          type="text"
                          autoFocus
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Nhập tên phim, đạo diễn hoặc thể loại..."
                          className="w-full bg-transparent text-lg sm:text-xl font-sora text-foreground placeholder:text-muted-foreground/60 outline-none pr-10"
                        />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Trending Tags for Quick Filter */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <span className="customer-metadata text-muted-foreground mr-2 font-medium">Gợi ý nhanh:</span>
                      {["Hành Động", "Kinh Dị", "Khoa Học Viễn Tưởng", "Hoạt Hình", "Hài", "Tâm Lý"].map(
                        (tag) => (
                          <button
                            key={tag}
                            onClick={() => setSearchQuery(tag)}
                            className={cn(
                              "px-3.5 py-1.5 rounded-full customer-filter-chip transition-all border",
                              searchQuery.toLowerCase() === tag.toLowerCase()
                                ? "bg-primary border-primary text-white font-semibold"
                                : "bg-surface-soft border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                            )}
                          >
                            {tag}
                          </button>
                        )
                      )}
                    </div>

                    {/* Search Results Display */}
                    {searchQuery.trim() && (
                      <div className="pt-4">
                        <div className="customer-metadata text-muted-foreground mb-4">
                          Kết quả ({searchResults.length}):
                        </div>
                        {searchResults.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-8 text-center bg-surface-soft rounded-lg border border-border">
                            Không tìm thấy phim phù hợp với từ khóa &ldquo;{searchQuery}&rdquo;.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
                            {searchResults.map((m, idx) => (
                              <Link
                                key={m.id}
                                to={`/movie/${m.id}`}
                                onClick={() => setActiveAction(null)}
                                className="group block rounded-lg overflow-hidden bg-surface border border-border hover:border-primary/50 transition-all shadow-sm"
                              >
                                <div className="aspect-[2/3] w-full overflow-hidden bg-black/10 relative">
                                  <CinematicImage
                                    src={m.poster}
                                    alt={m.title}
                                    seedIndex={idx}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute top-2 left-2">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/70 backdrop-blur-md text-gold border border-white/10">
                                      {m.ageRating}
                                    </span>
                                  </div>
                                </div>
                                <div className="p-3">
                                  <h4 className="font-sora text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">
                                    {m.title}
                                  </h4>
                                  <p className="text-[11px] text-muted-foreground font-mono mt-1 truncate">
                                    {m.genre.join(" • ") || "Điện ảnh"}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ────────────────────────────────────────────────
                    PANEL 2: RANKED HOT MOVIES
                    ──────────────────────────────────────────────── */}
                {activeAction === "hot" && (
                  <div className="grid lg:grid-cols-[380px,1fr] gap-8 items-start">
                    {/* Left: Ranked List with Large Background Numbers */}
                    <div className="space-y-3">
                      <div className="customer-mono-label text-muted-foreground mb-3">
                        TOP 5 PHIM ĂN KHÁCH NHẤT TUẦN
                      </div>

                      {rankedHotMovies.map((movie, idx) => {
                        const isSelected = idx === selectedHotIndex;
                        const rankNumber = `0${idx + 1}`;

                        return (
                          <div
                            key={movie.id}
                            onClick={() => setSelectedHotIndex(idx)}
                            className={cn(
                              "relative overflow-hidden cursor-pointer rounded-lg p-3.5 border transition-all duration-300 group flex items-center justify-between",
                              isSelected
                                ? "bg-surface border-primary shadow-md"
                                : "bg-surface-soft/60 border-border hover:bg-surface hover:border-border/80"
                            )}
                          >
                            {/* Subtle Editorial Watermark Number (Contained strictly within card) */}
                            <span
                              className={cn(
                                "absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 font-sora font-extrabold text-4xl sm:text-5xl select-none pointer-events-none transition-opacity leading-none",
                                isSelected ? "text-primary opacity-[0.08]" : "text-foreground opacity-[0.05] group-hover:opacity-[0.07]"
                              )}
                              aria-hidden="true"
                            >
                              {rankNumber}
                            </span>

                            <div className="flex items-center gap-3.5 relative z-10 min-w-0">
                              <span
                                className={cn(
                                  "font-mono text-sm font-bold w-6 shrink-0",
                                  isSelected ? "text-primary" : "text-muted-foreground"
                                )}
                              >
                                {rankNumber}
                              </span>
                              <div className="min-w-0">
                                <h4
                                  className={cn(
                                    "font-sora text-sm font-bold truncate transition-colors",
                                    isSelected ? "text-foreground" : "text-foreground/85 group-hover:text-foreground"
                                  )}
                                >
                                  {movie.title}
                                </h4>
                                <p className="customer-metadata text-muted-foreground mt-0.5 truncate">
                                  {movie.genre.slice(0, 2).join(" • ") || "Phim rạp"} • {movie.duration} phút
                                </p>
                              </div>
                            </div>

                            <ChevronRight
                              className={cn(
                                "w-4 h-4 shrink-0 transition-transform relative z-10",
                                isSelected ? "text-primary translate-x-1" : "text-muted-foreground/40"
                              )}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Right: Focused Movie Hero Card */}
                    {focusedHotMovie && (
                      <div className="bg-surface rounded-xl border border-border p-6 sm:p-7 relative overflow-hidden">
                        <div className="grid sm:grid-cols-[160px,1fr] gap-6 items-start relative z-10">
                          {/* Poster thumbnail */}
                          <div className="aspect-[2/3] rounded-lg overflow-hidden border border-border bg-black/10 shadow-md relative">
                            <CinematicImage
                              src={focusedHotMovie.poster}
                              alt={focusedHotMovie.title}
                              seedIndex={selectedHotIndex}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 left-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-white/90 text-primary border border-primary/30 shadow-sm">
                                {focusedHotMovie.ageRating}
                              </span>
                            </div>
                          </div>

                          {/* Details */}
                          <div className="space-y-3.5">
                            <div className="space-y-1">
                              <span className="text-primary font-semibold text-xs tracking-wider">
                                TOP #{selectedHotIndex + 1} TUẦN NÀY
                              </span>
                              <h3 className="customer-section-title text-foreground leading-tight">
                                {focusedHotMovie.title}
                              </h3>
                              <div className="flex flex-wrap items-center gap-3 pt-1 customer-metadata text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-gold" />
                                  {focusedHotMovie.duration} phút
                                </span>
                                <span>•</span>
                                <span>{focusedHotMovie.genre.join(", ") || "Điện ảnh"}</span>
                              </div>
                            </div>

                            <p className="customer-body text-muted-foreground line-clamp-3 leading-relaxed">
                              {focusedHotMovie.description ||
                                "Tác phẩm điện ảnh nổi bật nhận được sự đón nhận nồng nhiệt từ khán giả với những suất chiếu kín chỗ."}
                            </p>

                            {/* Action CTAs */}
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                              <Link
                                to={`/movie/${focusedHotMovie.id}`}
                                onClick={() => setActiveAction(null)}
                                className="px-5 py-2.5 rounded-md bg-primary hover:bg-primary/90 text-white customer-btn-label flex items-center gap-2 shadow-md shadow-primary/20 transition-all hover:scale-[1.02]"
                              >
                                <Ticket className="w-3.5 h-3.5" />
                                Đặt Vé Ngay
                              </Link>

                              {focusedHotMovie.trailerUrl && (
                                <button
                                  onClick={() =>
                                    setActiveTrailerUrl(getYouTubeEmbed(focusedHotMovie.trailerUrl))
                                  }
                                  className="px-4 py-2.5 rounded-md bg-surface-soft hover:bg-surface border border-border text-foreground customer-btn-label flex items-center gap-2 transition-colors"
                                >
                                  <Play className="w-3.5 h-3.5 text-gold fill-current" />
                                  Trailer
                                </button>
                              )}

                              <Link
                                to={`/movie/${focusedHotMovie.id}`}
                                onClick={() => setActiveAction(null)}
                                className="px-3 py-2 customer-metadata text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                              >
                                Chi tiết <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ────────────────────────────────────────────────
                    PANEL 3: RELEASE TIMELINE (COMING SOON)
                    ──────────────────────────────────────────────── */}
                {activeAction === "upcoming" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="customer-section-title text-foreground">
                        Lịch Khởi Chiếu Phim Sắp Chiếu
                      </h3>
                      <p className="customer-page-subtitle text-muted-foreground mt-1">
                        Dòng thời gian các tác phẩm điện ảnh sẽ ra rạp trong thời gian tới.
                      </p>
                    </div>

                    {timelineByMonth.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-8 text-center bg-surface-soft rounded-lg border border-border">
                        Hiện chưa có dữ liệu phim sắp khởi chiếu.
                      </p>
                    ) : (
                      <div className="space-y-8">
                        {timelineByMonth.map((group, gIdx) => (
                          <div key={gIdx} className="space-y-3">
                            {/* Month Header Banner */}
                            <div className="flex items-center gap-3">
                              <span className="px-2.5 py-0.5 rounded bg-gold/15 border border-gold/30 text-gold text-[10px] font-mono font-bold tracking-widest uppercase">
                                {group.monthName}
                              </span>
                              <div className="flex-1 h-px bg-border" />
                            </div>

                            {/* Timeline rows */}
                            <div className="divide-y divide-border border-y border-border">
                              {group.items.map((movie) => {
                                const releaseDay = movie.releaseDate
                                  ? new Date(movie.releaseDate).getDate().toString().padStart(2, "0")
                                  : "--";

                                return (
                                  <Link
                                    key={movie.id}
                                    to={`/movie/${movie.id}`}
                                    onClick={() => setActiveAction(null)}
                                    className="group flex items-center justify-between py-3 px-2 hover:bg-surface-soft transition-colors rounded"
                                  >
                                    {/* Date Column */}
                                    <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                                      <div className="font-mono text-base sm:text-lg font-bold text-gold w-8 shrink-0">
                                        {releaseDay}
                                      </div>

                                      <div className="w-8 h-px bg-border hidden sm:block shrink-0" />

                                      {/* Movie Info */}
                                      <div className="min-w-0">
                                        <h4 className="font-sora text-sm sm:text-base font-bold text-foreground truncate group-hover:text-gold transition-colors">
                                          {movie.title}
                                        </h4>
                                        <p className="text-[11px] font-sans text-muted-foreground truncate">
                                          {movie.genre.join(" • ") || "Điện ảnh"} • {movie.duration}m
                                        </p>
                                      </div>
                                    </div>

                                    {/* Right meta badge */}
                                    <div className="flex items-center gap-3 shrink-0">
                                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-soft text-muted-foreground border border-border">
                                        {movie.ageRating}
                                      </span>
                                      <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Video Trailer Modal */}
        <AnimatePresence>
          {activeTrailerUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
              onClick={() => setActiveTrailerUrl(null)}
            >
              <div
                className="relative w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden border border-border shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setActiveTrailerUrl(null)}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </button>
                <iframe
                  src={activeTrailerUrl}
                  title="Trailer"
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};

export default CinemaDiscoveryRail;
