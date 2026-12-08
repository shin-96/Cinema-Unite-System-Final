import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import CinematicHero from "@/components/cinematic/CinematicHero";
import CinemaDiscoveryRail from "@/components/cinematic/CinemaDiscoveryRail";
import CinemaScreenTransition from "@/components/cinematic/CinemaScreenTransition";
import QuickBookingBar from "@/components/booking/QuickBookingBar";
import MovieCard from "@/components/movie/MovieCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AppContext";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { resolveMoviePoster } from "@/lib/demoAssets";
import { Movie, AgeRating } from "@/types/cinema";
import { Loader2, Flame, Calendar, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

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

const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovies();
    const justLoggedOut = sessionStorage.getItem("just_logged_out");
    if (justLoggedOut) {
      sessionStorage.removeItem("just_logged_out");
      toast({
        title: "Đã đăng xuất thành công",
        description: "Hẹn gặp lại quý khách!",
      });
    }
  }, [toast]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { movies: BackendMovie[] };
      }>(API_ENDPOINTS.MOVIES, {
        method: "GET",
      });

      if (response.success && response.data?.movies) {
        const mappedMovies: Movie[] = response.data.movies.map((m, idx) => ({
          id: m.id.toString(),
          title: m.title,
          titleVi: m.title,
          poster: resolveMoviePoster(getImageUrl(m.poster_url), idx),
          duration: m.duration,
          ageRating: m.age_rating as AgeRating,
          origin: m.origin === "Vietnam" ? "VN" : "INT",
          genre: m.genres ? m.genres.split(",").map((g) => g.trim()) : [],
          director: "",
          cast: [],
          releaseDate: m.release_date,
          description: m.description || "",
          trailerUrl: m.trailer_url || undefined,
          isNowShowing: m.status === "Now Showing",
        }));
        setMovies(mappedMovies);
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
    } finally {
      setLoading(false);
    }
  };

  const nowShowingMovies = movies.filter((m) => m.isNowShowing);
  const comingSoonMovies = movies.filter((m) => !m.isNowShowing);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-white transition-colors duration-300">
      {/* Cinematic Header */}
      <CinematicHeader />

      <main className="flex-1 pb-20">
        {/* Full-width Cinematic Hero with Scroll Progression */}
        <CinematicHero />

        {/* Prominent Discovery Gateway Section (35vh - 50vh) */}
        <CinemaDiscoveryRail movies={movies} />

        {/* Quick Booking Bar */}
        <div className="container mx-auto px-4 md:px-8 mt-6">
          <QuickBookingBar />
        </div>

        {/* Signature Scroll Scene: Cinema Screen Transition */}
        <CinemaScreenTransition movieCount={nowShowingMovies.length} />

        {/* Movie Showcase Section */}
        <section className="container mx-auto px-4 md:px-8 pb-14">
          <Tabs defaultValue="now-showing" className="w-full">
            {/* Section Header & Tabs */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="customer-mono-label text-primary">
                    DANH SÁCH CHIẾU RẠP
                  </span>
                </div>
                <h2 className="customer-section-title text-foreground">
                  Tuyển Chọn Điện Ảnh Mới Nhất
                </h2>
              </div>

              {/* Tabs Switcher */}
              <TabsList className="bg-surface-soft border border-border p-1 rounded-xl h-11">
                <TabsTrigger
                  value="now-showing"
                  className="rounded-lg px-4 py-2 customer-filter-chip data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground transition-all"
                >
                  <Flame className="w-3.5 h-3.5 mr-1.5 fill-current text-current" />
                  Đang Chiếu ({nowShowingMovies.length})
                </TabsTrigger>
                <TabsTrigger
                  value="coming-soon"
                  className="rounded-lg px-4 py-2 customer-filter-chip data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground transition-all"
                >
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  Sắp Chiếu ({comingSoonMovies.length})
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Now Showing Grid */}
            <TabsContent value="now-showing" className="mt-0 focus-visible:outline-none">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground font-mono">Đang đồng bộ dữ liệu phim...</span>
                </div>
              ) : nowShowingMovies.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground bg-surface-soft rounded-xl border border-border text-sm">
                  Hiện chưa có phim đang chiếu
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                  {nowShowingMovies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Coming Soon Grid */}
            <TabsContent value="coming-soon" className="mt-0 focus-visible:outline-none">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground font-mono">Đang đồng bộ dữ liệu phim...</span>
                </div>
              ) : comingSoonMovies.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground bg-surface-soft rounded-xl border border-border text-sm">
                  Chưa có phim sắp chiếu
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                  {comingSoonMovies.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      showBookButton={true}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </section>

        {/* Member Privilege & Promotion Editorial Section */}
        <section className="container mx-auto px-4 md:px-8 mt-4">
          <div className="relative rounded-2xl overflow-hidden bg-card border border-border p-8 sm:p-12 shadow-xl">
            {/* Subtle contextual ambient glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-primary/15 border border-primary/30 text-primary customer-mono-label mb-4">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>GALAXY PREMIERE PRIVILEGES</span>
              </div>

              <h2 className="customer-section-title text-foreground tracking-tight leading-snug mb-3">
                {isAuthenticated
                  ? `Chào mừng trở lại, ${user?.name || "Thành viên VIP"}!`
                  : "Đặc Quyền Thành Viên Galaxy Premiere"}
              </h2>

              <p className="customer-body text-muted-foreground leading-relaxed mb-6">
                {isAuthenticated
                  ? "Khám phá các đặc quyền tích điểm đổi bắp nước miễn phí và mã giảm giá độc quyền dành riêng cho hạng thẻ của bạn."
                  : "Đăng ký thành viên hoàn toàn miễn phí, nhận ngay ưu đãi cho lần đặt vé đầu tiên và tích lũy điểm thưởng trên từng giao dịch."}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                {isAuthenticated ? (
                  <Link to="/promotions">
                    <Button className="h-11 px-6 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground customer-btn-label shadow-md shadow-primary/20">
                      XEM KHO ƯU ĐÃI CỦA TÔI
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <Link to="/register">
                    <Button className="h-11 px-6 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground customer-btn-label shadow-md shadow-primary/20">
                      ĐĂNG KÝ THÀNH VIÊN
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                )}

                <Link to="/cinemas">
                  <Button
                    variant="outline"
                    className="h-11 px-6 rounded-md bg-surface-soft border border-border text-foreground hover:bg-surface customer-btn-label"
                  >
                    TÌM RẠP GẦN NHẤT
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Cinematic Editorial Footer */}
      <CinematicFooter />
    </div>
  );
};

export default HomePage;
