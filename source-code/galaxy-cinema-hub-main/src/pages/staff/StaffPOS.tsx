import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  Ticket,
  Search,
  X,
  Armchair,
  Popcorn,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { getPusherClient } from "@/lib/pusher";
import { useAuth } from "@/contexts/AppContext";
import { CustomerService } from "@/services/customer.service";
import { POSCustomer, POSCustomerBookingHistoryItem } from "@/types/api";

type SeatStatus =
  | "Available"
  | "HOLDING"
  | "SOLD"
  | "USED"
  | "REFUNDED"
  | "Maintenance"
  | "Inactive";

interface ApiShowtime {
  id: number;
  movie_id: number;
  cinema_id: number;
  cinema_name: string;
  hall_name: string;
  movie_title: string;
  start_time: string;
  total_seats?: number;
}

interface ApiSeat {
  id: number;
  row_code: string;
  number: number;
  seat_type: string;
  status: SeatStatus;
  layout_status?: string;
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
  seat_map: Record<string, ApiSeat[]>;
  summary: {
    total_seats: number;
    available: number;
    holding: number;
    sold: number;
    maintenance: number;
  };
}

type PaymentMethod = "CASH" | "QR";

interface BookingDetailResponse {
  success: boolean;
  data: {
    id: number;
    booking_code: string;
    final_price: number;
    total_price: number;
    tickets?: Array<{
      ticket_code: string;
      row_code?: string;
      number?: number;
    }>;
    movie_title?: string;
    cinema_name?: string;
    hall_name?: string;
    start_time?: string;
    concessions?: Array<{
      concession_id?: number;
      name?: string;
      quantity?: number;
      price?: number;
    }>;
  };
}

interface QrPaymentState {
  bookingId: number;
  bookingCode: string;
  payUrl?: string;
  qrCodeUrl?: string;
  generatedQrCode?: string; // QR generated from payUrl
}

interface ConcessionItem {
  id: number;
  name: string;
  price: number;
  image_url?: string;
  description?: string;
  inventory_quantity?: number;
}

interface SelectedConcession {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const normalizePhone = (value: string): string =>
  value.replace(/\D/g, "").slice(0, 11);

const isValidVietnamPhone = (phone: string): boolean =>
  /^0\d{9,10}$/.test(phone);

const isPastShowtime = (startTime: string): boolean => {
  const start = new Date(startTime.replace(" ", "T"));
  return !Number.isNaN(start.getTime()) && start.getTime() <= Date.now();
};

const formatVND = (amount: number): string =>
  `${Math.round(Number(amount) || 0).toLocaleString("vi-VN")}đ`;

const getConcessionLabel = (name?: string, id?: number): string => {
  const normalized = (name || "").trim();
  if (normalized) {
    return normalized;
  }
  return id ? `Combo #${id}` : "Combo";
};

const StaffPOS: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });
  const [showtimes, setShowtimes] = useState<ApiShowtime[]>([]);
  const [loadingShowtimes, setLoadingShowtimes] = useState(false);
  const [selectedShowtime, setSelectedShowtime] = useState<ApiShowtime | null>(
    null,
  );
  const [showtimeQuery, setShowtimeQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<
    "ALL" | "MORNING" | "AFTERNOON" | "EVENING"
  >("ALL");

  const [seatMap, setSeatMap] = useState<Record<string, ApiSeat[]>>({});
  const [loadingSeatMap, setLoadingSeatMap] = useState(false);
  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);

  // POS Customer states
  const [customerPhone, setCustomerPhone] = useState("");
  const [guestCustomer, setGuestCustomer] = useState<POSCustomer | null>(null);
  const [guestBookingHistory, setGuestBookingHistory] = useState<
    POSCustomerBookingHistoryItem[]
  >([]);
  const [loadingGuestHistory, setLoadingGuestHistory] = useState(false);
  const [reprintingBookingId, setReprintingBookingId] = useState<number | null>(
    null,
  );
  const [lookingUpCustomer, setLookingUpCustomer] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [cashConfirmed, setCashConfirmed] = useState(false);
  const [qrPayment, setQrPayment] = useState<QrPaymentState | null>(null);

  // Concession states
  const [concessions, setConcessions] = useState<ConcessionItem[]>([]);
  const [selectedConcessions, setSelectedConcessions] = useState<
    SelectedConcession[]
  >([]);
  const [loadingConcessions, setLoadingConcessions] = useState(false);
  const [concessionErrors, setConcessionErrors] = useState<Record<number, string>>({});

  const [submitting, setSubmitting] = useState(false);

  const paymentHandledRef = useRef(false);

  const selectedSeats = useMemo(() => {
    const allSeats = Object.values(seatMap).flat();
    return allSeats.filter((seat) => selectedSeatIds.includes(seat.id));
  }, [seatMap, selectedSeatIds]);

  const totalAmount = useMemo(() => {
    const seatTotal = selectedSeats.reduce(
      (sum, seat) => sum + Number(seat.calculated_price || 0),
      0,
    );
    const concessionTotal = selectedConcessions.reduce(
      (sum, con) => sum + con.price * con.quantity,
      0,
    );
    return seatTotal + concessionTotal;
  }, [selectedSeats, selectedConcessions]);

  const filteredShowtimes = useMemo(() => {
    const keyword = showtimeQuery.trim().toLowerCase();

    const byKeyword = showtimes.filter((showtime) => {
      if (!keyword) {
        return true;
      }

      const haystack =
        `${showtime.movie_title} ${showtime.cinema_name} ${showtime.hall_name}`.toLowerCase();
      return haystack.includes(keyword);
    });

    const byTime = byKeyword.filter((showtime) => {
      if (timeFilter === "ALL") {
        return true;
      }

      const start = new Date(showtime.start_time.replace(" ", "T"));
      const hour = start.getHours();

      if (timeFilter === "MORNING") {
        return hour < 12;
      }

      if (timeFilter === "AFTERNOON") {
        return hour >= 12 && hour < 18;
      }

      return hour >= 18;
    });

    return byTime.sort((a, b) => {
      const aTime = new Date(a.start_time.replace(" ", "T")).getTime();
      const bTime = new Date(b.start_time.replace(" ", "T")).getTime();
      return aTime - bTime;
    });
  }, [showtimes, showtimeQuery, timeFilter]);

  useEffect(() => {
    const fetchShowtimes = async () => {
      setLoadingShowtimes(true);
      setSelectedShowtime(null);
      setSeatMap({});
      setSelectedSeatIds([]);

      try {
        const params = new URLSearchParams();
        params.append("date", selectedDate);
        params.append("limit", "200");

        // Staff chỉ xem suất chiếu của rạp mình
        if (user?.cinema_id) {
          params.append("cinema_id", user.cinema_id);
        }

        const response = await apiCall<{
          success: boolean;
          data: { showtimes: ApiShowtime[] };
        }>(`${API_ENDPOINTS.SHOWTIMES}?${params.toString()}`);

        setShowtimes(response.data?.showtimes || []);
      } catch (error) {
        console.error("Error loading showtimes:", error);
        setShowtimes([]);
        toast({
          title: "Lỗi tải suất chiếu",
          description: "Không thể lấy danh sách suất chiếu từ hệ thống.",
          variant: "destructive",
        });
      } finally {
        setLoadingShowtimes(false);
      }
    };

    void fetchShowtimes();
  }, [selectedDate, toast, user?.cinema_id]);

  const loadConcessions = async () => {
    setLoadingConcessions(true);
    try {
      const url = user?.cinema_id 
        ? API_ENDPOINTS.CONCESSIONS_AVAILABLE_BY_CINEMA(Number(user.cinema_id))
        : API_ENDPOINTS.CONCESSIONS;
        
      const response = await apiCall<{
        success: boolean;
        data: ConcessionItem[];
      }>(url);

      setConcessions(response.data || []);
    } catch (error) {
      console.error("Error loading concessions:", error);
      setConcessions([]);
    } finally {
      setLoadingConcessions(false);
    }
  };

  // Load concessions on mount
  useEffect(() => {
    void loadConcessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.cinema_id]);

  useEffect(() => {
    const fetchGuestHistory = async () => {
      if (!guestCustomer?.id) {
        setGuestBookingHistory([]);
        return;
      }

      setLoadingGuestHistory(true);
      try {
        const response = await CustomerService.getBookingHistory(
          guestCustomer.id,
          10,
        );
        setGuestBookingHistory(response.data?.bookings || []);
      } catch (error) {
        console.error("Error loading guest booking history:", error);
        setGuestBookingHistory([]);
      } finally {
        setLoadingGuestHistory(false);
      }
    };

    void fetchGuestHistory();
  }, [guestCustomer?.id]);

  // Listen for QR payment completion (same approach as Booking page)
  useEffect(() => {
    if (
      !qrPayment ||
      qrPayment.bookingId === undefined ||
      paymentHandledRef.current
    ) {
      return;
    }

    const completeQRPayment = async () => {
      if (paymentHandledRef.current) {
        return;
      }
      paymentHandledRef.current = true;

      try {
        // Booking is already confirmed by payment callback in backend.
        // Do not call confirm endpoint again to avoid "Booking cannot be confirmed".
        const bookingDetail = await apiCall<BookingDetailResponse>(
          API_ENDPOINTS.BOOKING_DETAIL(qrPayment.bookingId),
        );

        if (bookingDetail?.data) {
          printReceipt(bookingDetail.data);
        }

        toast({
          title: "Thanh toán QR thành công",
          description: `Đơn ${qrPayment.bookingCode} đã được xác nhận. In bill thành công.`,
        });

        // Reset form
        handleClearCustomer();
        setSelectedSeatIds([]);
        setCashConfirmed(false);
        setQrPayment(null);
        setSelectedConcessions([]);
        if (selectedShowtime) {
          await loadSeatMap(selectedShowtime);
        }
        await loadConcessions();
      } catch (error) {
        console.error("Error completing QR payment:", error);
        paymentHandledRef.current = false; // Allow retry
      }
    };

    const pusher = getPusherClient();
    const channelName = `booking.${qrPayment.bookingId}`;
    const channel = pusher?.subscribe(channelName);
    const onPaymentUpdated = (payload: { status?: string }) => {
      const status = (payload?.status || "").toLowerCase();
      if (status === "success") {
        void completeQRPayment();
      }
    };
    channel?.bind("payment-status-updated", onPaymentUpdated);

    // Fallback polling every 4 seconds to check transaction status
    const pollTimer = setInterval(async () => {
      if (paymentHandledRef.current) {
        clearInterval(pollTimer);
        return;
      }

      try {
        const txResponse = await apiCall<{
          success: boolean;
          data?: { status?: string };
        }>(`${API_ENDPOINTS.TRANSACTIONS}/booking/${qrPayment.bookingId}`);

        const transactionStatus = (txResponse.data?.status || "").toLowerCase();
        if (
          transactionStatus === "success" ||
          transactionStatus === "completed"
        ) {
          clearInterval(pollTimer);
          await completeQRPayment();
        }
      } catch (error) {
        console.error("Error polling payment status:", error);
      }
    }, 4000);

    return () => {
      clearInterval(pollTimer);
      if (channel) {
        channel.unbind("payment-status-updated", onPaymentUpdated);
      }
      if (pusher) {
        pusher.unsubscribe(channelName);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrPayment?.bookingId, toast, selectedShowtime]);

  async function loadSeatMap(showtime: ApiShowtime) {
    setSelectedShowtime(showtime);
    setSelectedSeatIds([]);
    setLoadingSeatMap(true);

    try {
      const response = await apiCall<{
        success: boolean;
        data: SeatMapResponse;
      }>(API_ENDPOINTS.SHOWTIME_SEAT_MAP(showtime.id));

      setSeatMap(response.data?.seat_map || {});
    } catch (error) {
      console.error("Error loading seat map:", error);
      setSeatMap({});
      toast({
        title: "Lỗi tải sơ đồ ghế",
        description: "Không thể lấy sơ đồ ghế cho suất chiếu đã chọn.",
        variant: "destructive",
      });
    } finally {
      setLoadingSeatMap(false);
    }
  }

  const toggleSeat = (seat: ApiSeat) => {
    if (seat.status !== "Available") return;

    setSelectedSeatIds((prev) =>
      prev.includes(seat.id)
        ? prev.filter((id) => id !== seat.id)
        : [...prev, seat.id],
    );
  };

  const handleLookupCustomer = async () => {
    const phone = normalizePhone(customerPhone.trim());
    if (!phone) {
      toast({
        title: "Nhập SĐT",
        description: "Vui lòng nhập số điện thoại khách hàng",
        variant: "destructive",
      });
      return;
    }

    if (!isValidVietnamPhone(phone)) {
      toast({
        title: "SĐT không hợp lệ",
        description: "Số điện thoại phải bắt đầu bằng 0 và có 10-11 chữ số.",
        variant: "destructive",
      });
      return;
    }

    setCustomerPhone(phone);

    setLookingUpCustomer(true);
    try {
      const response = await CustomerService.lookupOrCreate(phone);
      if (response.success && response.data?.customer) {
        setGuestCustomer(response.data.customer);

        const customerDisplayName =
          response.data.customer.linked_user_full_name ||
          response.data.customer.name ||
          "Khách vãng lai";

        const customerTypeText = response.data.customer.has_account
          ? "Đã liên kết tài khoản"
          : "Khách vãng lai";

        toast({
          title: "Tìm khách thành công",
          description: `${customerDisplayName} (${response.data.customer.phone}) • ${customerTypeText}`,
        });
      } else {
        throw new Error(response.message || "Lỗi tìm kiếm khách");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không thể tìm khách";
      toast({
        title: "Lỗi tìm kiếm",
        description: message,
        variant: "destructive",
      });
      setGuestCustomer(null);
    } finally {
      setLookingUpCustomer(false);
    }
  };

  function handleClearCustomer() {
    paymentHandledRef.current = false;
    setCustomerPhone("");
    setGuestCustomer(null);
    setGuestBookingHistory([]);
    setCashConfirmed(false);
    setQrPayment(null);
  }

  const handleAddConcession = (concession: ConcessionItem) => {
    const normalizedPrice = Number(concession.price) || 0;
    const normalizedName = getConcessionLabel(concession.name, concession.id);
    const inv = concession.inventory_quantity;

    setConcessionErrors((prev) => ({ ...prev, [concession.id]: "" }));

    if (inv !== undefined && inv <= 0) {
      toast({
        title: "Hết hàng",
        description: "Sản phẩm này đã hết hàng.",
        variant: "destructive",
      });
      return;
    }

    setSelectedConcessions((prev) => {
      const existing = prev.find((c) => c.id === concession.id);
      const currentQty = existing ? existing.quantity : 0;
      
      if (inv !== undefined && currentQty >= inv) {
        setConcessionErrors((prevErrors) => ({ ...prevErrors, [concession.id]: `Chỉ còn ${inv} phần` }));
        return prev;
      }

      if (existing) {
        return prev.map((c) =>
          c.id === concession.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [
        ...prev,
        {
          id: concession.id,
          name: normalizedName,
          price: normalizedPrice,
          quantity: 1,
        },
      ];
    });
  };

  const handleRemoveConcession = (concessionId: number) => {
    setSelectedConcessions((prev) => prev.filter((c) => c.id !== concessionId));
  };

  const handleUpdateConcessionQuantity = (
    concessionId: number,
    quantity: number,
  ) => {
    setConcessionErrors((prev) => ({ ...prev, [concessionId]: "" }));
    if (quantity <= 0) {
      handleRemoveConcession(concessionId);
      return;
    }

    const concession = concessions.find((c) => c.id === concessionId);
    const inv = concession?.inventory_quantity;
    if (inv !== undefined && quantity > inv) {
      setConcessionErrors((prevErrors) => ({ ...prevErrors, [concessionId]: `Chỉ còn ${inv} phần` }));
      return;
    }

    setSelectedConcessions((prev) =>
      prev.map((c) => (c.id === concessionId ? { ...c, quantity } : c)),
    );
  };

  function printReceipt(booking: BookingDetailResponse["data"]) {
    const ticketCodes =
      booking.tickets?.map((t) => t.ticket_code).filter(Boolean) || [];

    const ticketRowsHtml =
      booking.tickets && booking.tickets.length > 0
        ? booking.tickets
            .map(
              (ticket, idx) => `
                <tr>
                  <td style="padding:6px 0; border-bottom:1px dashed #ddd;">#${idx + 1}</td>
                  <td style="padding:6px 0; border-bottom:1px dashed #ddd;">${ticket.row_code || ""}${ticket.number || ""}</td>
                  <td style="padding:6px 0; border-bottom:1px dashed #ddd; font-family:monospace;">${ticket.ticket_code}</td>
                </tr>`,
            )
            .join("")
        : `<tr><td colspan="3" style="padding:8px 0; color:#666;">Không có dữ liệu vé</td></tr>`;

    // Generate only ONE QR code per booking (for staff verification)
    const qrImagesHtml = `
      <div style="text-align:center; margin:10px 0; page-break-inside:avoid;">
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(booking.booking_code)}" style="width:200px;height:200px;border:1px solid #ddd;padding:6px;" />
        <div style="font-family:monospace; font-size:12px; margin-top:6px;"><b>${booking.booking_code}</b></div>
      </div>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Bill ${booking.booking_code}</title>
          <meta charset="UTF-8" />
        </head>
        <body style="font-family:Arial,sans-serif; padding:20px; color:#111;">
          <h2 style="margin:0 0 10px;">GALAXY CINEMA - BILL BÁN VÉ</h2>
          <div style="font-size:13px; margin-bottom:12px;">
            <div>Mã booking: <b>${booking.booking_code}</b></div>
            <div>Khách hàng: <b>${guestCustomer?.linked_user_full_name || guestCustomer?.name || guestCustomer?.phone || "Khách vãng lai"}</b></div>
            <div>SĐT: <b>${guestCustomer?.phone || "-"}</b></div>
            <div>Loại khách: <b>${guestCustomer?.has_account ? "Đã có tài khoản" : "Khách vãng lai"}</b></div>
            <div>Phim: <b>${booking.movie_title || "-"}</b></div>
            <div>Rạp/Phòng: <b>${booking.cinema_name || "-"} / ${booking.hall_name || "-"}</b></div>
            <div>Suất chiếu: <b>${booking.start_time || "-"}</b></div>
            <div>Thời gian in: ${new Date().toLocaleString("vi-VN")}</div>
          </div>

          <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:10px;">
            <thead>
              <tr style="text-align:left; border-bottom:1px solid #000;">
                <th style="padding:6px 0;">STT</th>
                <th style="padding:6px 0;">Ghế</th>
                <th style="padding:6px 0;">Mã vé QR</th>
              </tr>
            </thead>
            <tbody>${ticketRowsHtml}</tbody>
          </table>

          ${
            booking.concessions && booking.concessions.length > 0
              ? `
          <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:10px;">
            <thead>
              <tr style="text-align:left; border-bottom:1px solid #000;">
                <th style="padding:6px 0;">Bắp nước</th>
                <th style="padding:6px 0; text-align:right;">Giá</th>
                <th style="padding:6px 0; text-align:right;">SL</th>
                <th style="padding:6px 0; text-align:right;">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              ${(booking.concessions || [])
                .map(
                  (con) => `
                <tr style="border-bottom:1px dashed #ddd;">
                  <td style="padding:6px 0;">${con.name || "Combo"}</td>
                  <td style="padding:6px 0; text-align:right;">${formatVND(Number(con.price || 0))}</td>
                  <td style="padding:6px 0; text-align:right;">${Number(con.quantity || 0)}</td>
                  <td style="padding:6px 0; text-align:right; font-weight:bold;">${formatVND(Number(con.price || 0) * Number(con.quantity || 0))}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          `
              : ""
          }

          <div style="font-size:16px; font-weight:bold; margin:10px 0 16px; text-align:right;">
            Tổng thanh toán: ${formatVND(Number(booking.final_price || booking.total_price || 0))} (Tiền mặt)
          </div>

          <div style="border-top:1px dashed #999; padding-top:10px;">
            <h3 style="margin:0 0 8px;">Mã QR để nhân viên quét vé:</h3>
            ${qrImagesHtml || "<div>Không có mã vé QR</div>"}
          </div>

          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  const handleReprintBooking = async (bookingId: number) => {
    setReprintingBookingId(bookingId);
    try {
      const bookingDetail = await apiCall<BookingDetailResponse>(
        API_ENDPOINTS.BOOKING_DETAIL(bookingId),
      );

      if (bookingDetail?.data) {
        printReceipt(bookingDetail.data);
        toast({
          title: "Đã in lại vé",
          description: `In lại vé thành công cho đơn #${bookingId}.`,
        });
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không thể in lại vé";
      toast({
        title: "Lỗi in lại vé",
        description: message,
        variant: "destructive",
      });
    } finally {
      setReprintingBookingId(null);
    }
  };

  const handleCompleteSale = async () => {
    if (!selectedShowtime) {
      toast({
        title: "Thiếu suất chiếu",
        description: "Vui lòng chọn suất chiếu trước.",
        variant: "destructive",
      });
      return;
    }

    if (selectedSeatIds.length === 0) {
      toast({
        title: "Chưa chọn ghế",
        description: "Vui lòng chọn ít nhất một ghế.",
        variant: "destructive",
      });
      return;
    }

    if (isPastShowtime(selectedShowtime.start_time)) {
      toast({
        title: "Suất chiếu đã quá giờ",
        description:
          "Không thể bán vé cho suất chiếu đã bắt đầu hoặc đã qua giờ.",
        variant: "destructive",
      });
      return;
    }

    if (!guestCustomer) {
      toast({
        title: "Thiếu thông tin khách",
        description:
          "Vui lòng nhập SĐT và bấm Tìm để chọn khách vãng lai trước khi bán vé.",
        variant: "destructive",
      });
      return;
    }

    if (paymentMethod === "CASH" && !cashConfirmed) {
      toast({
        title: "Chưa xác nhận tiền mặt",
        description: "Vui lòng xác nhận đã nhận đủ tiền mặt trước khi xuất vé.",
        variant: "destructive",
      });
      return;
    }

    const guestCustomerId = Number(guestCustomer.id);

    setSubmitting(true);

    try {
      const createResponse = await apiCall<{
        success: boolean;
        data: {
          booking_id: number;
          booking_code: string;
          final_price: number;
        };
      }>(API_ENDPOINTS.BOOKINGS, {
        method: "POST",
        body: JSON.stringify({
          guest_customer_id: guestCustomerId,
          showtime_id: selectedShowtime.id,
          seat_ids: selectedSeatIds,
          concessions: selectedConcessions.map((c) => ({
            concession_id: c.id,
            quantity: c.quantity,
          })),
        }),
      });

      const bookingId = createResponse.data?.booking_id;
      if (!bookingId) {
        throw new Error("Không lấy được booking_id sau khi tạo đơn");
      }

      if (paymentMethod === "QR") {
        const qrResponse = await apiCall<{
          success: boolean;
          data: { pay_url?: string; qr_code_url?: string };
        }>(API_ENDPOINTS.MOMO_PAYMENT, {
          method: "POST",
          body: JSON.stringify({ booking_id: bookingId, is_pos: true }),
        });

        // Generate QR code from payUrl if qrCodeUrl not provided
        const qrCodeUrl = qrResponse.data?.qr_code_url;
        const payUrl = qrResponse.data?.pay_url;
        const generatedQrCode = payUrl
          ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(payUrl)}`
          : undefined;

        // Reset payment handler for new QR session
        paymentHandledRef.current = false;

        setQrPayment({
          bookingId,
          bookingCode: createResponse.data?.booking_code || `#${bookingId}`,
          payUrl,
          qrCodeUrl,
          generatedQrCode,
        });

        toast({
          title: "Đã tạo thanh toán QR",
          description:
            "Vui lòng cho khách quét mã QR. Hệ thống sẽ tự động xác nhận khi thanh toán thành công.",
        });
      } else {
        await apiCall(API_ENDPOINTS.CONFIRM_BOOKING(bookingId), {
          method: "PUT",
        });

        const bookingDetail = await apiCall<BookingDetailResponse>(
          API_ENDPOINTS.BOOKING_DETAIL(bookingId),
        );

        if (bookingDetail?.data) {
          printReceipt(bookingDetail.data);
        }

        toast({
          title: "Bán vé tiền mặt thành công",
          description: `Đã xác nhận đơn ${createResponse.data?.booking_code || `#${bookingId}`} và in bill có mã QR vé.`,
        });

        handleClearCustomer();
        setSelectedSeatIds([]);
        setCashConfirmed(false);
        setQrPayment(null);
        setSelectedConcessions([]);
        await loadSeatMap(selectedShowtime);
        await loadConcessions();
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Không thể hoàn tất bán vé";
      toast({
        title: "Lỗi bán vé",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getSeatClass = (seat: ApiSeat) => {
    const isSelected = selectedSeatIds.includes(seat.id);
    const baseClass =
      "w-8 h-8 rounded-lg text-[10px] font-mono font-bold transition-all duration-150 cursor-pointer flex items-center justify-center";

    if (seat.status === "Inactive" || seat.layout_status === "Inactive") {
      return "w-8 h-8 opacity-0 pointer-events-none select-none invisible";
    }
    if (seat.status === "Maintenance") {
      return `${baseClass} bg-[#F3F4F6] border border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed opacity-60`;
    }
    if (seat.status === "SOLD" || seat.status === "USED") {
      return `${baseClass} bg-[#E5E7EB] border border-[#D1D5DB] text-[#9CA3AF] cursor-not-allowed`;
    }
    if (seat.status === "HOLDING") {
      return `${baseClass} bg-[#FEF3C7] border border-[#F59E0B] text-[#B45309] animate-pulse cursor-not-allowed`;
    }
    if (isSelected) {
      return `${baseClass} bg-[#F97335] border border-[#EA580C] text-white font-black shadow-md scale-110 z-10`;
    }
    if (String(seat.seat_type).toLowerCase().includes("vip")) {
      return `${baseClass} bg-[#FFF9EB] border border-[#FDE68A] text-[#B45309] hover:bg-[#FEF3C7] hover:scale-105`;
    }
    if (
      String(seat.seat_type).toLowerCase().includes("sweet") ||
      String(seat.seat_type).toLowerCase().includes("couple")
    ) {
      return `${baseClass} bg-[#FDEDEF] border border-[#FECDD3] text-[#D95464] hover:bg-[#FCE7F3] hover:scale-105`;
    }
    return `${baseClass} bg-white border border-[#E3DED7] text-[#1F2937] hover:border-[#F97335] hover:bg-[#FFF0E7] hover:scale-105 shadow-xs`;
  };

  const sortedRows = Object.keys(seatMap).sort();
  const submitDisabledReason = submitting
    ? "Đang xử lý giao dịch..."
    : !selectedShowtime
      ? "Vui lòng chọn suất chiếu."
      : selectedSeatIds.length === 0
        ? "Vui lòng chọn ít nhất 1 ghế trước khi tạo thanh toán."
        : !guestCustomer
          ? "Vui lòng nhập SĐT và bấm Tìm khách hàng."
          : paymentMethod === "CASH" && !cashConfirmed
            ? "Vui lòng xác nhận đã nhận đủ tiền mặt."
            : null;
  const isSubmitDisabled = submitDisabledReason !== null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-[#1F2937] items-start">
      {/* COLUMN 1: SUẤT CHIẾU THEO NGÀY (col-span-3) */}
      <div className="lg:col-span-3 space-y-4">
        <div className="border border-[#E3DED7] rounded-2xl p-4 bg-white shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3DED7]">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#F97335]" strokeWidth={2.2} />
                <h3 className="font-sans font-bold text-base text-[#1F2937]">Suất Chiếu</h3>
              </div>
              {user?.cinema_name && (
                <p className="text-xs text-[#667085] flex items-center gap-1.5 mt-1 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-[#F97335]" strokeWidth={2.1} />
                  <span className="truncate max-w-[170px] text-[#667085]">{user.cinema_name}</span>
                </p>
              )}
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F8F7F4] text-[#667085] border border-[#E3DED7]">
              POS
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F97335] flex-shrink-0" strokeWidth={2.1} />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl focus:border-[#F97335]"
              />
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#98A2B3] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  placeholder="Tìm phim, phòng..."
                  value={showtimeQuery}
                  onChange={(e) => setShowtimeQuery(e.target.value)}
                  className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 pl-8 rounded-xl placeholder:text-[#98A2B3] focus:border-[#F97335]"
                />
              </div>

              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { key: "ALL", label: "Tất cả" },
                    { key: "MORNING", label: "Sáng" },
                    { key: "AFTERNOON", label: "Chiều" },
                    { key: "EVENING", label: "Tối" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={cn(
                      "rounded-lg border px-1.5 py-1 text-[11px] font-semibold transition-all text-center",
                      timeFilter === item.key
                        ? "border-[#F97335] text-white bg-[#F97335] shadow-xs font-bold"
                        : "border-[#E3DED7] bg-white text-[#667085] hover:text-[#1F2937] hover:bg-[#F8F7F4]",
                    )}
                    onClick={() => setTimeFilter(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#667085] font-mono">
                Hiển thị {filteredShowtimes.length}/{showtimes.length} suất chiếu
              </p>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {loadingShowtimes && (
                <div className="text-center py-8 text-[#98A2B3] text-xs">
                  Đang tải danh sách suất chiếu...
                </div>
              )}

              {!loadingShowtimes && showtimes.length === 0 && (
                <div className="text-center py-8 text-[#98A2B3] text-xs">
                  Không có suất chiếu nào trong ngày.
                </div>
              )}

              {!loadingShowtimes &&
                showtimes.length > 0 &&
                filteredShowtimes.length === 0 && (
                  <div className="text-center py-8 text-[#98A2B3] text-xs">
                    Không tìm thấy suất chiếu phù hợp.
                  </div>
                )}

              {filteredShowtimes.map((showtime) => {
                const start = new Date(showtime.start_time.replace(" ", "T"));
                const timeText = start.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const isExpired = isPastShowtime(showtime.start_time);
                const isSelected = selectedShowtime?.id === showtime.id;

                return (
                  <div
                    key={showtime.id}
                    onClick={() => {
                      if (!isExpired) {
                        void loadSeatMap(showtime);
                      }
                    }}
                    className={cn(
                      "p-3 border rounded-xl transition-all",
                      isExpired
                        ? "cursor-not-allowed opacity-40 border-[#E3DED7] bg-[#F8F7F4]"
                        : "cursor-pointer hover:border-[#F97335]/50 hover:bg-[#FFF0E7]",
                      isSelected
                        ? "border-[#F97335] bg-[#FFF0E7] shadow-sm ring-1 ring-[#F97335]"
                        : "border-[#E3DED7] bg-white",
                    )}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[#1F2937] text-xs line-clamp-1">
                          {showtime.movie_title}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#667085] mt-1 font-mono">
                          <MapPin className="w-3 h-3 text-[#F97335] flex-shrink-0" />
                          <span className="truncate">
                            {showtime.hall_name} • {showtime.cinema_name}
                          </span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-[11px] font-bold rounded-md px-2 py-0.5 shrink-0",
                          isExpired
                            ? "bg-[#F8F7F4] text-[#98A2B3]"
                            : isSelected
                              ? "bg-[#F97335] text-white"
                              : "bg-[#F8F7F4] text-[#F97335] border border-[#E3DED7]",
                        )}
                      >
                        {isExpired ? "HẾT GIỜ" : timeText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* COLUMN 2: SƠ ĐỒ GHẾ & BẮP NƯỚC (col-span-5) */}
      <div className="lg:col-span-5 space-y-4">
        {/* Seat Map Card */}
        <div className="border border-[#E3DED7] rounded-2xl p-4 bg-white shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3DED7] mb-4">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-[#F97335]" strokeWidth={2.2} />
              <h3 className="font-sans font-bold text-base text-[#1F2937]">Sơ Đồ Ghế Ngồi</h3>
            </div>
            {selectedShowtime && (
              <span className="text-xs font-mono text-[#667085] truncate max-w-[220px]">
                <span className="text-[#1F2937] font-semibold">{selectedShowtime.movie_title}</span> —{" "}
                <b className="text-[#F97335]">{selectedShowtime.hall_name}</b>
              </span>
            )}
          </div>

          <div>
            {loadingSeatMap ? (
              <div className="text-center py-16 text-[#98A2B3] text-sm">
                Đang tải sơ đồ ghế...
              </div>
            ) : !selectedShowtime ? (
              <div className="text-center py-16 text-[#98A2B3] text-xs flex flex-col items-center justify-center gap-2">
                <Armchair className="w-8 h-8 text-[#D4CEC6]" />
                <p>Chọn suất chiếu ở cột bên trái để hiển thị sơ đồ ghế</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Curved Screen Effect */}
                <div className="relative py-2 text-center">
                  <div className="h-1.5 max-w-sm mx-auto rounded-full bg-gradient-to-r from-transparent via-[#D4CEC6] to-transparent shadow-sm" />
                  <p className="text-[10px] font-mono tracking-widest text-[#667085] uppercase mt-2 font-bold">
                    MÀN HÌNH CHIẾU
                  </p>
                </div>

                {/* Seat Map Matrix */}
                <div className="space-y-1.5 overflow-x-auto py-2 flex flex-col items-center max-w-full">
                  {sortedRows.map((row) => (
                    <div
                      key={row}
                      className="flex items-center gap-1.5 min-w-max"
                    >
                      <span className="w-5 text-center text-xs font-mono font-bold text-[#667085]">
                        {row}
                      </span>
                      <div className="flex gap-1">
                        {seatMap[row]
                          .slice()
                          .sort((a, b) => a.number - b.number)
                          .map((seat) => {
                            if (seat.status === "Inactive" || seat.layout_status === "Inactive") {
                              return (
                                <div
                                  key={`inactive-${seat.id || `${row}-${seat.number}`}`}
                                  className="w-8 h-8 pointer-events-none opacity-0 select-none invisible"
                                  aria-hidden="true"
                                />
                              );
                            }
                            return (
                              <button
                                key={seat.id}
                                type="button"
                                onClick={() => toggleSeat(seat)}
                                className={getSeatClass(seat)}
                                disabled={seat.status !== "Available"}
                                title={`${row}${seat.number} - ${seat.seat_type} - ${formatVND(Number(seat.calculated_price))}`}
                              >
                                {seat.number}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Seat Legend */}
                <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] pt-3 border-t border-[#E3DED7] font-mono">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-white border border-[#E3DED7] rounded" />
                    <span className="text-[#667085]">Thường</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-[#FFF9EB] border border-[#FDE68A] rounded" />
                    <span className="text-[#B45309]">VIP</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-[#FDEDEF] border border-[#FECDD3] rounded" />
                    <span className="text-[#D95464]">Couple</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-[#F97335] rounded shadow-sm" />
                    <span className="text-white font-bold bg-[#F97335] px-1 rounded text-[10px]">Đang chọn</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-[#FEF3C7] border border-[#F59E0B] rounded animate-pulse" />
                    <span className="text-[#B45309]">Đang giữ</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 bg-[#E5E7EB] rounded" />
                    <span className="text-[#9CA3AF]">Đã bán</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Concessions Panel */}
        {!qrPayment && !loadingConcessions && concessions.length > 0 && (
          <div className="border border-[#E3DED7] rounded-2xl p-4 bg-white shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E3DED7]">
              <div className="flex items-center gap-2">
                <Popcorn className="w-4 h-4 text-[#F97335]" />
                <h4 className="font-sans font-bold text-sm text-[#1F2937]">Bắp Nước Kèm Vé</h4>
              </div>
              {selectedConcessions.length > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FFF0E7] text-[#F97335] font-bold">
                  {selectedConcessions.reduce((sum, c) => sum + c.quantity, 0)} món
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {concessions.map((concession) => {
                const selected = selectedConcessions.find(
                  (c) => c.id === concession.id,
                );
                return (
                  <div
                    key={concession.id}
                    className={cn(
                      "p-2.5 rounded-xl border cursor-pointer transition-all text-xs",
                      selected
                        ? "border-[#F97335] bg-[#FFF0E7] shadow-sm ring-1 ring-[#F97335]/40"
                        : "border-[#E3DED7] bg-white hover:border-[#D4CEC6]",
                    )}
                    onClick={() => handleAddConcession(concession)}
                  >
                    <p className="font-bold text-[#1F2937] line-clamp-1 text-xs">
                      {getConcessionLabel(concession.name, concession.id)}
                    </p>
                    <div className="flex justify-between items-center text-[#F97335] mt-1 font-mono text-[11px]">
                      <span className="font-bold">{formatVND(Number(concession.price))}</span>
                      {concession.inventory_quantity !== undefined && (
                        <span
                          className={cn(
                            "text-[10px] ml-1 font-mono font-semibold",
                            concession.inventory_quantity <= 0
                              ? "text-[#D95464]"
                              : concession.inventory_quantity < 5
                                ? "text-[#B45309]"
                                : "text-[#667085]",
                          )}
                        >
                          (Tồn: {concession.inventory_quantity})
                        </span>
                      )}
                    </div>
                    {selected && (
                      <div className="flex items-center gap-1 mt-2 pt-1.5 border-t border-[#E3DED7]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateConcessionQuantity(
                              concession.id,
                              selected.quantity - 1,
                            );
                          }}
                          className="w-5 h-5 bg-white hover:bg-[#F8F7F4] text-[#1F2937] rounded text-xs flex items-center justify-center font-bold border border-[#E3DED7]"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold font-mono text-[#1F2937]">
                          {selected.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateConcessionQuantity(
                              concession.id,
                              selected.quantity + 1,
                            );
                          }}
                          className="w-5 h-5 bg-[#F97335] hover:bg-[#EA580C] text-white rounded text-xs flex items-center justify-center font-black"
                        >
                          +
                        </button>
                      </div>
                    )}
                    {concessionErrors[concession.id] && (
                      <div className="text-[10px] text-[#D95464] font-semibold mt-1">
                        {concessionErrors[concession.id]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {selectedConcessions.length > 0 && (
              <div className="space-y-1 bg-[#F8F7F4] p-2 rounded-xl text-xs border border-[#E3DED7]">
                <p className="text-[10px] font-mono font-bold text-[#667085] uppercase">
                  Đã chọn:
                </p>
                {selectedConcessions.map((concession) => (
                  <div
                    key={concession.id}
                    className="flex justify-between text-[#667085] font-mono text-[11px]"
                  >
                    <span>
                      {concession.name} x{concession.quantity}
                    </span>
                    <span className="font-bold text-[#F97335]">
                      {formatVND(concession.price * concession.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* COLUMN 3: KHÁCH HÀNG & THANH TOÁN (col-span-4) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="border border-[#E3DED7] rounded-2xl p-4 bg-white shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3DED7]">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#F97335]" strokeWidth={2.2} />
              <h3 className="font-sans font-bold text-base text-[#1F2937]">Quầy Thu Ngân (POS)</h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EAF8F2] border border-[#A7F3D0] text-[#2F9D72] font-semibold">
              QUẦY THU NGÂN
            </span>
          </div>

          <div className="space-y-4">
            {/* Guest Customer Lookup Section */}
            <div className="space-y-2.5 bg-[#F8F7F4] p-3 rounded-xl border border-[#E3DED7]">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#667085] block">
                Khách hàng / Thành viên
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="SĐT khách (0908765432)"
                  value={customerPhone}
                  onChange={(e) =>
                    setCustomerPhone(normalizePhone(e.target.value))
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !lookingUpCustomer &&
                      customerPhone.trim()
                    ) {
                      void handleLookupCustomer();
                    }
                  }}
                  disabled={lookingUpCustomer || guestCustomer !== null}
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  className="bg-white border-[#E3DED7] text-[#1F2937] font-mono text-xs h-9 rounded-xl placeholder:text-[#98A2B3] focus:border-[#F97335]"
                />
                <Button
                  size="sm"
                  onClick={() => void handleLookupCustomer()}
                  disabled={
                    lookingUpCustomer ||
                    !customerPhone.trim() ||
                    guestCustomer !== null
                  }
                  className="h-9 px-3 bg-[#F97335] hover:bg-[#EA580C] text-white font-semibold rounded-xl text-xs flex gap-1 shadow-sm"
                >
                  <Search className="w-3.5 h-3.5" />
                  {lookingUpCustomer ? "..." : "Tìm"}
                </Button>
                {guestCustomer && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleClearCustomer}
                    className="h-9 px-2.5 border-[#E3DED7] bg-white hover:bg-[#F8F7F4] text-[#667085] rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Guest Customer Info */}
              {guestCustomer && (
                <div className="bg-[#EAF8F2] p-2.5 rounded-xl border border-[#A7F3D0] mt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#2F9D72] text-xs">
                        {guestCustomer.linked_user_full_name ||
                          guestCustomer.name ||
                          "Khách vãng lai"}
                      </p>
                      <p className="text-[11px] text-[#667085] font-mono mt-0.5">
                        {guestCustomer.phone} • {guestCustomer.total_bookings} lần mua
                      </p>
                      {guestCustomer.has_account && (
                        <p className="text-[11px] text-[#F97335] font-mono mt-0.5">
                          ★ {guestCustomer.linked_user_email || `User #${guestCustomer.linked_user_id}`}
                        </p>
                      )}
                      <p className="text-[10px] text-[#98A2B3] font-mono mt-0.5">
                        Mã: {guestCustomer.guest_customer_code}
                      </p>
                    </div>
                    <span
                      className="bg-[#2F9D72]/15 text-[#2F9D72] border border-[#A7F3D0] text-[10px] font-mono font-semibold px-2 py-0.5 rounded"
                    >
                      {guestCustomer.has_account
                        ? "THÀNH VIÊN"
                        : "VÃNG LAI"}
                    </span>
                  </div>
                </div>
              )}

              {guestCustomer && (
                <div className="bg-white p-2.5 rounded-xl border border-[#E3DED7] mt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-mono font-bold text-[#667085] uppercase tracking-wider">
                      Lịch sử gần đây
                    </p>
                    {loadingGuestHistory && (
                      <span className="text-[10px] text-[#98A2B3]">
                        Đang tải...
                      </span>
                    )}
                  </div>

                  {!loadingGuestHistory && guestBookingHistory.length === 0 && (
                    <p className="text-xs text-[#98A2B3] py-1 text-center">
                      Chưa có lịch sử giao dịch.
                    </p>
                  )}

                  {!loadingGuestHistory && guestBookingHistory.length > 0 && (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {guestBookingHistory.map((item) => {
                        const canReprint =
                          (item.status || "").toLowerCase() === "paid" ||
                          (item.payment_status || "").toLowerCase() ===
                            "success";

                        return (
                          <div
                            key={item.id}
                            className="rounded-lg border border-[#E3DED7] bg-[#F8F7F4] p-2 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono font-bold text-[#F97335] text-[11px]">
                                {item.booking_code}
                              </span>
                              <span
                                className={cn(
                                  "font-mono text-[9px] px-1.5 py-0.5 rounded",
                                  canReprint ? "bg-[#EAF8F2] text-[#2F9D72]" : "bg-white text-[#667085] border border-[#E3DED7]",
                                )}
                              >
                                {canReprint ? "Đã thanh toán" : item.status}
                              </span>
                            </div>
                            <p className="line-clamp-1 text-[#1F2937] font-medium text-[11px]">{item.movie_title}</p>
                            <p className="text-[#667085] text-[10px] line-clamp-1 font-mono">
                              Ghế: {item.seats || "-"} • {formatVND(Number(item.final_price || 0))}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E3DED7]">
                              <span className="text-[#667085] text-[10px] font-mono">
                                {new Date(
                                  item.created_at.replace(" ", "T"),
                                ).toLocaleDateString("vi-VN")}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={
                                  !canReprint || reprintingBookingId === item.id
                                }
                                onClick={() =>
                                  void handleReprintBooking(item.id)
                                }
                                className="h-6 px-2 border-[#E3DED7] bg-white hover:bg-[#F8F7F4] text-[#1F2937] text-[10px] rounded shadow-sm"
                              >
                                {reprintingBookingId === item.id
                                  ? "Đang in..."
                                  : "In lại vé"}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {!guestCustomer && !customerPhone && (
                <p className="text-[11px] text-[#667085]">
                  Nhập SĐT khách để tích điểm hoặc tạo mới trước khi thanh toán.
                </p>
              )}
            </div>

            <Separator className="bg-[#E3DED7]" />

            <div className="space-y-2">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#667085] block">
                Phương thức thanh toán
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CASH")}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                    paymentMethod === "CASH"
                      ? "border-[#F97335] bg-[#F97335] text-white shadow-sm font-bold"
                      : "border-[#E3DED7] bg-white text-[#667085] hover:text-[#1F2937] hover:bg-[#F8F7F4]",
                  )}
                >
                  💵 Tiền Mặt (Quầy)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("QR")}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                    paymentMethod === "QR"
                      ? "border-[#F97335] bg-[#F97335] text-white shadow-sm font-bold"
                      : "border-[#E3DED7] bg-white text-[#667085] hover:text-[#1F2937] hover:bg-[#F8F7F4]",
                  )}
                >
                  📲 Quét QR (MoMo)
                </button>
              </div>

              {paymentMethod === "CASH" && (
                <label className="flex items-center gap-2 text-xs text-[#1F2937] mt-2 cursor-pointer bg-[#F8F7F4] p-2.5 rounded-xl border border-[#E3DED7]">
                  <input
                    type="checkbox"
                    checked={cashConfirmed}
                    onChange={(e) => setCashConfirmed(e.target.checked)}
                    className="rounded accent-[#F97335]"
                  />
                  <span>Tôi xác nhận đã nhận đủ tiền mặt từ khách hàng.</span>
                </label>
              )}
            </div>

            {qrPayment && (
              <div className="rounded-2xl border border-[#FDC9B0] bg-[#FFF0E7] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1F2937]">
                    📲 Thanh toán QR: {qrPayment.bookingCode}
                  </p>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F97335] text-white font-bold">
                    Chờ thanh toán...
                  </span>
                </div>

                {/* Display QR Code */}
                <div className="flex justify-center">
                  {qrPayment.generatedQrCode ? (
                    <div className="text-center">
                      <img
                        src={qrPayment.generatedQrCode}
                        alt="QR thanh toán MoMo"
                        className="w-48 h-48 rounded-xl border-4 border-white shadow-sm bg-white p-2"
                      />
                      <p className="text-[11px] text-[#667085] mt-2 font-mono">
                        Quét mã QR để thanh toán
                      </p>
                    </div>
                  ) : qrPayment.qrCodeUrl ? (
                    <img
                      src={qrPayment.qrCodeUrl}
                      alt="QR thanh toán"
                      className="w-48 h-48 rounded-xl border-4 border-white shadow-sm bg-white p-2"
                    />
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-[#B45309] mb-2">
                        Không nhận được ảnh QR, dùng link thanh toán bên dưới
                      </p>
                      {qrPayment.payUrl && (
                        <a
                          href={qrPayment.payUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block bg-[#F97335] text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#EA580C]"
                        >
                          Mở link thanh toán
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-[10px] text-[#667085] text-center font-mono">
                  Hệ thống tự động xác nhận & in vé sau khi khách quét xong.
                </p>
              </div>
            )}

            <div className="space-y-1.5 pt-2 border-t border-[#E3DED7] text-xs font-mono">
              <div className="flex justify-between text-[#667085]">
                <span>Số ghế đã chọn</span>
                <span className="text-[#1F2937] font-bold">{selectedSeats.length}</span>
              </div>
              <div className="flex justify-between text-[#667085]">
                <span>Danh sách ghế</span>
                <span className="text-[#F97335] font-bold truncate max-w-[200px]">
                  {selectedSeats
                    .map((s) => `${s.row_code}${s.number}`)
                    .join(", ") || "-"}
                </span>
              </div>
              {selectedConcessions.length > 0 && (
                <div className="flex justify-between text-[#667085]">
                  <span>Bắp nước</span>
                  <span className="text-[#B45309] font-bold truncate max-w-[200px]">
                    {selectedConcessions
                      .map((c) => `${c.name}(${c.quantity})`)
                      .join(", ")}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-2.5 border-t border-[#E3DED7] items-center">
                <span className="text-[#667085] uppercase font-sans text-xs">Tổng thanh toán</span>
                <span className="text-2xl font-bold font-display text-[#F97335]">
                  {formatVND(totalAmount)}
                </span>
              </div>
            </div>

            <Button
              className="w-full h-11 bg-[#F97335] hover:bg-[#EA580C] text-white font-semibold text-sm rounded-xl shadow-sm transition-all"
              disabled={isSubmitDisabled}
              onClick={() => void handleCompleteSale()}
            >
              {submitting
                ? "Đang xử lý..."
                : paymentMethod === "CASH"
                  ? "XÁC NHẬN TIỀN MẶT & IN VÉ"
                  : "TẠO THANH TOÁN MÃ QR"}
            </Button>
            {isSubmitDisabled && (
              <p className="text-[11px] text-[#B45309] font-mono text-center">{submitDisabledReason}</p>
            )}
            <p className="text-[10px] text-[#667085] font-mono text-center">
              {paymentMethod === "CASH"
                ? "Tiền mặt: Thu tiền trực tiếp, tự động in vé có QR ngay khi xác nhận."
                : "QR: Khách quét MoMo, hệ thống tự động xuất vé sau khi nhận callback."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffPOS;

