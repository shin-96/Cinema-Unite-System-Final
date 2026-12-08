import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Popcorn, Search, Loader2, MapPin, Filter, Sparkles, Check, Coffee, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { ConcessionImage } from "@/components/ConcessionImage";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import CustomerPageHeader from "@/components/cinematic/CustomerPageHeader";

interface ConcessionItem {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  inventory_quantity?: number;
}

interface Cinema {
  id: number;
  name: string;
  address: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  combo: "Combo Ưu Đãi",
  popcorn: "Bắp Rang Bơ",
  drink: "Nước Uống",
  snack: "Đồ Ăn Vặt",
  other: "Món Khác",
};

const ConcessionMenuPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const cinemaIdParam = searchParams.get("cinema_id");

  const [concessions, setConcessions] = useState<ConcessionItem[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCinemaId, setSelectedCinemaId] = useState<number | null>(
    cinemaIdParam ? parseInt(cinemaIdParam) : null
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchCinemas();
  }, []);

  useEffect(() => {
    fetchConcessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCinemaId]);

  const fetchCinemas = async () => {
    try {
      const response = await apiCall<{
        success: boolean;
        data: { cinemas: Cinema[] };
      }>(API_ENDPOINTS.CINEMAS);
      setCinemas(response.data?.cinemas || []);
    } catch {
      // silent
    }
  };

  const fetchConcessions = async () => {
    try {
      setLoading(true);
      const url = selectedCinemaId
        ? API_ENDPOINTS.CONCESSIONS_AVAILABLE_BY_CINEMA(selectedCinemaId)
        : `${API_ENDPOINTS.CONCESSIONS}/available`;
      const response = await apiCall<{
        success: boolean;
        data: ConcessionItem[];
      }>(url);
      setConcessions(response.data || []);
    } catch {
      toast({
        title: "Lỗi tải menu",
        description: "Không thể tải danh sách bắp nước.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const categories = Array.from(
    new Set(concessions.map((item) => item.category).filter(Boolean))
  );

  const filteredConcessions = concessions.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        {/* Title Header using normalized CustomerPageHeader */}
        <div className="container mx-auto px-4 md:px-8 mb-8">
          <CustomerPageHeader
            label="Galaxy Concession Bar"
            icon={<Popcorn className="w-4 h-4 text-primary" />}
            title="Menu Bắp Nước Cao Cấp"
            subtitle="Thưởng thức bắp rang bơ nóng giòn, thức uống mát lạnh và các combo điện ảnh độc quyền."
            actionSlot={
              <div className="w-full sm:w-72">
                <select
                  value={selectedCinemaId || ""}
                  onChange={(e) => {
                    const val = e.target.value ? parseInt(e.target.value) : null;
                    setSelectedCinemaId(val);
                  }}
                  className="w-full h-11 px-4 text-sm customer-body bg-card border border-border rounded-2xl text-foreground focus:outline-none focus:border-primary shadow-sm"
                >
                  <option value="">Áp dụng toàn bộ hệ thống rạp</option>
                  {cinemas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            }
          />

          {/* Search & Category Pills */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-4">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm món theo tên..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-11 pl-10 pr-4 text-sm customer-body bg-card border-border rounded-full text-foreground placeholder:text-muted-foreground focus:border-primary shadow-sm"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCategory(null)}
                className={cn(
                  "px-4 py-1.5 rounded-full customer-filter-chip transition-all shrink-0",
                  selectedCategory === null
                    ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground shadow-sm"
                )}
              >
                Tất Cả ({concessions.length})
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-filter-chip transition-all shrink-0",
                    selectedCategory === category
                      ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                      : "bg-card border border-border text-muted-foreground hover:text-foreground shadow-sm"
                  )}
                >
                  {CATEGORY_LABELS[category || ""] || category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Concessions Grid (Emphasizing Product Photography) */}
        <div className="container mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-3">
              <Loader2 className="w-9 h-9 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground font-mono">Đang đồng bộ thực đơn bắp nước...</span>
            </div>
          ) : filteredConcessions.length === 0 ? (
            <div className="text-center py-20 bg-card/70 rounded-3xl border border-border p-8 max-w-md mx-auto shadow-sm">
              <Popcorn className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-sora text-base font-bold text-foreground mb-1">
                Không tìm thấy món
              </h3>
              <p className="text-xs text-muted-foreground">
                Không có sản phẩm nào phù hợp với tìm kiếm của bạn.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {filteredConcessions.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all flex flex-col shadow-sm hover:shadow-md"
                >
                  {/* Product Photography */}
                  <div className="aspect-[4/3] relative overflow-hidden bg-surface-soft">
                    <ConcessionImage
                      item={item}
                      className="w-full h-full object-contain bg-[#FFF8EF] transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Category badge */}
                    {item.category && (
                      <div className="absolute top-2.5 left-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-card/90 text-primary border border-border backdrop-blur-md font-semibold">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info & Price */}
                  <div className="p-4 flex flex-col justify-between flex-1 gap-2 bg-card">
                    <div>
                      <h3 className="font-sora text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {item.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border/40">
                      <span className="font-mono text-base font-bold text-primary">
                        {formatPrice(item.price)}
                      </span>
                      {item.is_available ? (
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" /> Sẵn Sàng
                        </span>
                      ) : (
                        <span className="text-[10px] text-rose-500 font-mono font-bold">
                          Tạm Hết
                        </span>
                      )}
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

export default ConcessionMenuPage;
