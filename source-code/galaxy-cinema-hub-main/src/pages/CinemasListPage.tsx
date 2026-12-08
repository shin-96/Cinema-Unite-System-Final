import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Clock,
  Star,
  Search,
  X,
  Building2,
  Calendar,
  Ticket,
  ChevronRight,
  Layers,
  Map as MapIcon,
  List as ListIcon,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { useToast } from "@/hooks/use-toast";
import CinemaMap from "@/components/cinema/CinemaMap";
import { cn } from "@/lib/utils";
import CustomerPageHeader from "@/components/cinematic/CustomerPageHeader";

interface Cinema {
  id: number;
  name: string;
  address: string;
  city?: string;
  district?: string;
  street?: string;
  lat?: number;
  lng?: number;
  hotline?: string;
  status?: string;
  manager_name?: string;
  manager_email?: string;
  total_halls?: number;
  total_seats?: number;
  halls?: { id: number; name: string; total_seats: number }[];
}

const CinemasListPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCinema, setSelectedCinema] = useState<Cinema | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const normalizeText = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const extractCity = (cinema: Cinema): string => {
    if (cinema.city && cinema.city.trim() !== "") return cinema.city.trim();
    if (!cinema.address) return "";

    const joined = normalizeText(cinema.address);

    if (
      joined.includes("ho chi minh") ||
      joined.includes("tp.hcm") ||
      joined.includes("tphcm") ||
      joined.includes("sai gon")
    ) {
      return "TP. Hồ Chí Minh";
    }

    if (joined.includes("ha noi") || joined.includes("hanoi")) {
      return "Hà Nội";
    }

    if (joined.includes("da nang") || joined.includes("danang")) {
      return "Đà Nẵng";
    }

    const parts = cinema.address.split(",").map((p) => p.trim());
    return parts[parts.length - 1];
  };

  useEffect(() => {
    const fetchCinemas = async () => {
      try {
        setLoading(true);
        const res = await apiCall<{
          success: boolean;
          data: { cinemas: Cinema[] };
        }>(API_ENDPOINTS.CINEMAS);

        if (res.success && res.data?.cinemas) {
          setCinemas(res.data.cinemas);
          if (res.data.cinemas.length > 0) {
            setSelectedCinema(res.data.cinemas[0]);
          }
        }
      } catch (err) {
        toast({
          title: "Lỗi tải rạp",
          description: "Không thể kết nối đến máy chủ",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchCinemas();
  }, [toast]);

  const availableCities = Array.from(
    new Set(cinemas.map(extractCity).filter((city): city is string => !!city))
  ).sort();

  const filteredCinemas = cinemas.filter((c) => {
    if (selectedCity && extractCity(c) !== selectedCity) return false;
    if (searchQuery.trim()) {
      const q = normalizeText(searchQuery);
      const matchName = normalizeText(c.name).includes(q);
      const matchAddr = normalizeText(c.address).includes(q);
      if (!matchName && !matchAddr) return false;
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
            label="Galaxy Cinema Network"
            icon={<Building2 className="w-4 h-4 text-primary" />}
            title="Hệ Thống Cụm Rạp"
            subtitle="Tìm rạp chiếu phim gần bạn nhất với bản đồ tương tác và lịch chiếu tức thì."
            actionSlot={
              /* Mobile View Switcher */
              <div className="flex lg:hidden items-center gap-1 bg-card p-1 rounded-full border border-border shadow-sm">
                <button
                  onClick={() => setMobileView("list")}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-btn-label flex items-center gap-1.5 transition-all",
                    mobileView === "list"
                      ? "bg-primary text-white font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ListIcon className="w-3.5 h-3.5" /> Danh Sách
                </button>
                <button
                  onClick={() => setMobileView("map")}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-btn-label flex items-center gap-1.5 transition-all",
                    mobileView === "map"
                      ? "bg-primary text-white font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MapIcon className="w-3.5 h-3.5" /> Bản Đồ
                </button>
              </div>
            }
          />

          {/* Filter Toolbar: Search & City Pills */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
            {/* Search Box */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm rạp theo tên hoặc địa chỉ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-sm customer-body bg-card border-border rounded-full text-foreground placeholder:text-muted-foreground focus:border-primary shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* City Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCity(null)}
                className={cn(
                  "px-4 py-1.5 rounded-full customer-filter-chip shrink-0 transition-all",
                  selectedCity === null
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground shadow-sm"
                )}
              >
                Tất Cả ({cinemas.length})
              </button>
              {availableCities.map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-filter-chip shrink-0 transition-all",
                    selectedCity === city
                      ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                      : "bg-card border border-border text-muted-foreground hover:text-foreground shadow-sm"
                  )}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Split View Content: Left Cinema Cards, Right Map */}
        <div className="container mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-3">
              <Loader2 className="w-9 h-9 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground font-mono">Đang đồng bộ mạng lưới rạp...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Cinema Cards List */}
              <div
                className={cn(
                  "lg:col-span-5 space-y-3.5 max-h-[780px] overflow-y-auto pr-1 scrollbar-thin",
                  mobileView === "map" && "hidden lg:block"
                )}
              >
                {filteredCinemas.length === 0 ? (
                  <div className="text-center py-16 bg-card/70 rounded-2xl border border-border p-6 shadow-sm">
                    <Building2 className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-foreground">Không tìm thấy rạp phù hợp</p>
                    <p className="text-xs text-muted-foreground mt-1">Vui lòng thử tìm kiếm với từ khóa khác.</p>
                  </div>
                ) : (
                  filteredCinemas.map((cinema) => {
                    const isSelected = selectedCinema?.id === cinema.id;
                    return (
                      <div
                        key={cinema.id}
                        onClick={() => setSelectedCinema(cinema)}
                        className={cn(
                          "group p-5 rounded-2xl transition-all cursor-pointer border flex flex-col gap-3 shadow-sm",
                          isSelected
                            ? "bg-surface-soft border-primary ring-1 ring-primary shadow-md"
                            : "bg-card hover:bg-surface-soft border-border hover:border-primary/40"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold uppercase">
                                Mở Cửa 08:00 - 23:30
                              </span>
                            </div>
                            <h3 className="customer-card-title text-foreground group-hover:text-primary transition-colors">
                              {cinema.name}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            <span>4.8</span>
                          </div>
                        </div>

                        <p className="customer-metadata text-muted-foreground flex items-start gap-2 leading-relaxed">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                          <span>{cinema.address}</span>
                        </p>

                        <div className="flex items-center gap-4 customer-metadata text-muted-foreground pt-1">
                          {cinema.hotline && (
                            <span className="flex items-center gap-1 text-foreground">
                              <Phone className="w-3 h-3 text-gold" />
                              {cinema.hotline}
                            </span>
                          )}
                          {cinema.total_halls && (
                            <span className="flex items-center gap-1">
                              <Layers className="w-3 h-3 text-primary" />
                              {cinema.total_halls} phòng chiếu
                            </span>
                          )}
                        </div>

                        {/* Action Shortcuts */}
                        <div className="pt-2 flex items-center gap-2 border-t border-border/40">
                          <Link
                            to={`/schedule?cinema_id=${cinema.id}`}
                            className="flex-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              size="sm"
                              className="w-full h-8 customer-btn-label rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                            >
                              <Calendar className="w-3.5 h-3.5 mr-1.5" /> Xem Lịch Chiếu
                            </Button>
                          </Link>

                          <Link
                            to={`/cinema/${cinema.id}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 customer-btn-label rounded-xl bg-card border-border hover:bg-surface-soft text-foreground shadow-sm"
                            >
                              Chi Tiết Rạp
                            </Button>
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right Column: Sticky Interactive Map */}
              <div
                className={cn(
                  "lg:col-span-7 h-[550px] lg:h-[780px] sticky top-28",
                  mobileView === "list" && "hidden lg:block"
                )}
              >
                <CinemaMap
                  cinemas={filteredCinemas}
                  selectedCinema={selectedCinema}
                  onSelectCinema={(c) => setSelectedCinema(c as Cinema)}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default CinemasListPage;
