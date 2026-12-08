import React, { useState } from "react";
import { Gift, Tag, Calendar, CheckCircle, Copy, Clock, Check, Sparkles, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";
import { useAuth } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import CustomerPageHeader from "@/components/cinematic/CustomerPageHeader";

interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: string;
  type: "percentage" | "fixed" | "gift";
  minOrder?: number;
  validFrom: string;
  validTo: string;
  image: string;
  terms: string[];
  isActive: boolean;
}

interface UserVoucherApiItem {
  promotion_id: number;
  status: "ACTIVE" | "USED" | "EXPIRED";
}

interface PromotionApiItem {
  id: number;
  code: string;
  title?: string;
  description?: string;
  discount_type: "PERCENT" | "FIXED";
  discount_amount: number;
  min_order_value?: number;
  start_date?: string;
  end_date?: string;
  image?: string;
  terms?: string[];
}

interface PromotionsApiResponse {
  success?: boolean;
  data?: {
    promotions?: PromotionApiItem[];
  };
  promotions?: PromotionApiItem[];
}

interface UserVouchersApiResponse {
  success?: boolean;
  data?: {
    vouchers?: UserVoucherApiItem[];
  };
}

type PromotionWithRawEnd = Promotion & { _rawEnd: Date | null };

const PromotionsPage: React.FC = () => {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [filter, setFilter] = useState<"all" | "active" | "upcoming">("all");
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [usedOutPromotionIds, setUsedOutPromotionIds] = useState<Set<string>>(
    new Set()
  );

  React.useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const requests: Promise<unknown>[] = [
          apiCall(API_ENDPOINTS.PROMOTIONS),
        ];
        if (isAuthenticated && user?.id) {
          requests.push(
            apiCall(
              `${API_ENDPOINTS.USER_VOUCHERS(parseInt(user.id))}?status=all`
            )
          );
        }

        const [promoRes, voucherRes] = await Promise.all(requests);
        const res = promoRes as PromotionsApiResponse;
        const promos = res?.data?.promotions || res?.promotions || [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const mapped: Promotion[] = promos.map((p): PromotionWithRawEnd => {
          const discount =
            p.discount_type === "PERCENT"
              ? `${Number(p.discount_amount)}%`
              : `${Number(p.discount_amount).toLocaleString("vi-VN")}đ`;
          const start = p.start_date ? new Date(p.start_date) : new Date();
          const end = p.end_date ? new Date(p.end_date) : null;
          const isActive =
            start <= today && (end === null || end >= today);

          return {
            id: String(p.id),
            code: p.code,
            title: p.title || `Khuyến mãi ${p.code}`,
            description: p.description || "Ưu đãi hấp dẫn tại rạp",
            discount,
            type: p.discount_type === "PERCENT" ? "percentage" : "fixed",
            minOrder: p.min_order_value ? Number(p.min_order_value) : undefined,
            validFrom: p.start_date || today.toISOString(),
            validTo: p.end_date || "",
            image:
              p.image ||
              "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&fit=crop",
            terms: p.terms && p.terms.length > 0 ? p.terms : [
              "Áp dụng cho tất cả các suất chiếu tại Galaxy Cinema.",
              "Không áp dụng đồng thời với các chương trình khuyến mãi khác.",
              "Mỗi giao dịch chỉ áp dụng tối đa 1 mã giảm giá.",
            ],
            isActive,
            _rawEnd: end,
          };
        });

        setPromotions(mapped);

        if (voucherRes) {
          const vRes = voucherRes as UserVouchersApiResponse;
          const userVouchers = vRes?.data?.vouchers || [];
          const usedSet = new Set<string>();
          userVouchers.forEach((v) => {
            if (v.status === "USED") {
              usedSet.add(String(v.promotion_id));
            }
          });
          setUsedOutPromotionIds(usedSet);
        }
      } catch (err) {
        console.error("Failed to load promotions:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isAuthenticated, user?.id]);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast({
      title: "Đã sao chép mã voucher",
      description: `Mã "${code}" đã được lưu vào bộ nhớ tạm.`,
    });
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2000);
  };

  const isPromoUsedOut = (promoId: string) => usedOutPromotionIds.has(promoId);

  const filteredPromotions = promotions.filter((promo) => {
    if (filter === "active") return promo.isActive;
    if (filter === "upcoming") return !promo.isActive;
    return true;
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "Không thời hạn";
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <CinematicHeader />

      <main className="flex-1 pt-24 pb-16">
        {/* Title Header using normalized CustomerPageHeader */}
        <div className="container mx-auto px-4 md:px-8 mb-8">
          <CustomerPageHeader
            label="Galaxy Exclusive Deals"
            icon={<Ticket className="w-4 h-4 text-primary" />}
            title="Ưu Đãi & Vouchers"
            subtitle="Sao chép mã giảm giá và áp dụng ngay tại bước thanh toán vé hoặc bắp nước."
            actionSlot={
              <div className="flex items-center gap-1.5 bg-card p-1.5 rounded-full border border-border shadow-sm">
                <button
                  onClick={() => setFilter("all")}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-filter-chip transition-all",
                    filter === "all"
                      ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                  )}
                >
                  Tất Cả ({promotions.length})
                </button>
                <button
                  onClick={() => setFilter("active")}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-filter-chip transition-all",
                    filter === "active"
                      ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                  )}
                >
                  Đang Diễn Ra
                </button>
                <button
                  onClick={() => setFilter("upcoming")}
                  className={cn(
                    "px-4 py-1.5 rounded-full customer-filter-chip transition-all",
                    filter === "upcoming"
                      ? "bg-primary text-white font-semibold shadow-md shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                  )}
                >
                  Sắp Diễn Ra
                </button>
              </div>
            }
          />
        </div>

        {/* Promotions Grid (Perforated Ticket Aesthetics) */}
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {filteredPromotions.map((promo) => {
              const isCopied = copiedCode === promo.code;
              const isUsed = isPromoUsedOut(promo.id);

              return (
                <div
                  key={promo.id}
                  className="relative rounded-3xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all shadow-md flex flex-col sm:flex-row group"
                >
                  {/* Left Ticket Stub (Perforated notch & image) */}
                  <div className="sm:w-48 aspect-video sm:aspect-auto relative shrink-0 overflow-hidden bg-surface-soft">
                    <CinematicImage
                      src={promo.image}
                      alt={promo.title}
                      title={promo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Discount badge */}
                    <div className="absolute top-3 left-3">
                      <div className="px-3 py-1 rounded-xl bg-primary text-white font-sora font-extrabold text-sm shadow-md shadow-primary/30">
                        {promo.discount}
                      </div>
                    </div>
                  </div>

                  {/* Right Voucher Details */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] text-gold font-mono tracking-wider uppercase font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> VOUCHER ĐIỆN ẢNH
                        </span>
                        {isUsed ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-muted text-muted-foreground font-mono">
                            Đã Dùng Hết
                          </span>
                        ) : promo.isActive ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                            Khả Dụng
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 font-mono">
                            Sắp Diễn Ra
                          </span>
                        )}
                      </div>

                      <h3 className="font-sora text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {promo.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                        {promo.description}
                      </p>
                    </div>

                    {/* Voucher Code Box with Morphing Copy Button */}
                    <div className="flex items-center gap-2 p-1.5 pl-3 rounded-2xl bg-surface-soft border border-border">
                      <Tag className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="font-mono font-bold text-xs tracking-wider text-foreground flex-1 select-all">
                        {promo.code}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => copyCode(promo.code)}
                        className={cn(
                          "h-8 px-3 rounded-xl text-xs font-sora font-semibold transition-all flex items-center gap-1.5",
                          isCopied
                            ? "bg-emerald-500 hover:bg-emerald-500 text-white shadow-sm"
                            : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                        )}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Sao chép</span>
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Validity & Terms */}
                    <div className="pt-1 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/40 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gold" />
                        Hạn: {formatDate(promo.validTo)}
                      </span>
                      <span>Min: {promo.minOrder ? `${promo.minOrder.toLocaleString("vi-VN")}đ` : "0đ"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default PromotionsPage;
