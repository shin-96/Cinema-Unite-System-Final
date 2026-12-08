import React, { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Search, Film as FilmIcon, Calendar, Clock, Star, X, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";
import { API_ENDPOINTS, API_BASE_URL, getImageUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

interface MovieFromAPI {
  id: number;
  title: string;
  poster_url?: string;
  duration_minutes?: number;
  duration?: number;
  release_date?: string;
  age_rating?: string;
  genres?: string;
  director?: string;
  cast?: string;
  description?: string;
  avg_rating?: string | number;
  status?: string;
}

const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [results, setResults] = useState<MovieFromAPI[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = searchParams.get("q") || "";
    setSearchQuery(query);

    const fetchMovies = async () => {
      setLoading(true);
      try {
        let url = `${API_ENDPOINTS.MOVIES}?limit=100`;
        if (query) {
          url += `&search=${encodeURIComponent(query)}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success && data.data) {
          setResults(data.data.movies || []);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error("Error fetching movies:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const currentQuery = searchParams.get("q") || "";
      if (searchQuery !== currentQuery) {
        const params = new URLSearchParams();
        if (searchQuery.trim()) {
          params.set("q", searchQuery.trim());
          navigate(`/search?${params.toString()}`, { replace: true });
        } else if (currentQuery) {
          navigate("/search", { replace: true });
        }
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [searchQuery, navigate, searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 md:px-8">
          {/* Header & Search Bar */}
          <div className="max-w-3xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary customer-mono-label mb-3">
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span>GALAXY SMART SEARCH</span>
            </div>

            <h1 className="customer-page-title text-foreground tracking-tight mb-3">
              Tìm Kiếm Tác Phẩm
            </h1>
            <p className="customer-page-subtitle text-muted-foreground max-w-lg mx-auto mb-6">
              Tìm kiếm nhanh theo tên phim, diễn viên, đạo diễn hoặc thể loại yêu thích.
            </p>

            {/* Input Box */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
              <Input
                autoFocus
                placeholder="Nhập tên phim, thể loại..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-14 pl-12 pr-12 customer-body bg-card border-border rounded-2xl text-foreground placeholder:text-muted-foreground focus:border-primary shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Results Area */}
          <div>
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-border">
              <span className="customer-mono-label text-muted-foreground">
                {searchQuery ? `Kết quả tìm kiếm cho "${searchQuery}"` : "Tất cả phim"}
              </span>
              <span className="customer-mono-label text-gold font-bold">
                {results.length} tác phẩm
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="w-9 h-9 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground font-mono">Đang tìm kiếm...</span>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-20 bg-card/70 rounded-3xl border border-border p-8 max-w-md mx-auto shadow-sm">
                <FilmIcon className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <h3 className="font-sora text-base font-bold text-foreground mb-1">
                  Không tìm thấy kết quả
                </h3>
                <p className="text-xs text-muted-foreground">
                  Thử tìm với từ khóa khác như "Hành Động", "Kinh Dị", hoặc tên phim.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                {results.map((movie) => {
                  const duration = movie.duration_minutes || movie.duration || 120;
                  const posterSrc = movie.poster_url ? getImageUrl(movie.poster_url) : "";

                  return (
                    <Link
                      key={movie.id}
                      to={`/movie/${movie.id}`}
                      className="group rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all flex flex-col shadow-sm hover:shadow-md"
                    >
                      <div className="aspect-[2/3] w-full relative overflow-hidden bg-surface-soft">
                        <CinematicImage
                          src={posterSrc}
                          alt={movie.title}
                          title={movie.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {movie.age_rating && (
                          <div className="absolute top-2.5 left-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold bg-primary/15 text-primary border border-primary/30 backdrop-blur-md">
                              {movie.age_rating}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 flex flex-col justify-between flex-1 gap-1.5 bg-card">
                        <h4 className="font-sora text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                          {movie.title}
                        </h4>
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gold" />
                            {duration}p
                          </span>
                          <span className="text-[10px] truncate max-w-[100px]">
                            {movie.genres || "Phim rạp"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default SearchPage;
