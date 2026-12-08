import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  Calendar as CalendarIcon,
  Filter,
  Search,
  Loader2,
  Film,
  Sparkles,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import MovieCard from "@/components/movie/MovieCard";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { Movie, AgeRating } from "@/types/cinema";
import { cn } from "@/lib/utils";
import CustomerPageHeader from "@/components/cinematic/CustomerPageHeader";

interface BackendMovie {
  id: number;
  title: string;
  poster_url: string;
  duration: number;
  age_rating: string;
  origin: string;
  release_date: string;
  status: string;
  description: string;
  trailer_url: string | null;
  genres: string | null;
}

interface ApiShowtime {
  id: number;
  movie_id: number;
  start_time: string;
  end_time?: string;
}

type ShowStatus = "now-showing" | "coming-soon" | "no-showtime";

type MovieListItem = Movie & {
  showStatus: ShowStatus;
};

const parseApiDate = (dateStr: string) => new Date(dateStr.replace(" ", "T"));

const getShowStatus = (
  movieId: number,
  showtimes: ApiShowtime[],
): ShowStatus => {
  const now = new Date();
  const movieShowtimes = showtimes.filter(
    (s) => Number(s.movie_id) === movieId,
  );

  if (movieShowtimes.length === 0) {
    return "no-showtime";
  }

  const hasNowShowing = movieShowtimes.some((s) => {
    const start = parseApiDate(s.start_time);
    if (Number.isNaN(start.getTime())) return false;

    const end = s.end_time
      ? parseApiDate(s.end_time)
      : new Date(start.getTime() + 2 * 60 * 60 * 1000);

    if (Number.isNaN(end.getTime())) return false;
    return now >= start && now < end;
  });

  if (hasNowShowing) {
    return "now-showing";
  }

  const hasUpcoming = movieShowtimes.some((s) => {
    const start = parseApiDate(s.start_time);
    if (Number.isNaN(start.getTime())) return false;
    return start > now;
  });

  return hasUpcoming ? "coming-soon" : "no-showtime";
};

const MoviesPage: React.FC = () => {
  const [movies, setMovies] = useState<MovieListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "now-showing" | "coming-soon">(
    "all",
  );
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const [moviesResponse, showtimesResponse] = await Promise.all([
          apiCall<{
            success: boolean;
            data: {
              movies: BackendMovie[];
            };
          }>(API_ENDPOINTS.MOVIES),
          apiCall<{
            success: boolean;
            data: {
              showtimes: ApiShowtime[];
            };
          }>(API_ENDPOINTS.SHOWTIMES),
        ]);

        const showtimes = showtimesResponse.data?.showtimes || [];

        if (moviesResponse.success && moviesResponse.data?.movies) {
          const mappedMovies: MovieListItem[] = moviesResponse.data.movies.map(
            (movie) => {
              const showStatus = getShowStatus(movie.id, showtimes);
              return {
                id: movie.id.toString(),
                title: movie.title,
                titleVi: movie.title,
                poster: getImageUrl(movie.poster_url),
                duration: movie.duration,
                ageRating: movie.age_rating as AgeRating,
                origin: movie.origin === "Vietnam" ? "VN" : "INT",
                genre: movie.genres
                  ? movie.genres.split(",").map((g) => g.trim())
                  : [],
                director: "",
                cast: [],
                releaseDate: movie.release_date,
                description: movie.description || "",
                trailerUrl: movie.trailer_url || undefined,
                isNowShowing: movie.status === "Now Showing",
                showStatus,
              };
            },
          );
          setMovies(mappedMovies);
        }
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Collect unique genres
  const allGenres = Array.from(
    new Set(movies.flatMap((m) => m.genre).filter(Boolean))
  );

  const filteredMovies = movies.filter((movie) => {
    // Status filter
    if (filter === "now-showing" && !movie.isNowShowing) return false;
    if (filter === "coming-soon" && movie.isNowShowing) return false;

    // Genre filter
    if (selectedGenre !== "all" && !movie.genre.includes(selectedGenre)) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = movie.title.toLowerCase().includes(q);
      const matchGenre = movie.genre.some((g) => g.toLowerCase().includes(q));
      if (!matchTitle && !matchGenre) return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        {/* Page Title & Breadcrumb using normalized CustomerPageHeader */}
        <div className="container mx-auto px-4 md:px-8 mb-8">
          <CustomerPageHeader
            label="Galaxy Movie Catalog"
            icon={<Film className="w-4 h-4 text-primary" />}
            title="Kho Tàng Điện Ảnh"
            subtitle="Khám phá toàn bộ tác phẩm đang chiếu và chuẩn bị công chiếu tại rạp."
            actionSlot={
              <div className="w-full sm:w-72 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm phim theo tên..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 text-sm customer-body bg-card border-border rounded-full text-foreground placeholder:text-muted-foreground focus:border-primary shadow-sm"
                />
              </div>
            }
          />

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4">
            {/* Status Pills */}
            <div className="flex items-center gap-2 bg-card p-1.5 rounded-full border border-border shadow-sm">
              <button
                onClick={() => setFilter("all")}
                className={cn(
                  "px-4 py-1.5 rounded-full customer-filter-chip transition-all",
                  filter === "all"
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                )}
              >
                Tất Cả ({movies.length})
              </button>
              <button
                onClick={() => setFilter("now-showing")}
                className={cn(
                  "px-4 py-1.5 rounded-full customer-filter-chip transition-all flex items-center gap-1.5",
                  filter === "now-showing"
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                )}
              >
                <Flame className="w-3.5 h-3.5" />
                Đang Chiếu
              </button>
              <button
                onClick={() => setFilter("coming-soon")}
                className={cn(
                  "px-4 py-1.5 rounded-full customer-filter-chip transition-all",
                  filter === "coming-soon"
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                )}
              >
                Sắp Chiếu
              </button>
            </div>

            {/* Genre Selector Pills */}
            {allGenres.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 scrollbar-none">
                <button
                  onClick={() => setSelectedGenre("all")}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full customer-filter-chip transition-all shrink-0",
                    selectedGenre === "all"
                      ? "bg-primary text-white font-semibold shadow-sm"
                      : "bg-card text-muted-foreground hover:text-foreground border border-border shadow-sm"
                  )}
                >
                  Tất Cả Thể Loại
                </button>
                {allGenres.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full customer-filter-chip transition-all shrink-0",
                      selectedGenre === genre
                        ? "bg-primary text-white font-semibold shadow-sm"
                        : "bg-card text-muted-foreground hover:text-foreground border border-border shadow-sm"
                    )}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Movies Grid */}
        <div className="container mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-3">
              <Loader2 className="w-9 h-9 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground font-mono">Đang tải danh mục phim...</span>
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="text-center py-20 bg-card/70 rounded-3xl border border-border p-8 max-w-md mx-auto shadow-sm">
              <Film className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-sora text-base font-bold text-foreground mb-1">Không tìm thấy phim</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Không có tác phẩm nào phù hợp với bộ lọc hiện tại.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilter("all");
                  setSelectedGenre("all");
                  setSearchQuery("");
                }}
                className="text-xs rounded-full border-border text-foreground hover:bg-surface-soft"
              >
                Đặt lại bộ lọc
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default MoviesPage;
