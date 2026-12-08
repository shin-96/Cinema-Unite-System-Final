import React, { useState, useEffect } from "react";
import { useLocation, Link, useSearchParams, useNavigate } from "react-router-dom";
import { Check, Calendar, MapPin, Clock, Download, Home, Loader2, Ticket, Sparkles, Film, ArrowRight } from "lucide-react";
import html2canvas from "html2canvas";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, API_BASE_URL } from "@/lib/api-config";
import CinematicHeader from "@/components/cinematic/CinematicHeader";
import CinematicFooter from "@/components/cinematic/CinematicFooter";
import { CinematicImage } from "@/components/cinematic/FallbackPoster";

const BookingSuccessPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const urlStatus = searchParams.get("status");
  const hasUrlParams = !location.state && (searchParams.has("booking_id") || searchParams.has("status") || searchParams.has("transaction_code"));
  const isFailedCallback = hasUrlParams && urlStatus !== null && urlStatus !== "Success";
  // Khi VNPay/Visa redirect về với status=Success và không có state (popup flow),
  // đóng popup để main PaymentPage tự detect qua polling/Pusher
  const gateway = searchParams.get("gateway");
  const isGatewaySuccessCallback = hasUrlParams && urlStatus === "Success" && (gateway === "VNPay" || gateway === "Visa");

  useEffect(() => {
    if (isFailedCallback) {
      navigate("/booking/failed", { replace: true });
      return;
    }
    if (isGatewaySuccessCallback) {
      // Nếu đang chạy trong popup window (window.opener = main PaymentPage),
      // đóng popup để main window tự detect qua polling/Pusher
      if (window.opener && !window.opener.closed) {
        window.close();
        return;
      }
      // Nếu là main window (không có popup) — redirect sang trang vé
      toast({
        title: "Thanh toán thành công!",
        description: "Vé đã được xác nhận. Bạn có thể xem vé trong mục Vé của tôi.",
      });
      navigate("/profile/my-tickets", { replace: true });
    }
  }, [isFailedCallback, isGatewaySuccessCallback, navigate, toast]);

  const [bookingData, setBookingData] = useState<any>(location.state || null);
  const [isLoading, setIsLoading] = useState(!location.state && searchParams.has("booking_id") && !isFailedCallback && !isGatewaySuccessCallback);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (location.state) return;
      
      const bookingId = searchParams.get("booking_id");
      if (!bookingId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const token = localStorage.getItem("token") || localStorage.getItem("YOUR_AUTH_TOKEN_HERE");
        const headers: HeadersInit = {
          "Content-Type": "application/json",
        };
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.BOOKINGS.DETAIL(bookingId)}`, {
          method: "GET",
          headers,
        });

        if (response.ok) {
          const res = await response.json();
          if (res.success && res.data) {
            const b = res.data;
            setBookingData({
              bookingCode: b.booking_code,
              ticketCode: null,
              movie: {
                title: b.movie_title,
                poster: b.movie_poster || "",
                backdrop: b.movie_poster || "",
              },
              seats: b.seats || [],
              total: b.total_price,
              discount: 0,
              promoCode: null,
              showtime: {
                date: b.showtime_date,
                time: b.showtime_start_time,
                cinema: b.cinema_name,
                hall: b.hall_name
              }
            });
          }
        }
      } catch (err) {
         // Let the UI handle missing bookingData seamlessly
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingDetails();
  }, [location.state, searchParams]);

  const {
    bookingCode,
    ticketCode,
    movie,
    seats,
    total,
    discount,
    promoCode,
    showtime,
  } = bookingData || {};
  const [isSavingImage, setIsSavingImage] = useState(false);

  const activeTicketCode = bookingCode || ticketCode || null;

  const qrImageUrl = activeTicketCode
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(activeTicketCode)}`
    : null;

  const seatText = Array.isArray(seats)
    ? seats
        .map((seat: any) =>
          seat?.row && seat?.number
            ? `${seat.row}${seat.number}`
            : seat?.id || "",
        )
        .filter(Boolean)
        .join(", ")
    : "";

  // Hiển thị đúng loại ghế trên vé (VIP / Thường / Couple) thay vì hardcode.
  const seatTypeLabel = (() => {
    if (!Array.isArray(seats) || seats.length === 0) return null;
    const types = new Set(
      seats.map((seat: any) =>
        String(seat?.type || seat?.seat_type || "standard").toLowerCase(),
      ),
    );
    const normalized = new Set(
      [...types].map((t) => (t === "sweetbox" ? "couple" : t)),
    );
    if (normalized.size !== 1) return "NHIỀU LOẠI";
    const t = [...normalized][0];
    if (t === "vip") return "VIP";
    if (t === "couple") return "COUPLE";
    return "TIÊU CHUẨN";
  })();

  const showtimeDate = showtime?.date || showtime?.start_time || null;
  const showtimeHall =
    showtime?.hall ||
    showtime?.hall_name ||
    showtime?.room ||
    showtime?.room_name ||
    "";
  const showtimeCinema =
    showtime?.cinema || showtime?.cinema_name || showtime?.cinemaName || "";
  const showtimeTimeText =
    showtime?.time && showtimeHall
      ? `${showtime.time} - ${showtimeHall}`
      : showtime?.time || "";
  const cinemaText = showtimeCinema || "Đang cập nhật";

  const waitForImages = async (container: HTMLElement) => {
    const images = Array.from(container.querySelectorAll("img"));
    if (images.length === 0) return;

    await Promise.all(
      images.map((img) => {
        if (img.complete) {
          return Promise.resolve();
        }

        return new Promise<void>((resolve) => {
          const cleanup = () => {
            img.removeEventListener("load", cleanup);
            img.removeEventListener("error", cleanup);
            resolve();
          };
          img.addEventListener("load", cleanup);
          img.addEventListener("error", cleanup);
          setTimeout(cleanup, 2500);
        });
      }),
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const buildExportTicketNode = (): HTMLDivElement => {
    const root = document.createElement("div");
    root.style.width = "780px";
    root.style.padding = "32px";
    root.style.borderRadius = "28px";
    root.style.background = "linear-gradient(135deg, #05070B 0%, #0D1726 50%, #081426 100%)";
    root.style.border = "1px solid rgba(255, 106, 26, 0.3)";
    root.style.boxShadow = "0 25px 60px -15px rgba(0, 0, 0, 0.9)";
    root.style.color = "#ffffff";
    root.style.fontFamily = "Space Grotesk, Inter, Segoe UI, sans-serif";
    root.style.boxSizing = "border-box";

    const posterUrl = movie?.backdrop || movie?.poster || "";
    const poster = posterUrl
      ? `<img src="${posterUrl}" crossorigin="anonymous" style="width:100%;height:230px;object-fit:cover;border-radius:18px;opacity:.88;border:1px solid rgba(255,255,255,0.1);" />`
      : "";
    const qr = qrImageUrl
      ? `<div style="background:#ffffff;padding:12px;border-radius:18px;box-shadow:0 10px 25px rgba(0,0,0,0.5);"><img src="${qrImageUrl}" crossorigin="anonymous" style="width:180px;height:180px;display:block;" /></div>`
      : "";

    const discountHtml =
      Number(discount) > 0
        ? `<div style="margin-top:12px;font-size:18px;line-height:1.4;color:#34d399;">Ưu đãi tiết kiệm ${Number(discount).toLocaleString("vi-VN")}đ${promoCode ? ` (${promoCode})` : ""}</div>`
        : "";

    root.innerHTML = `
      <div style="display:flex;gap:28px;align-items:flex-start;">
        <div style="flex:1;min-width:0;">
          ${poster}
          <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;">
            <div>
              <div style="font-size:32px;font-weight:800;line-height:1.2;color:#ffffff;">${movie?.title || "Vé xem phim"}</div>
              <div style="margin-top:8px;font-size:18px;color:#8C98AA;">Mã đặt vé: <span style="font-family:monospace;color:#FF6A1A;font-weight:700;letter-spacing:1px;">${activeTicketCode || "N/A"}</span></div>
            </div>
            <div style="padding:8px 16px;border-radius:999px;background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#34d399;font-weight:800;font-size:14px;letter-spacing:1px;">VÉ HỢP LỆ</div>
          </div>

          <div style="margin-top:20px;padding-top:18px;border-top:1px dashed rgba(255,255,255,0.15);display:grid;grid-template-columns:1fr 1fr;gap:12px 20px;font-size:18px;line-height:1.4;">
            <div><span style="color:#8C98AA;">Rạp chiếu:</span> <b style="color:#fff;">${cinemaText}</b></div>
            <div><span style="color:#8C98AA;">Phòng chiếu:</span> <b style="color:#fff;">${showtimeHall || "Đang cập nhật"}</b></div>
            <div><span style="color:#8C98AA;">Ngày chiếu:</span> <b style="color:#fff;">${showtimeDate ? formatDate(showtimeDate) : formatDate(new Date().toISOString())}</b></div>
            <div><span style="color:#8C98AA;">Suất chiếu:</span> <b style="color:#FFB45B;">${showtime?.time || "Đang cập nhật"}</b></div>
            <div style="grid-column:1 / -1;"><span style="color:#8C98AA;">Ghế ngồi:</span> <b style="color:#FF6A1A;">${seatText || "Đang cập nhật"}</b></div>
          </div>

          ${discountHtml}

          <div style="margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.1);font-size:24px;font-weight:800;color:#FF6A1A;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:18px;color:#8C98AA;font-weight:500;">Tổng thanh toán</span>
            <span>${Number(total || 0).toLocaleString("vi-VN")}đ</span>
          </div>
        </div>
        <div style="width:204px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
          ${qr}
          <div style="margin-top:12px;font-size:12px;color:#8C98AA;text-align:center;letter-spacing:0.5px;">Quét mã tại quầy soát vé</div>
        </div>
      </div>
    `;

    return root;
  };

  const handleSaveTicketImage = async () => {
    if (!activeTicketCode || isSavingImage) {
      return;
    }

    const container = document.createElement("div");
    container.style.position = "fixed";
    container.style.left = "-10000px";
    container.style.top = "0";
    container.style.zIndex = "-1";

    const ticketNode = buildExportTicketNode();
    container.appendChild(ticketNode);
    document.body.appendChild(container);

    try {
      setIsSavingImage(true);

      await waitForImages(container);

      const exportScale = Math.min(
        4,
        Math.max(2.5, (window.devicePixelRatio || 1) * 2),
      );

      const canvas = await html2canvas(ticketNode, {
        scale: exportScale,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });

      const imageData = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = imageData;
      link.download = `galaxy-cinema-${activeTicketCode}.png`;
      link.click();

      toast({
        title: "Đã lưu ảnh vé",
        description: "Ảnh vé đã được tải xuống thiết bị của bạn thành công.",
      });
    } catch (error) {
      console.error("Failed to save ticket image:", error);
      toast({
        title: "Không thể lưu ảnh vé",
        description: "Vui lòng thử lại sau ít phút.",
        variant: "destructive",
      });
    } finally {
      setIsSavingImage(false);
      container.remove();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#05070B] flex flex-col justify-between">
        <CinematicHeader />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="h-10 w-10 animate-spin text-cinematic-orange mx-auto mb-4" />
            <p className="text-white/80 font-medium">Đang tải thông tin vé điện tử...</p>
          </div>
        </div>
        <CinematicFooter />
      </div>
    );
  }

  if (!activeTicketCode) {
    if (searchParams.get("status") === "Success") {
      return (
        <div className="min-h-screen bg-[#05070B] flex flex-col justify-between">
          <CinematicHeader />
          <div className="flex-1 flex items-center justify-center p-4 py-16">
            <div className="w-full max-w-md cinematic-glass border border-emerald-500/30 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl" />
              <div className="w-20 h-20 mx-auto bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                <Check className="w-10 h-10 text-emerald-400" />
              </div>
              <h1 className="text-2xl font-bold font-display text-white mb-3">
                Giao Dịch Thành Công!
              </h1>
              <p className="text-slate-300 text-base leading-relaxed mb-3">
                Chân thành cảm ơn quý khách đã đồng hành cùng Galaxy Cinema.
              </p>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Chúc quý khách có một trải nghiệm điện ảnh thăng hoa trọn vẹn.
              </p>
              <Link to="/profile/my-tickets">
                <Button className="w-full bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-semibold py-3 rounded-xl">
                  Xem vé trong mục Vé của tôi
                </Button>
              </Link>
            </div>
          </div>
          <CinematicFooter />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#05070B] flex flex-col justify-between">
        <CinematicHeader />
        <div className="flex-1 flex items-center justify-center p-4 py-20">
          <div className="text-center max-w-md cinematic-glass border border-white/10 p-8 rounded-3xl">
            <Ticket className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold font-display text-white mb-2">
              Không tìm thấy thông tin vé
            </h1>
            <p className="text-slate-400 text-sm mb-6">
              Mã giao dịch có thể đã hết hạn hoặc không tồn tại trong phiên này.
            </p>
            <Link to="/">
              <Button className="bg-cinematic-orange hover:bg-cinematic-orange/90 text-white">
                Về trang chủ
              </Button>
            </Link>
          </div>
        </div>
        <CinematicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070B] flex flex-col justify-between text-white selection:bg-cinematic-orange selection:text-white relative overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-cinematic-orange/15 via-cinematic-amber/5 to-transparent blur-[140px]" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-cinematic-navy/40 rounded-full blur-[120px]" />
      </div>

      <CinematicHeader />

      <main className="relative z-10 flex-1 max-w-xl mx-auto w-full px-4 py-10 md:py-14">
        {/* Success Header Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-pulse">
            <Check className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Giao dịch hoàn tất
          </div>
          <h1 className="text-3xl font-display font-black tracking-tight text-white">
            Đặt Vé Thành Công!
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Hệ thống đã xác nhận đặt chỗ và tạo vé điện tử cho bạn
          </p>
        </div>

        {/* E-Ticket Luxury Voucher Card */}
        <div className="cinematic-glass border border-white/15 rounded-3xl overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] relative">
          {/* Movie Backdrop Header */}
          <div className="relative h-44 overflow-hidden">
            <CinematicImage
              src={movie?.backdrop || movie?.poster}
              alt={movie?.title || "Movie poster"}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1726] via-[#0D1726]/70 to-transparent" />
            
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/50 text-emerald-300 text-xs font-bold rounded-full shadow-lg">
                ✓ VÉ HỢP LỆ
              </span>
            </div>

            <div className="absolute bottom-4 left-6 right-6">
              <span className="text-[11px] font-mono tracking-wider text-cinematic-orange uppercase font-semibold">Galaxy Cinematic OS</span>
              <h2 className="text-2xl font-display font-bold text-white leading-tight line-clamp-1">
                {movie?.title}
              </h2>
            </div>
          </div>

          {/* QR Code Presentation */}
          <div className="p-6 pb-4 flex flex-col items-center justify-center bg-[#0D1726]/40">
            <div className="p-3 bg-white rounded-2xl shadow-2xl ring-4 ring-white/10">
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt="QR Code"
                  crossOrigin="anonymous"
                  className="w-40 h-40 object-contain rounded-lg"
                />
              ) : (
                <div className="w-40 h-40 bg-slate-100 flex items-center justify-center text-slate-400">
                  <Ticket className="w-12 h-12" />
                </div>
              )}
            </div>

            <div className="text-center mt-4">
              <p className="text-xs uppercase tracking-wider text-slate-400">Mã đặt vé điện tử</p>
              <p className="text-2xl font-mono font-bold text-cinematic-orange tracking-widest mt-0.5">
                {activeTicketCode}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Xuất trình mã QR tại cửa soát vé hoặc quầy dịch vụ</p>
            </div>
          </div>

          {/* Ticket Perforated Cutout Separator */}
          <div className="relative py-2">
            <div className="border-t border-dashed border-white/20 mx-8" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#05070B] rounded-r-full shadow-inner" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#05070B] rounded-l-full shadow-inner" />
          </div>

          {/* Screening Metadata */}
          <div className="p-6 pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5">
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                  <MapPin className="w-3.5 h-3.5 text-cinematic-orange" />
                  <span>Rạp chiếu</span>
                </div>
                <div className="font-semibold text-white truncate">{cinemaText}</div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5">
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                  <Film className="w-3.5 h-3.5 text-cinematic-orange" />
                  <span>Phòng chiếu</span>
                </div>
                <div className="font-semibold text-white">{showtimeHall || "Đang cập nhật"}</div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5">
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                  <Calendar className="w-3.5 h-3.5 text-cinematic-orange" />
                  <span>Ngày chiếu</span>
                </div>
                <div className="font-semibold text-white">
                  {(showtimeDate ? new Date(showtimeDate) : new Date()).toLocaleDateString("vi-VN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-3.5">
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                  <Clock className="w-3.5 h-3.5 text-cinematic-orange" />
                  <span>Suất chiếu</span>
                </div>
                <div className="font-semibold text-cinematic-amber">{showtimeTimeText || "Đang cập nhật"}</div>
              </div>
            </div>

            {/* Seat List */}
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">Vị trí ghế ({seats?.length || 0})</span>
                <p className="text-base font-bold text-cinematic-orange font-mono tracking-wide mt-0.5">
                  {seatText || "Đang cập nhật"}
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-cinematic-orange/15 border border-cinematic-orange/30 text-cinematic-orange text-xs font-bold">
                {seatTypeLabel || "TIÊU CHUẨN"}
              </span>
            </div>

            {/* Total Paid */}
            <div className="bg-gradient-to-r from-white/5 to-white/10 border border-white/10 rounded-2xl p-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-300 font-medium text-sm">Tổng tiền đã thanh toán</span>
                <span className="text-2xl font-black font-display text-cinematic-orange">
                  {total?.toLocaleString("vi-VN")}đ
                </span>
              </div>
              {discount > 0 && (
                <p className="text-emerald-400 text-xs mt-1.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Tiết kiệm {discount.toLocaleString("vi-VN")}đ với mã {promoCode}!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-8 space-y-3">
          <Button
            onClick={handleSaveTicketImage}
            disabled={isSavingImage}
            className="w-full h-13 bg-gradient-to-r from-cinematic-orange to-cinematic-amber hover:opacity-95 text-white font-bold rounded-2xl shadow-lg shadow-cinematic-orange/25 transition-all"
          >
            <Download className="w-5 h-5 mr-2" />
            {isSavingImage ? "Đang tạo ảnh vé..." : "Lưu Ảnh Vé Về Máy (PNG)"}
          </Button>

          <div className="grid grid-cols-2 gap-3">
            <Link to="/profile/my-tickets" className="block">
              <Button
                variant="outline"
                className="w-full h-12 border-white/15 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-xs sm:text-sm"
              >
                <Ticket className="w-4 h-4 mr-2 text-cinematic-amber" />
                <span>Vé của tôi</span>
              </Button>
            </Link>
            <Link to="/" className="block">
              <Button
                variant="outline"
                className="w-full h-12 border-white/15 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-xs sm:text-sm"
              >
                <Home className="w-4 h-4 mr-2 text-slate-400" />
                <span>Trang chủ</span>
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default BookingSuccessPage;

