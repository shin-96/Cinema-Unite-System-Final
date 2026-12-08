import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Clock,
  Popcorn,
  Loader2,
  ArrowLeft,
  Building2,
  Layers,
  Calendar,
  Star,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { API_ENDPOINTS, apiCall, getImageUrl } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import CinemaMap from "@/components/cinema/CinemaMap";
import { cn } from "@/lib/utils";

interface Cinema {
  id: number;
  name: string;
  address: string;
  city?: string;
  lat?: number;
  lng?: number;
  hotline?: string;
  status?: string;
  manager_name?: string;
  total_halls?: number;
  total_seats?: number;
  halls?: { id: number; name: string; total_seats: number }[];
}

interface ConcessionItem {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  inventory_quantity?: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  combo: "Combo Ưu Đãi",
  popcorn: "Bắp Rang Bơ",
  drink: "Nước Uống",
  snack: "Đồ Ăn Vặt",
  other: "Món Khác",
};

const DEFAULT_CONCESSION_IMAGE =
  "https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=600&fit=crop";

const CinemaDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [cinema, setCinema] = useState<Cinema | null>(null);
  const [concessions, setConcessions] = useState<ConcessionItem[]>([]);
  const [loadingCinema, setLoadingCinema] = useState(true);
  const [loadingConcessions, setLoadingConcessions] = useState(true);

  useEffect(() => {
    if (id) {
      fetchCinema(parseInt(id));
      fetchConcessions(parseInt(id));
    }
  }, [id]);

  const fetchCinema = async (cinemaId: number) => {
    try {
      setLoadingCinema(true);
      const response = await apiCall<{
        success: boolean;
        data: Cinema;
      }>(`${API_ENDPOINTS.CINEMAS}/${cinemaId}`);
      setCinema(response.data || null);
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể tải thông tin rạp",
        variant: "destructive",
      });
    } finally {
      setLoadingCinema(false);
    }
  };

  const fetchConcessions = async (cinemaId: number) => {
    try {
      setLoadingConcessions(true);
      const response = await apiCall<{
        success: boolean;
        data: ConcessionItem[];
      }>(API_ENDPOINTS.CONCESSIONS_AVAILABLE_BY_CINEMA(cinemaId));
      setConcessions(response.data || []);
    } catch {
      // silent
    } finally {
      setLoadingConcessions(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  if (loadingCinema) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <CinematicHeader />
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-9 h-9 animate-spin text-primary" />
          <span className="text-xs text-muted-foreground font-mono">Đang tải thông tin cụm rạp...</span>
        </div>
        <CinematicFooter />
      </div>
    );
  }

  if (!cinema) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <CinematicHeader />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
          <Building2 className="w-12 h-12 text-muted-foreground/40" />
          <h2 className="font-sora text-xl font-bold">Không tìm thấy rạp chiếu phim</h2>
          <Button onClick={() => navigate("/cinemas")} className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground">
            Quay Lại Danh Sách Rạp
          </Button>
        </div>
        <CinematicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 md:px-8">
          {/* Back button */}
          <button
            onClick={() => navigate("/cinemas")}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách rạp
          </button>

          {/* Hero Cinema Info Card */}
          <div className="rounded-3xl bg-card border border-border p-6 sm:p-10 shadow-md mb-8">
            <div className="flex flex-col lg:flex-row justify-between gap-6 items-start">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                    Đang hoạt động (08:00 - 23:30)
                  </span>
                </div>

                <h1 className="font-sora text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                  {cinema.name}
                </h1>

                <p className="text-sm text-muted-foreground flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span>{cinema.address}</span>
                </p>

                <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-mono pt-2">
                  {cinema.hotline && (
                    <span className="flex items-center gap-2 text-foreground">
                      <Phone className="w-4 h-4 text-gold" />
                      Hotline: {cinema.hotline}
                    </span>
                  )}
                  {cinema.total_halls && (
                    <span className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      {cinema.total_halls} Phòng chiếu hiện đại
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    4.8 / 5.0
                  </span>
                </div>
              </div>

              {/* Action Shortcut */}
              <div className="shrink-0 w-full lg:w-auto">
                <Link to={`/schedule?cinema_id=${cinema.id}`}>
                  <Button className="w-full lg:w-auto h-12 px-8 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-sora font-semibold text-sm shadow-md shadow-primary/25">
                    <Calendar className="w-4 h-4 mr-2" /> Xem Lịch Chiếu Tại Rạp
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Map Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            <div className="lg:col-span-8 h-[400px] lg:h-[450px]">
              <CinemaMap
                cinemas={[cinema]}
                selectedCinema={cinema}
                className="w-full h-full"
              />
            </div>

            {/* Hall List & Information */}
            <div className="lg:col-span-4 rounded-3xl bg-card border border-border p-6 flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-sora text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  Danh Sách Phòng Chiếu
                </h3>

                {cinema.halls && cinema.halls.length > 0 ? (
                  <div className="space-y-3">
                    {cinema.halls.map((hall) => (
                      <div
                        key={hall.id}
                        className="p-3.5 rounded-2xl bg-surface-soft border border-border flex items-center justify-between"
                      >
                        <span className="font-sora font-semibold text-xs text-foreground">
                          {hall.name}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">
                          {hall.total_seats} ghế
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground py-6 text-center">
                    Hệ thống phòng chiếu chuẩn Laser & Dolby 7.1
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-border text-xs text-muted-foreground">
                <p>📍 Gửi xe miễn phí tại tầng hầm TTTM.</p>
              </div>
            </div>
          </div>

          {/* Available Concessions at this Cinema */}
          {concessions.length > 0 && (
            <section className="pt-4">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-border">
                <h2 className="font-sora text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2.5">
                  <Popcorn className="w-5 h-5 text-primary" />
                  Bắp Nước Sẵn Có Tại Rạp Này
                </h2>
                <Link to={`/concessions?cinema_id=${cinema.id}`}>
                  <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary/80">
                    Xem Menu Đầy Đủ
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {concessions.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl overflow-hidden bg-card border border-border flex flex-col p-3 gap-2 shadow-sm"
                  >
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-surface-soft">
                      <img
                        src={getImageUrl(item.image_url) || DEFAULT_CONCESSION_IMAGE}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-sora text-xs font-bold text-foreground truncate">{item.name}</h4>
                    <span className="font-mono text-xs font-bold text-primary">{formatPrice(item.price)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default CinemaDetailPage;
