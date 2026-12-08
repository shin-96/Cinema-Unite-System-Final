import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Clock, X, AlertCircle, Shield, Loader } from "lucide-react";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";
import { Button } from "@/components/ui/button";
import { useAuth, useBooking } from "@/contexts/AppContext";
import { systemConfig } from "@/data/mockData";
import { Seat } from "@/types/cinema";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useHoldTimer, formatHoldTime } from "@/hooks/useHoldTimer";
import {
  validateAge,
  validateCurfew,
  calculateShowtimeEnd,
  formatAgeRating,
  getAgeRatingColor,
} from "@/lib/validation";
import AgeWarningDialog from "@/components/booking/AgeWarningDialog";
import CurfewWarningDialog from "@/components/booking/CurfewWarningDialog";
import { Badge } from "@/components/ui/badge";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { BookingService } from "@/services/booking.service";

interface SeatFromAPI {
  id: number;
  row_code: string;
  number: number;
  seat_type: string;
  price_multiplier: number;
  status: string;
  held_by_me?: boolean;
  calculated_price: number;
}

interface SeatMapResponse {
  showtime: {
    id: number;
    movie_title: string;
    hall_name: string;
    cinema_name: string;
    start_time: string;
  };
  seat_map: {
    [key: string]: SeatFromAPI[];
  };
  summary: {
    total_seats: number;
    available: number;
    holding: number;
    sold: number;
    maintenance: number;
  };
}

interface MovieData {
  id: string | number;
  title: string;
  poster_url?: string;
  poster?: string;
  duration?: number;
  duration_minutes?: number;
  age_rating?: string;
  ageRating?: string;
}

interface ValidationError {
  isValid: boolean;
  userAge?: number;
  requiredAge?: number;
  message?: string;
  showtimeEnd?: string;
  curfewTime?: string;
}

const SeatSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const {
    selectedMovie,
    selectedShowtime,
    selectedSeats,
    addSeat,
    removeSeat,
    clearBooking,
    setSelectedMovie,
    setSelectedShowtime,
    startHoldTimer,
  } = useBooking();

  const { timeLeft, isActive: holdTimerActive } = useHoldTimer();

  // Helper to safely convert string to AgeRating type
  const normalizeAgeRating = (
    value: string | undefined,
  ): "P" | "K" | "T13" | "T16" | "T18" | "C" => {
    const ageRatings: ("P" | "K" | "T13" | "T16" | "T18" | "C")[] = [
      "P",
      "K",
      "T13",
      "T16",
      "T18",
      "C",
    ];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (ageRatings.includes(value as any) ? value : "P") as
      | "P"
      | "K"
      | "T13"
      | "T16"
      | "T18"
      | "C";
  };

  const [seatMap, setSeatMap] = useState<Seat[][]>([]);
  const [ageWarningOpen, setAgeWarningOpen] = useState(false);
  const [curfewWarningOpen, setCurfewWarningOpen] = useState(false);
  const [ageValidation, setAgeValidation] = useState<ValidationError | null>(
    null,
  );
  const [curfewValidation, setCurfewValidation] =
    useState<ValidationError | null>(null);
  const [loading, setLoading] = useState(true);

  const [movie, setMovie] = useState<MovieData | null>(null);
  const hasShownAuthWarning = useRef(false);

  useEffect(() => {
    if (!user) {
      if (!hasShownAuthWarning.current) {
        hasShownAuthWarning.current = true;
        toast({
          title: "Vui lòng đăng nhập",
          description:
            "Bạn cần đăng nhập để đặt vé. Khách chỉ có thể xem lịch chiếu.",
          variant: "destructive",
        });
      }
      navigate("/login");
    }
  }, [user, navigate, toast]);

  // Initialize from query params if context is empty
  useEffect(() => {
    const movieParam = searchParams.get("movie");
    const showtimeParam = searchParams.get("showtime");

    if (movieParam && !selectedMovie) {
      setSelectedMovie(movieParam);
    }

    if (showtimeParam && !selectedShowtime) {
      // We don't have the full showtime object yet, but we'll fetch its data
      // For now, minimal object to satisfy the context check
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setSelectedShowtime({ id: showtimeParam } as any);
    }
  }, [
    searchParams,
    selectedMovie,
    selectedShowtime,
    setSelectedMovie,
    setSelectedShowtime,
  ]);

  // Fetch movie data from API
  useEffect(() => {
    const movieId = selectedMovie || searchParams.get("movie");
    if (!movieId) return;

    const fetchMovie = async () => {
      try {
        const response = await apiCall<{
          success: boolean;
          data: { movie: MovieData };
        }>(API_ENDPOINTS.MOVIE_DETAIL(parseInt(movieId)));
        if (response.success && response.data?.movie) {
          const m = response.data.movie;
          setMovie({
            id: String(m.id),
            title: m.title,
            poster_url: m.poster_url || m.poster || "",
            poster: m.poster_url
              ? getImageUrl(m.poster_url)
              : m.poster
                ? getImageUrl(m.poster)
                : "",
            duration: m.duration || m.duration_minutes || 0,
            duration_minutes: m.duration_minutes || m.duration || 0,
            age_rating: normalizeAgeRating(m.age_rating || m.ageRating),
            ageRating: normalizeAgeRating(m.age_rating || m.ageRating),
          });
        }
      } catch (error) {
        console.error("Failed to fetch movie:", error);
      }
    };
    fetchMovie();
  }, [selectedMovie, searchParams]);

  // Convert API response to component format
  const convertSeatMap = (apiResponse: SeatMapResponse): Seat[][] => {
    const rows = Object.keys(apiResponse.seat_map).sort();
    return rows.map((rowCode) => {
      return apiResponse.seat_map[rowCode].map((seat) => {
        const seatTypeLower = seat.seat_type.toLowerCase();
        let type: "standard" | "vip" | "couple" = "standard";
        if (seatTypeLower === "vip") type = "vip";
        else if (seatTypeLower === "sweetbox" || seatTypeLower === "couple")
          type = "couple";

        // Ghế do chính mình giữ → hiển thị available để có thể chọn lại
        let seatStatus:
          | "available"
          | "held"
          | "sold"
          | "maintenance"
          | "inactive"
          | "selected" = "available";
        if (seat.status === "Inactive" || (seat as unknown as { layout_status?: string }).layout_status === "Inactive")
          seatStatus = "inactive";
        else if (seat.status === "SOLD") seatStatus = "sold";
        else if (seat.status === "Maintenance" || seat.status === "Broken") seatStatus = "maintenance";
        else if (seat.status === "HOLDING" && !seat.held_by_me)
          seatStatus = "held";

        return {
          // Use DB seat id for booking API; render row/number for display.
          id: String(seat.id),
          row: seat.row_code,
          number: seat.number,
          type,
          status: seatStatus,
          price: Number(seat.calculated_price) || 0,
        };
      });
    });
  };

  useEffect(() => {
    const movieId = selectedMovie || searchParams.get("movie");
    const showtimeId = selectedShowtime?.id || searchParams.get("showtime");

    if (!movieId || !showtimeId) {
      // Only redirect if both are missing after initialization
      const timer = setTimeout(() => {
        if (!selectedMovie && !searchParams.get("movie")) {
          navigate("/");
        }
      }, 500);
      return () => clearTimeout(timer);
    }

    const fetchSeatMap = async () => {
      try {
        setLoading(true);
        const response = await apiCall<{
          success: boolean;
          data: SeatMapResponse;
        }>(API_ENDPOINTS.SHOWTIME_SEAT_MAP(parseInt(showtimeId)));

        const seatMapData =
          response.data || (response as unknown as SeatMapResponse);

        // If we initialized from query params, update the showtime object in context with real data
        if (
          seatMapData.showtime &&
          (!selectedShowtime || !selectedShowtime.start_time)
        ) {
          setSelectedShowtime({
            id: String(seatMapData.showtime.id),
            time: new Date(seatMapData.showtime.start_time).toLocaleTimeString(
              "vi-VN",
              {
                hour: "2-digit",
                minute: "2-digit",
              },
            ),
            date: seatMapData.showtime.start_time.split(" ")[0],
            start_time: seatMapData.showtime.start_time,
            hall: seatMapData.showtime.hall_name,
            cinema: seatMapData.showtime.cinema_name,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } as any);
        }

        const convertedSeatMap = convertSeatMap(seatMapData);
        setSeatMap(convertedSeatMap);
      } catch (error) {
        console.error("Failed to fetch seat map:", error);
        toast({
          title: "Lỗi",
          description: "Không thể tải sơ đồ ghế. Vui lòng thử lại.",
          variant: "destructive",
        });
        navigate("/schedule");
      } finally {
        setLoading(false);
      }
    };

    fetchSeatMap();
  }, [
    selectedMovie,
    selectedShowtime,
    searchParams,
    navigate,
    toast,
    setSelectedShowtime,
  ]);

  // refreshSeatMap: gọi lại seat-map API để cập nhật trạng thái ghế (polling)
  const refreshSeatMap = async () => {
    const showtimeId = selectedShowtime?.id || searchParams.get("showtime");
    if (!showtimeId) return;
    try {
      const response = await apiCall<{
        success: boolean;
        data: SeatMapResponse;
      }>(API_ENDPOINTS.SHOWTIME_SEAT_MAP(parseInt(showtimeId)));
      const seatMapData =
        response.data || (response as unknown as SeatMapResponse);
      const convertedSeatMap = convertSeatMap(seatMapData);
      setSeatMap(convertedSeatMap);
    } catch {
      // Polling thất bại thì bỏ qua
    }
  };

  // Polling cập nhật ghế mỗi 5 giây để hiển thị realtime
  useEffect(() => {
    const showtimeId = selectedShowtime?.id || searchParams.get("showtime");
    if (!showtimeId) return;

    const pollInterval = setInterval(() => {
      refreshSeatMap();
    }, 5000);

    return () => clearInterval(pollInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedShowtime, searchParams]);

  // Track whether pending booking has been synced to avoid re-syncing on every render
  const hasSyncedPendingBooking = useRef(false);
  // Track seat IDs that belong to the user's own pending booking
  const pendingBookingSeatIds = useRef<Set<string>>(new Set());

  // if user has an active booking for this showtime, sync seats once
  useEffect(() => {
    const showtimeId = selectedShowtime?.id || searchParams.get("showtime");
    const userId = user?.id;
    if (!showtimeId || !userId) return;
    if (hasSyncedPendingBooking.current) return;

    let isCancelled = false;

    const syncPendingBookingSeats = async () => {
      try {
        const hasPendingBooking = await BookingService.checkBookingPending(
          userId,
          showtimeId,
        );
        if (!hasPendingBooking || isCancelled) return;

        const booking = await BookingService.getBookingByUserAndShowtime(
          userId,
          showtimeId,
        );
        const seatOfBooking = booking.data?.seats || [];

        const seatIds = new Set<string>();

        seatOfBooking.forEach((seat) => {
          const seatTypeLower = seat.seat_type.toLowerCase();
          let type: "standard" | "vip" | "couple" = "standard";
          if (seatTypeLower === "vip") type = "vip";
          else if (seatTypeLower === "sweetbox" || seatTypeLower === "couple")
            type = "couple";

          const seatId = String(seat.id);
          seatIds.add(seatId);
          removeSeat(seatId);

          addSeat({
            id: seatId,
            row: seat.row_number,
            number: Number(seat.seat_number) || 0,
            type,
            status: "selected" as const,
            price: Number(seat.price) || 0,
          });
        });

        if (!isCancelled) {
          pendingBookingSeatIds.current = seatIds;
          hasSyncedPendingBooking.current = true;

          // Update seatMap: change user's own held seats to "available" so toggle works visually
          setSeatMap((prev) =>
            prev.map((row) =>
              row.map((s) =>
                seatIds.has(s.id) ? { ...s, status: "available" as const } : s,
              ),
            ),
          );
        }
      } catch (error) {
        console.error("Failed to sync pending booking seats:", error);
      }
    };

    void syncPendingBookingSeats();

    return () => {
      isCancelled = true;
    };
  }, [selectedShowtime, searchParams, user, addSeat, removeSeat]);

  const handleSeatClick = async (seat: Seat | Seat[]) => {
    const seats = Array.isArray(seat) ? seat : [seat];
    const showtimeId = selectedShowtime?.id || searchParams.get("showtime");

    // Check if any of the seats are already selected (e.g., synced from pending booking)
    const anySelected = seats.some((s) =>
      selectedSeats.find((ss) => ss.id === s.id),
    );

    // If selected → allow deselect and release hold
    if (anySelected) {
      seats.forEach((s) => removeSeat(s.id));
      // Release seats on server
      if (showtimeId) {
        try {
          await apiCall(
            API_ENDPOINTS.SHOWTIME_RELEASE_SEATS(parseInt(showtimeId)),
            {
              method: "POST",
              body: JSON.stringify({
                seat_ids: seats.map((s) => parseInt(s.id)),
              }),
            },
          );
        } catch {
          // Ignore release errors
        }
      }
      return;
    }

    // Block sold/maintenance/inactive seats
    if (seats.some((s) => s.status === "sold" || s.status === "maintenance" || s.status === "inactive"))
      return;

    // Block held seats (from other users)
    if (seats.some((s) => s.status === "held")) return;

    // Hold seats on server first
    if (showtimeId) {
      try {
        await apiCall(API_ENDPOINTS.SHOWTIME_HOLD_SEATS(parseInt(showtimeId)), {
          method: "POST",
          body: JSON.stringify({
            seat_ids: seats.map((s) => parseInt(s.id)),
          }),
        });
      } catch {
        toast({
          title: "Ghế đã bị người khác chọn",
          description: "Vui lòng chọn ghế khác",
          variant: "destructive",
        });
        // Refresh seat map
        refreshSeatMap();
        return;
      }
    }

    // Add available seat
    seats.forEach((s) => addSeat({ ...s, status: "selected" }));
    // Start the hold timer when first seat is selected
    startHoldTimer();
  };

  const getSeatClass = (seat: Seat | Seat[]) => {
    const seats = Array.isArray(seat) ? seat : [seat];
    const isMerged = Array.isArray(seat);
    const isSelected = seats.some((s) =>
      selectedSeats.find((ss) => ss.id === s.id),
    );

    if (seats.some((s) => s.status === "inactive"))
      return "opacity-0 pointer-events-none select-none invisible";
    if (isSelected)
      return cn("seat seat-selected", isMerged && "seat-couple-merged");
    if (seats.some((s) => s.status === "sold"))
      return cn("seat seat-sold", isMerged && "seat-couple-merged");
    if (seats.some((s) => s.status === "held"))
      return cn("seat seat-held", isMerged && "seat-couple-merged");
    if (seats.some((s) => s.status === "maintenance"))
      return cn("seat seat-maintenance", isMerged && "seat-couple-merged");
    if (seats.some((s) => s.type === "vip"))
      return cn(
        "seat seat-vip seat-available",
        isMerged && "seat-couple-merged",
      );
    if (seats.some((s) => s.type === "couple"))
      return cn(
        "seat seat-couple seat-available",
        isMerged && "seat-couple-merged",
      );
    return cn("seat seat-available", isMerged && "seat-couple-merged");
  };

  const groupSeats = (row: Seat[]) => {
    const grouped: (Seat | Seat[])[] = [];
    for (let i = 0; i < row.length; i++) {
      const current = row[i];
      const next = row[i + 1];

      if (
        current.type === "couple" &&
        current.status !== "inactive" &&
        next &&
        next.type === "couple" &&
        next.status !== "inactive" &&
        next.number === current.number + 1
      ) {
        grouped.push([current, next]);
        i++; // skip next
      } else {
        grouped.push(current);
      }
    }
    return grouped;
  };

  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const formatSeatCode = (seat: Seat) => `${seat.row}${seat.number}`;

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      toast({
        title: "Vui lòng chọn ghế",
        description: "Bạn cần chọn ít nhất 1 ghế để tiếp tục",
        variant: "destructive",
      });
      return;
    }

    // Check age validation
    if (movie && user?.dob) {
      const ageRating = normalizeAgeRating(movie.age_rating || movie.ageRating);
      const ageCheck = validateAge(user.dob, ageRating);
      if (!ageCheck.isValid) {
        setAgeValidation(ageCheck);
        setAgeWarningOpen(true);
        return;
      }
    }

    // Check curfew validation
    if (movie && selectedShowtime && user?.dob) {
      const movieDuration = movie.duration || movie.duration_minutes || 0;
      const showtimeEnd = calculateShowtimeEnd(
        selectedShowtime.date || "",
        selectedShowtime.time || "",
        movieDuration,
        systemConfig.defaultCleanupDuration,
      );
      const curfewCheck = validateCurfew(user.dob, showtimeEnd, systemConfig);
      if (!curfewCheck.isValid) {
        setCurfewValidation(curfewCheck);
        setCurfewWarningOpen(true);
        return;
      }
    }

    navigate("/booking/concessions");
  };

  if (!movie || !selectedShowtime) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-cinematic-bg text-cinematic-text pt-24">
        <CinematicHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-2 border-cinematic-orange border-t-transparent rounded-full animate-spin" />
            <p className="text-cinematic-muted text-sm">Đang tải sơ đồ phòng chiếu...</p>
          </div>
        </main>
      </div>
    );
  }

  if (seatMap.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-cinematic-bg text-cinematic-text pt-24">
        <CinematicHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center bg-cinematic-surface/80 border border-white/10 p-8 rounded-2xl max-w-md">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-cinematic-orange" />
            <p className="text-white font-medium mb-4">
              Không thể tải sơ đồ ghế cho suất chiếu này
            </p>
            <Button
              onClick={() => navigate("/schedule")}
              className="bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-semibold"
            >
              Chọn suất chiếu khác
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cinematic-bg text-cinematic-text pt-24 pb-16">
      <CinematicHeader />

      <main className="flex-1 container mx-auto px-3 md:px-6 max-w-7xl">
        {/* Movie Info & Timer */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 p-4 bg-cinematic-surface/90 rounded-2xl border border-white/10 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-16 md:w-14 md:h-20 shrink-0 rounded-xl overflow-hidden bg-black border border-white/10 shadow-md">
              <CinematicImage
                src={
                  movie.poster ||
                  (movie.poster_url ? getImageUrl(movie.poster_url) : "")
                }
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <h1 className="font-space font-black text-base md:text-xl text-white">
                  {movie.title}
                </h1>
                <Badge
                  className={`${getAgeRatingColor(normalizeAgeRating(movie.age_rating || movie.ageRating))} text-white text-xs font-bold border-0`}
                >
                  {normalizeAgeRating(movie.age_rating || movie.ageRating)}
                </Badge>
              </div>
              <p className="text-xs md:text-sm text-cinematic-muted">
                Suất: <strong className="text-white font-mono">{selectedShowtime.time}</strong> •{" "}
                {new Date(selectedShowtime.date).toLocaleDateString("vi-VN", {
                  weekday: "short",
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
              <p className="text-[11px] text-cinematic-muted flex items-center gap-1.5 mt-1">
                <Shield className="w-3.5 h-3.5 text-cinematic-orange" />
                {formatAgeRating(
                  normalizeAgeRating(movie.age_rating || movie.ageRating),
                )}
              </p>
            </div>
          </div>

          {holdTimerActive && (
            <div
              className={cn(
                "flex items-center gap-2.5 px-4 py-2 rounded-xl font-mono text-base md:text-lg font-bold border shrink-0",
                timeLeft <= 60
                  ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                  : "bg-cinematic-orange/15 text-cinematic-orange border-cinematic-orange/30 shadow-[0_0_15px_rgba(255,106,26,0.25)]",
              )}
            >
              <Clock className="w-4 h-4 md:w-5 md:h-5 text-cinematic-orange" />
              <span>{formatHoldTime(timeLeft)}</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-[1fr,340px] gap-6">
          {/* Seat Map */}
          <div className="bg-cinematic-surface/80 rounded-2xl border border-white/10 p-4 md:p-8 backdrop-blur-md shadow-xl flex flex-col items-center">
            {/* Curved Theatre Screen */}
            <div className="relative w-full max-w-2xl mb-10 text-center select-none">
              <div className="w-4/5 mx-auto h-2 bg-gradient-to-r from-transparent via-cinematic-orange to-transparent rounded-full shadow-[0_0_24px_rgba(255,106,26,0.7)]" />
              <div className="w-3/5 mx-auto py-2 text-center text-xs tracking-[0.3em] font-mono uppercase text-cinematic-muted bg-gradient-to-b from-white/10 to-transparent rounded-b-xl border-t border-cinematic-orange/30">
                MÀN HÌNH CHIẾU • SCREEN
              </div>
              <div className="absolute inset-x-0 top-3 h-16 bg-gradient-to-b from-cinematic-orange/[0.08] to-transparent pointer-events-none blur-sm" />
            </div>

            {/* Seats Grid */}
            <div className="flex flex-col items-center gap-2 overflow-x-auto max-w-full pb-4 px-2">
              {seatMap.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="flex items-center gap-2 md:gap-3"
                >
                  <span className="w-6 text-center text-xs font-mono font-bold text-cinematic-muted">
                    {row[0]?.row}
                  </span>
                  <div className="flex gap-1 md:gap-1.5">
                    {groupSeats(row).map((seat) => {
                      const isMerged = Array.isArray(seat);
                      const seats = isMerged ? seat : [seat];
                      const firstSeat = seats[0];

                      if (firstSeat.status === "inactive") {
                        return (
                          <div
                            key={isMerged ? `inactive-${seats[0].id}` : `inactive-${firstSeat.id || `${firstSeat.row}-${firstSeat.number}`}`}
                            className="w-7 md:w-8 h-7 md:h-8 pointer-events-none opacity-0 select-none invisible"
                            aria-hidden="true"
                          />
                        );
                      }

                      const isSold = seats.some((s) => s.status === "sold");
                      const isMaintenance = seats.some(
                        (s) => s.status === "maintenance",
                      );
                      const isHeld = seats.some((s) => s.status === "held");
                      const isInSelectedSeats = seats.some((s) =>
                        selectedSeats.find((ss) => ss.id === s.id),
                      );
                      const seatNumbers = isMerged
                        ? `${seats[0].number}-${seats[1].number}`
                        : firstSeat.number;
                      const seatIds = isMerged
                        ? `${seats[0].id},${seats[1].id}`
                        : firstSeat.id;
                      const price = isMerged
                        ? seats[0].price + seats[1].price
                        : firstSeat.price;

                      return (
                        <button
                          key={
                            isMerged ? `merged-${seats[0].id}` : firstSeat.id
                          }
                          onClick={() => handleSeatClick(seat)}
                          className={cn(
                            getSeatClass(seat),
                            !isMerged && "w-7 md:w-8 h-7 md:h-8",
                            "text-[10px] md:text-xs",
                          )}
                          title={
                            isMaintenance
                              ? "Khu vực không ngồi"
                              : `${seatIds} - ${price.toLocaleString("vi-VN")}đ`
                          }
                        >
                          {isSold ? (
                            <X className="w-3 h-3 opacity-60" />
                          ) : isMaintenance ? null : (
                            seatNumbers
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <span className="w-6 text-center text-xs font-mono font-bold text-cinematic-muted">
                    {row[0]?.row}
                  </span>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-8 pt-6 border-t border-white/10 w-full text-xs text-cinematic-muted">
              <div className="flex items-center gap-2">
                <div className="seat seat-available !w-5 !h-5" />
                <span>Thường</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="seat seat-vip seat-available !w-5 !h-5" />
                <span className="text-amber-300">VIP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="seat seat-couple seat-available seat-couple-merged !w-10 !h-5" />
                <span className="text-rose-300">Couple</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="seat seat-selected !w-5 !h-5" />
                <span className="text-cinematic-orange font-semibold">Đang chọn</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="seat seat-held !w-5 !h-5" />
                <span>Đang giữ</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="seat seat-sold !w-5 !h-5">
                  <X className="w-3 h-3" />
                </div>
                <span>Đã bán</span>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-cinematic-surface/90 rounded-2xl border border-white/10 p-6 h-fit sticky top-24 backdrop-blur-xl shadow-2xl">
            <h2 className="font-space font-bold text-lg text-white mb-4">Chi Tiết Đặt Vé</h2>

            {selectedSeats.length === 0 ? (
              <div className="text-center py-10 text-cinematic-muted border border-dashed border-white/10 rounded-xl">
                <AlertCircle className="w-10 h-10 mx-auto mb-2 text-cinematic-muted/50" />
                <p className="text-sm">Vui lòng chọn ít nhất 1 ghế</p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 mb-6 max-h-60 overflow-y-auto pr-1">
                  {selectedSeats.map((seat) => (
                    <div
                      key={seat.id}
                      className="flex justify-between items-center bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs md:text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase",
                            seat.type === "vip"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : seat.type === "couple"
                                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                : "bg-white/10 text-white/80 border border-white/15",
                          )}
                        >
                          {seat.type}
                        </span>
                        <span className="font-mono font-bold text-white text-sm">
                          {formatSeatCode(seat)}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-white">
                        {seat.price.toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4 mb-5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-cinematic-muted">Tạm tính ({selectedSeats.length} ghế)</span>
                    <span className="font-space font-black text-2xl text-cinematic-orange">
                      {totalPrice.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>
              </>
            )}

            <Button
              onClick={handleContinue}
              disabled={selectedSeats.length === 0}
              className="w-full h-12 bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-bold rounded-xl shadow-lg shadow-cinematic-orange/30 transition-all uppercase tracking-wider text-sm disabled:opacity-40"
            >
              Tiếp Tục Chọn Bắp Nước
            </Button>
          </div>
        </div>
      </main>

      {/* Age Warning Dialog */}
      {ageValidation && (
        <AgeWarningDialog
          open={ageWarningOpen}
          onOpenChange={setAgeWarningOpen}
          userAge={ageValidation.userAge}
          requiredAge={ageValidation.requiredAge}
          message={ageValidation.message || ""}
        />
      )}

      {/* Curfew Warning Dialog */}
      {curfewValidation && (
        <CurfewWarningDialog
          open={curfewWarningOpen}
          onOpenChange={setCurfewWarningOpen}
          userAge={curfewValidation.userAge}
          showtimeEnd={curfewValidation.showtimeEnd}
          curfewTime={curfewValidation.curfewTime}
          message={curfewValidation.message || ""}
        />
      )}
    </div>
  );
};

export default SeatSelectionPage;
