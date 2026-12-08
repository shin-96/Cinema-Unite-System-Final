import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Minus,
  ShoppingCart,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Clock,
} from "lucide-react";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import { ConcessionImage } from "@/components/ConcessionImage";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useBooking } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { useHoldTimer, formatHoldTime } from "@/hooks/useHoldTimer";
import { cn } from "@/lib/utils";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { getConcessionImage } from "@/lib/concessionImages";

// Local type for items shown in this page
interface ConcessionDisplayItem {
  id: string;
  name: string;
  nameVi: string;
  price: number;
  quantity: number;
  image: string;
  image_url: string | null;
  category: string | null;
  inventory_quantity?: number;
}

// Shape returned by backend
interface ApiConcession {
  id: number;
  name: string;
  price: number | string;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  inventory_quantity?: number;
}

const ConcessionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { timeLeft, isActive: holdTimerActive } = useHoldTimer();
  const {
    selectedMovie,
    selectedSeats,
    selectedShowtime,
    concessions: selectedConcessions,
    updateConcession,
  } = useBooking();

  const initialSelectedConcessionsRef = useRef(selectedConcessions);

  const [items, setItems] = useState<ConcessionDisplayItem[]>([]);
  const [movie, setMovie] = useState<{
    id: string;
    title: string;
    poster: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});
  const [loadingMovie, setLoadingMovie] = useState(true);

  // Load movie info
  useEffect(() => {
    const fetchMovie = async () => {
      if (!selectedMovie) {
        setLoadingMovie(false);
        return;
      }
      try {
        const response = await apiCall<{
          success: boolean;
          data: {
            movie: {
              id: number;
              title: string;
              poster_url?: string;
              [key: string]: unknown;
            };
          };
        }>(API_ENDPOINTS.MOVIE_DETAIL(parseInt(selectedMovie)));

        if (response.success && response.data?.movie) {
          const m = response.data.movie;
          setMovie({
            id: String(m.id),
            title: m.title,
            poster: m.poster_url
              ? getImageUrl(m.poster_url)
              : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&h=450&fit=crop",
          });
        }
      } catch (err) {
        console.error("Error fetching movie:", err);
      } finally {
        setLoadingMovie(false);
      }
    };

    fetchMovie();
  }, [selectedMovie]);

  // Fetch available concessions (with inventory if cinema known)
  useEffect(() => {
    const fetchConcessions = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get cinema_id from selectedShowtime if available
        const showtimeData = selectedShowtime as unknown as { cinemaId?: string; cinema_id?: number; id?: string } | null;
        const cinemaId = showtimeData?.cinemaId || showtimeData?.cinema_id;
        let url = `${API_ENDPOINTS.CONCESSIONS}/available`;
        if (cinemaId) {
          url += `?cinema_id=${cinemaId}`;
        }

        const response = await apiCall<{
          success: boolean;
          data: ApiConcession[];
        }>(url);

        if (response.success && response.data) {
          const selectedMap = new Map(
            initialSelectedConcessionsRef.current.map((c) => [c.id, c.quantity]),
          );

          const mappedItems: ConcessionDisplayItem[] = response.data.map((c) => ({
            id: String(c.id),
            name: c.name,
            nameVi: c.name,
            price: Number(c.price) || 0,
            quantity: selectedMap.get(String(c.id)) || 0,
            image: getConcessionImage(c),
            image_url: c.image_url,
            category: c.category,
            inventory_quantity: c.inventory_quantity,
          }));
          setItems(mappedItems);
        } else {
          setError("Không thể tải danh sách bắp nước");
        }
      } catch (err: unknown) {
        console.error("Error fetching concessions:", err);
        setError(
          err instanceof Error ? err.message : "Có lỗi xảy ra khi tải dữ liệu",
        );
        toast({
          title: "Lỗi",
          description: "Không thể tải danh sách bắp nước",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConcessions();
  }, [toast, selectedShowtime]);

  const handleQuantityChange = (
    id: string,
    delta: number,
    inventoryQty?: number,
  ) => {
    const currentItem = items.find((item) => item.id === id);
    if (!currentItem) return;

    setInlineErrors((prev) => ({ ...prev, [id]: "" }));

    const newQuantity = Math.max(0, currentItem.quantity + delta);

    // Block if out of stock
    if (delta > 0 && inventoryQty !== undefined && newQuantity > inventoryQty) {
      setInlineErrors((prev) => ({
        ...prev,
        [id]: `Chỉ còn ${inventoryQty} phần`,
      }));
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item,
      ),
    );

    updateConcession(id, newQuantity, {
      name: currentItem.name,
      nameVi: currentItem.nameVi,
      price: currentItem.price,
      image: currentItem.image,
    });
  };

  const ticketTotal = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const concessionTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const grandTotal = ticketTotal + concessionTotal;
  const seatCodes = selectedSeats.map((s) => `${s.row}${s.number}`);
  const hasConcessionSelected = items.some((item) => item.quantity > 0);

  const handleContinue = () => navigate("/booking/payment");
  const handleSkip = () => navigate("/booking/payment");

  // Redirect if no movie/seats selected
  useEffect(() => {
    if (!selectedMovie || selectedSeats.length === 0) {
      navigate("/schedule");
    }
  }, [selectedMovie, selectedSeats, navigate]);

  if (!selectedMovie || selectedSeats.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-cinematic-bg text-cinematic-text pt-24 pb-16">
      <CinematicHeader />

      <main className="flex-1 container mx-auto px-3 md:px-6 max-w-7xl">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/booking/seats")}
            className="shrink-0 rounded-xl border-white/15 bg-white/5 hover:bg-white/10 text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-black font-space tracking-tight text-white">
              Combo &amp; Bắp Nước
            </h1>
            <p className="text-xs md:text-sm text-cinematic-muted">
              Chọn bắp nước thơm ngon để thưởng thức trọn vẹn suất chiếu
            </p>
          </div>
          {holdTimerActive && (
            <div
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm md:text-base font-bold border shrink-0",
                timeLeft <= 60
                  ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                  : "bg-cinematic-orange/15 text-cinematic-orange border-cinematic-orange/30 shadow-[0_0_15px_rgba(255,106,26,0.25)]",
              )}
            >
              <Clock className="w-4 h-4 text-cinematic-orange" />
              <span>{formatHoldTime(timeLeft)}</span>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-900/30 border-red-500/40 text-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {(loading || loadingMovie) && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-2 border-cinematic-orange border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-cinematic-muted">Đang tải danh sách bắp nước...</span>
          </div>
        )}

        {/* Content */}
        {!loading && !loadingMovie && (
          <div className="grid lg:grid-cols-[1fr,360px] gap-6">
            {/* Concessions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.length === 0 ? (
                <div className="col-span-full text-center py-16 bg-cinematic-surface/40 border border-white/10 rounded-2xl text-cinematic-muted">
                  Hiện không có bắp nước nào khả dụng
                </div>
              ) : (
                items.map((item) => {
                  const inv = item.inventory_quantity;
                  const isOutOfStock = inv !== undefined && inv <= 0;
                  const isLowStock = inv !== undefined && inv > 0 && inv < 5;

                  return (
                    <div
                      key={item.id}
                      className={`bg-cinematic-surface/80 rounded-2xl border p-4 flex gap-4 backdrop-blur-md shadow-xl transition-all duration-300 ${
                        isOutOfStock
                          ? "opacity-50 border-red-500/20"
                          : item.quantity > 0
                            ? "border-cinematic-orange/50 shadow-[0_0_15px_rgba(255,106,26,0.15)]"
                            : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-black/40 border border-white/5">
                        <ConcessionImage
                          item={item}
                          className="w-full h-full object-contain bg-[#FFF8EF] group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-white text-base leading-snug">{item.nameVi}</h3>
                          <p className="text-xs text-cinematic-muted line-clamp-1">
                            {item.name}
                          </p>
                          {isOutOfStock ? (
                            <span className="inline-block text-[11px] text-red-400 font-semibold mt-1">
                              ❌ Hết hàng
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-block text-[11px] text-amber-400 font-bold mt-1">
                              ⚠️ Sắp hết (còn {inv})
                            </span>
                          ) : inv !== undefined ? (
                            <span className="inline-block text-[11px] text-emerald-400 font-medium mt-1">
                              ✓ Sẵn hàng ({inv})
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="font-mono font-bold text-cinematic-orange text-base">
                            {item.price.toLocaleString("vi-VN")}đ
                          </span>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-8 h-8 rounded-lg border-white/15 bg-white/5 hover:bg-white/10 text-white disabled:opacity-30"
                              onClick={() => handleQuantityChange(item.id, -1, inv)}
                              disabled={item.quantity === 0}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </Button>
                            <span className="w-6 text-center font-mono font-bold text-white text-sm">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="w-8 h-8 rounded-lg border-white/15 bg-white/5 hover:bg-white/10 text-white disabled:opacity-30"
                              onClick={() => handleQuantityChange(item.id, 1, inv)}
                              disabled={isOutOfStock}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>

                        {inlineErrors[item.id] && (
                          <div className="text-right text-[11px] text-red-400 font-medium mt-1">
                            {inlineErrors[item.id]}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-cinematic-surface/90 rounded-2xl border border-white/10 p-6 h-fit sticky top-24 backdrop-blur-xl shadow-2xl">
              <h2 className="font-space font-bold text-lg text-white mb-4 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-cinematic-orange" />
                Đơn Hàng
              </h2>

              {/* Movie Info */}
              <div className="flex items-center gap-3 pb-4 mb-4 border-b border-white/10">
                <div className="w-12 h-16 shrink-0 rounded-lg overflow-hidden bg-black border border-white/10">
                  <CinematicImage
                    src={
                      movie?.poster ||
                      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&h=450&fit=crop"
                    }
                    alt={movie?.title ?? ""}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-white text-sm line-clamp-1">
                    {movie?.title || "Phim đã chọn"}
                  </p>
                  <p className="text-xs text-cinematic-muted mt-0.5">
                    {selectedSeats.length} ghế: <strong className="text-white font-mono">{seatCodes.join(", ")}</strong>
                  </p>
                </div>
              </div>

              {/* Ticket Total */}
              <div className="flex justify-between text-sm mb-2 text-cinematic-muted">
                <span>Vé ({selectedSeats.length} ghế)</span>
                <span className="font-mono text-white">{ticketTotal.toLocaleString("vi-VN")}đ</span>
              </div>

              {/* Concession Items */}
              {items
                .filter((i) => i.quantity > 0)
                .map((item) => (
                  <div key={item.id} className="flex justify-between text-sm mb-2">
                    <span className="text-cinematic-muted">
                      {item.nameVi} <strong className="text-white">x{item.quantity}</strong>
                    </span>
                    <span className="font-mono text-white">
                      {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                ))}

              {/* Total */}
              <div className="border-t border-white/10 pt-4 mt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-cinematic-muted">Tổng cộng</span>
                  <span className="font-space font-black text-2xl text-cinematic-orange">
                    {grandTotal.toLocaleString("vi-VN")}đ
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleContinue}
                  disabled={!hasConcessionSelected}
                  className="w-full h-12 bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-bold rounded-xl shadow-lg shadow-cinematic-orange/30 transition-all uppercase tracking-wider text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Tiến Hành Thanh Toán
                </Button>
                {!hasConcessionSelected && (
                  <p className="text-[11px] text-center text-cinematic-muted">
                    Vui lòng chọn ít nhất một combo/bắp nước để tiếp tục
                  </p>
                )}
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="w-full text-cinematic-muted hover:text-white hover:bg-white/5 rounded-xl text-xs"
                >
                  Bỏ qua bước này →
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ConcessionsPage;

