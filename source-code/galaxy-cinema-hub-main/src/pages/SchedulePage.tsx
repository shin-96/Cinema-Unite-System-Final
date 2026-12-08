import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Clock,
  Filter,
  Loader2,
  Film,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { useAuth, useBooking } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { Showtime } from "@/types/cinema";
import { cn } from "@/lib/utils";
import CustomerPageHeader from "@/components/cinematic/CustomerPageHeader";

interface Cinema {
  id: number;
  name: string;
  address: string;
}

interface ShowtimeAPI {
  id: number;
  movie_id: number;
  cinema_hall_id: number;
  start_time: string;
  end_time: string;
  base_price?: number;
  movie_title: string;
  poster_url?: string;
  duration_minutes?: number;
  age_rating?: string;
  hall_name: string;
  cinema_id: number;
  cinema_name: string;
}

const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const { setSelectedMovie, setSelectedShowtime, setSelectedCinema } = useBooking();

  const getLocalDateString = (d: Date) => {
    const tzOffsetMs = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tzOffsetMs).toISOString().split("T")[0];
  };

  const [selectedDate, setSelectedDate] = useState<string>(
    getLocalDateString(new Date())
  );
  const [selectedCinema, setLocalSelectedCinema] = useState<string>("all");
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [showtimes, setShowtimes] = useState<ShowtimeAPI[]>([]);
  const [loading, setLoading] = useState(false);

  // Generate 7-day timeline dates
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  useEffect(() => {
    const fetchCinemas = async () => {
      try {
        const response = await apiCall<{
          success: boolean;
          data: { cinemas: Cinema[] };
        }>(API_ENDPOINTS.CINEMAS);
        setCinemas(response.data?.cinemas || []);
      } catch {
        toast({
          title: "Lỗi tải rạp",
          description: "Không thể kết nối đến máy chủ",
          variant: "destructive",
        });
      }
    };
    fetchCinemas();
  }, [toast]);

  useEffect(() => {
    const fetchShowtimes = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append("date", selectedDate);
        if (selectedCinema !== "all") {
          params.append("cinema_id", selectedCinema);
        }

        const response = await apiCall<{
          success: boolean;
          data: { showtimes: ShowtimeAPI[] };
        }>(`${API_ENDPOINTS.SHOWTIMES}?${params.toString()}`);
        setShowtimes(response.data?.showtimes || []);
      } catch {
        toast({
          title: "Lỗi tải suất chiếu",
          description: "Không thể tải lịch chiếu hôm nay.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchShowtimes();
  }, [selectedDate, selectedCinema, toast]);

  const handleSelectShowtime = (showtime: ShowtimeAPI) => {
    const startTime = new Date(showtime.start_time.replace(" ", "T")).getTime();
    if (startTime < Date.now()) {
      toast({
        title: "Suất chiếu đã qua",
        description: "Vui lòng chọn suất chiếu khác còn hiệu lực.",
        variant: "destructive",
      });
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: "Vui lòng đăng nhập",
        description: "Bạn cần đăng nhập để đặt vé trực tuyến.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    // Map ShowtimeAPI to Showtime
    const basePrice = Number(showtime.base_price) || 90000;
    const mappedShowtime: Showtime = {
      id: showtime.id.toString(),
      movieId: showtime.movie_id.toString(),
      cinemaId: showtime.cinema_id.toString(),
      cinema_name: showtime.cinema_name,
      cinema: showtime.cinema_name,
      hall_name: showtime.hall_name,
      hall: showtime.hall_name,
      roomId: showtime.cinema_hall_id.toString(),
      date: showtime.start_time.split(" ")[0] || selectedDate,
      time: showtime.start_time.split(" ")[1]?.substring(0, 5) || "00:00",
      price: {
        standard: basePrice,
        vip: Math.round(basePrice * 1.2),
        couple: Math.round(basePrice * 1.5),
      },
      availableSeats: 50,
      totalSeats: 100,
      start_time: showtime.start_time,
      endTime: showtime.end_time,
    };

    setSelectedMovie(showtime.movie_id.toString());
    setSelectedCinema(showtime.cinema_id.toString());
    setSelectedShowtime(mappedShowtime);
    navigate(`/booking/seats?showtime_id=${showtime.id}`);
  };

  // Group showtimes by movie
  const groupedByMovie = showtimes.reduce(
    (acc, st) => {
      const key = st.movie_id;
      if (!acc[key]) {
        acc[key] = {
          movie_id: st.movie_id,
          movie_title: st.movie_title,
          poster_url: st.poster_url,
          duration_minutes: st.duration_minutes,
          age_rating: st.age_rating,
          cinemas: {},
        };
      }
      if (!acc[key].cinemas[st.cinema_id]) {
        acc[key].cinemas[st.cinema_id] = {
          cinema_id: st.cinema_id,
          cinema_name: st.cinema_name,
          showtimes: [],
        };
      }
      acc[key].cinemas[st.cinema_id].showtimes.push(st);
      return acc;
    },
    {} as Record<
      number,
      {
        movie_id: number;
        movie_title: string;
        poster_url?: string;
        duration_minutes?: number;
        age_rating?: string;
        cinemas: Record<
          number,
          {
            cinema_id: number;
            cinema_name: string;
            showtimes: ShowtimeAPI[];
          }
        >;
      }
    >
  );

  const moviesList = Object.values(groupedByMovie);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        {/* Page Title using normalized CustomerPageHeader */}
        <div className="container mx-auto px-4 md:px-8 mb-8">
          <CustomerPageHeader
            label="Cinema Schedule Timeline"
            icon={<Calendar className="w-4 h-4 text-primary" />}
            title="Lịch Chiếu Toàn Hệ Thống"
            subtitle="Chọn ngày và rạp chiếu để cập nhật chính xác các suất chiếu mới nhất."
            actionSlot={
              <div className="w-full sm:w-64">
                <select
                  value={selectedCinema}
                  onChange={(e) => setLocalSelectedCinema(e.target.value)}
                  className="w-full h-11 px-4 text-sm customer-body bg-card border border-border rounded-2xl text-foreground focus:outline-none focus:border-primary shadow-sm"
                >
                  <option value="all">Tất cả cụm rạp</option>
                  {cinemas.map((c) => (
                    <option key={c.id} value={c.id.toString()}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            }
          />

          {/* Horizontal Cinema Timeline (Film strip feel) */}
          <div className="py-6">
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {dates.map((d) => {
                const dateStr = getLocalDateString(d);
                const isSelected = selectedDate === dateStr;
                const isToday = getLocalDateString(new Date()) === dateStr;
                const dayName = isToday
                  ? "Hôm Nay"
                  : d.toLocaleDateString("vi-VN", { weekday: "short" });
                const dayNum = d.getDate();
                const monthNum = d.getMonth() + 1;

                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDate(dateStr)}
                    className={cn(
                      "flex flex-col items-center min-w-[85px] sm:min-w-[95px] px-3 py-3 rounded-2xl transition-all border font-mono select-none",
                      isSelected
                        ? "bg-primary text-white border-primary shadow-xl shadow-primary/25 scale-105 font-bold"
                        : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40 shadow-sm"
                    )}
                  >
                    <span className="text-[10px] uppercase font-bold tracking-wider">
                      {dayName}
                    </span>
                    <span className="text-xl font-bold font-sora my-0.5">{dayNum}</span>
                    <span className="text-[10px] opacity-70">Tháng {monthNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Showtimes List grouped by Movie */}
        <div className="container mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-3">
              <Loader2 className="w-9 h-9 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground font-mono">Đang đồng bộ suất chiếu...</span>
            </div>
          ) : moviesList.length === 0 ? (
            <div className="text-center py-20 bg-card/70 rounded-3xl border border-border p-8 max-w-md mx-auto shadow-sm">
              <Film className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-sora text-base font-bold text-foreground mb-1">
                Không có suất chiếu phù hợp
              </h3>
              <p className="text-xs text-muted-foreground">
                Hiện tại chưa có suất chiếu nào được lên lịch cho ngày hoặc rạp đã chọn.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {moviesList.map((movie) => (
                <div
                  key={movie.movie_id}
                  className="rounded-3xl bg-card border border-border overflow-hidden p-6 shadow-md"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Movie Poster & Metadata */}
                    <div className="flex items-start gap-4 lg:w-72 shrink-0">
                      <div className="w-20 sm:w-24 aspect-[2/3] rounded-xl overflow-hidden shrink-0 shadow-md border border-border">
                        <CinematicImage
                          src={getImageUrl(movie.poster_url)}
                          title={movie.movie_title}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-primary/15 text-primary border border-primary/30">
                          {movie.age_rating || "P"}
                        </span>
                        <Link to={`/movie/${movie.movie_id}`}>
                          <h3 className="customer-card-title text-foreground hover:text-primary transition-colors line-clamp-2">
                            {movie.movie_title}
                          </h3>
                        </Link>
                        {movie.duration_minutes && (
                          <p className="customer-metadata text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-gold" />
                            <span>{movie.duration_minutes} phút</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Cinemas & Showtime Chips */}
                    <div className="flex-1 space-y-4 border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6">
                      {Object.values(movie.cinemas).map((cinemaGroup) => (
                        <div key={cinemaGroup.cinema_id} className="space-y-2.5">
                          <div className="flex items-center gap-2 customer-metadata font-semibold text-foreground">
                            <MapPin className="w-3.5 h-3.5 text-primary" />
                            <span>{cinemaGroup.cinema_name}</span>
                          </div>

                          <div className="flex flex-wrap gap-2.5">
                            {cinemaGroup.showtimes.map((st) => {
                              const timeStr =
                                st.start_time.split(" ")[1]?.substring(0, 5) ||
                                "00:00";
                              const isPast =
                                new Date(st.start_time.replace(" ", "T")).getTime() <
                                Date.now();
                              const formattedPrice = st.base_price
                                ? `${Number(st.base_price).toLocaleString("vi-VN")}đ`
                                : "90.000đ";

                              return (
                                <button
                                  key={st.id}
                                  disabled={isPast}
                                  onClick={() => handleSelectShowtime(st)}
                                  className={cn(
                                    "flex flex-col items-center px-4 py-2.5 rounded-xl border transition-all text-left",
                                    isPast
                                      ? "bg-muted/40 border-border/40 text-muted-foreground/40 cursor-not-allowed"
                                      : "bg-surface-soft border-border hover:border-primary hover:bg-primary/5 text-foreground shadow-sm group cursor-pointer"
                                  )}
                                >
                                  <span className="font-sora font-bold text-sm tracking-wide group-hover:text-primary transition-colors">
                                    {timeStr}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground font-mono">
                                    {st.hall_name}
                                  </span>
                                  <span className="text-[10px] text-primary font-mono font-semibold mt-0.5">
                                    {formattedPrice}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default SchedulePage;
