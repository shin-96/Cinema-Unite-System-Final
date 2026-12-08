import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  RefreshCcw,
  ReceiptText,
  Printer,
  Download,
  Filter,
} from "lucide-react";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  InternalPageHeader,
  InternalPanel,
  InternalTable,
  InternalTableHeader,
  InternalTableRow,
  InternalTableCell,
  InternalStatusBadge,
} from "@/components/internal";
import * as XLSX from "xlsx";

interface PosPaymentHistoryItem {
  id: number;
  booking_code: string;
  booking_status: string;
  payment_status?: string;
  payment_method?: string;
  movie_title: string;
  cinema_name: string;
  hall_name: string;
  start_time: string;
  seats?: string;
  customer_phone: string;
  customer_name?: string;
  user_id?: number | null;
  customer_type?: "guest" | "registered";
  final_price: number;
  created_at: string;
}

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
      name?: string;
      quantity?: number;
      price?: number;
    }>;
  };
}

const StaffPaymentHistory: React.FC = () => {
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<PosPaymentHistoryItem[]>([]);
  const [error, setError] = useState("");
  const [reprintingBookingId, setReprintingBookingId] = useState<number | null>(
    null,
  );

  const [filters, setFilters] = useState({
    phone: "",
    booking_code: "",
    movie_title: "",
    booking_status: "",
    payment_status: "",
    date_from: "",
    date_to: "",
  });

  const fetchHistory = async (nextFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("limit", "100");

      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        }
      });

      const res = await apiCall<{
        success: boolean;
        data?: { items?: PosPaymentHistoryItem[] };
        items?: PosPaymentHistoryItem[];
      }>(`${API_ENDPOINTS.POS_BOOKING_HISTORY}?${params.toString()}`);

      const rows = res.data?.items || res.items || [];
      setItems(rows);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tải lịch sử thanh toán";
      setError(message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    void fetchHistory(filters);
  };

  const clearFilters = () => {
    const empty = {
      phone: "",
      booking_code: "",
      movie_title: "",
      booking_status: "",
      payment_status: "",
      date_from: "",
      date_to: "",
    };
    setFilters(empty);
    void fetchHistory(empty);
  };

  const exportExcel = () => {
    if (items.length === 0) {
      return;
    }

    const exportRows = items.map((item) => ({
      "Mã booking": item.booking_code || "",
      Khách: item.customer_name || "Khách vãng lai",
      "Loại khách": item.customer_type === "registered" ? "Đã có tài khoản" : "Khách vãng lai",
      "SĐT khách": item.customer_phone || "",
      Phim: item.movie_title || "",
      Rạp: item.cinema_name || "",
      Phòng: item.hall_name || "",
      "Suất chiếu": item.start_time
        ? new Date(item.start_time.replace(" ", "T")).toLocaleString("vi-VN")
        : "",
      Ghế: item.seats || "-",
      "Tổng tiền": `${Math.round(Number(item.final_price || 0)).toLocaleString("vi-VN")}đ`,
      "PT thanh toán": item.payment_method || "",
      "TT đơn": item.booking_status || "",
      "TT thanh toán": item.payment_status || "",
      "Thời gian tạo": item.created_at
        ? new Date(item.created_at.replace(" ", "T")).toLocaleString("vi-VN")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 24 },
      { wch: 18 },
      { wch: 14 },
      { wch: 28 },
      { wch: 20 },
      { wch: 14 },
      { wch: 22 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "LichSuThanhToan");

    const exportDate = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `lich-su-thanh-toan-${exportDate}.xlsx`);
  };

  const printReceipt = (booking: BookingDetailResponse["data"]) => {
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

    const qrImagesHtml = `
      <div style="text-align:center; margin:10px 0; page-break-inside:avoid;">
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(booking.booking_code)}" style="width:200px;height:200px;border:1px solid #ddd;padding:6px;" />
        <div style="font-family:monospace; font-size:12px; margin-top:6px;"><b>${booking.booking_code}</b></div>
      </div>
    `;

    const concessions = booking.concessions || [];

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>In lại bill ${booking.booking_code}</title>
          <meta charset="UTF-8" />
        </head>
        <body style="font-family:Arial,sans-serif; padding:20px; color:#111;">
          <h2 style="margin:0 0 10px;">GALAXY CINEMA - IN LẠI VÉ</h2>
          <div style="font-size:13px; margin-bottom:12px;">
            <div>Mã booking: <b>${booking.booking_code}</b></div>
            <div>Phim: <b>${booking.movie_title || "-"}</b></div>
            <div>Rạp/Phòng: <b>${booking.cinema_name || "-"} / ${booking.hall_name || "-"}</b></div>
            <div>Suất chiếu: <b>${booking.start_time || "-"}</b></div>
            <div>Thời gian in lại: ${new Date().toLocaleString("vi-VN")}</div>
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
            concessions.length > 0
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
              ${concessions
                .map(
                  (con) => `
                <tr style="border-bottom:1px dashed #ddd;">
                  <td style="padding:6px 0;">${con.name || "Combo"}</td>
                  <td style="padding:6px 0; text-align:right;">${Math.round(Number(con.price || 0)).toLocaleString("vi-VN")}đ</td>
                  <td style="padding:6px 0; text-align:right;">${Number(con.quantity || 0)}</td>
                  <td style="padding:6px 0; text-align:right; font-weight:bold;">${Math.round(Number(con.price || 0) * Number(con.quantity || 0)).toLocaleString("vi-VN")}đ</td>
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
            Tổng thanh toán: ${Math.round(Number(booking.final_price || booking.total_price || 0)).toLocaleString("vi-VN")}đ
          </div>

          <div style="border-top:1px dashed #999; padding-top:10px;">
            <h3 style="margin:0 0 8px;">Mã QR để nhân viên quét vé:</h3>
            ${qrImagesHtml}
          </div>

          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleReprintBooking = async (bookingId: number) => {
    setReprintingBookingId(bookingId);
    try {
      const bookingDetail = await apiCall<BookingDetailResponse>(
        API_ENDPOINTS.BOOKING_DETAIL(bookingId),
      );

      if (bookingDetail?.data) {
        printReceipt(bookingDetail.data);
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

  return (
    <div className="space-y-6 text-[#1F2937]">
      {/* Top Header */}
      <InternalPageHeader
        title="Nhật Ký Giao Dịch & Thanh Toán"
        subtitle="Theo dõi tất cả đơn đặt vé và thanh toán tại quầy POS trực tiếp của rạp"
        badge="Lịch sử POS"
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={exportExcel}
              disabled={loading || items.length === 0}
              className="bg-[#2F9D72] hover:bg-[#258560] text-white font-semibold rounded-xl text-xs h-9 px-3.5 shadow-sm"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Xuất Excel ({items.length})
            </Button>

            <Button
              variant="outline"
              onClick={() => void fetchHistory(filters)}
              disabled={loading}
              className="border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#1F2937] rounded-xl text-xs h-9 px-3.5 shadow-sm"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-[#F97335]" />
              ) : (
                <RefreshCcw className="w-4 h-4 mr-1.5" />
              )}
              Làm mới
            </Button>
          </div>
        }
      />

      {/* Filter Panel */}
      <InternalPanel className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-[#667085] font-bold uppercase tracking-wider mb-1">
          <Filter className="w-3.5 h-3.5 text-[#F97335]" />
          <span>Bộ Lọc Thanh Toán</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            placeholder="SĐT khách hàng"
            value={filters.phone}
            onChange={(e) => handleFilterChange("phone", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] font-mono focus:border-[#F97335]"
          />

          <Input
            placeholder="Mã booking"
            value={filters.booking_code}
            onChange={(e) => handleFilterChange("booking_code", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] font-mono focus:border-[#F97335]"
          />

          <Input
            placeholder="Tên phim"
            value={filters.movie_title}
            onChange={(e) => handleFilterChange("movie_title", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] focus:border-[#F97335]"
          />

          <select
            className="h-9 rounded-xl border border-[#E3DED7] bg-white px-3 py-1.5 text-xs text-[#1F2937] focus:outline-none focus:border-[#F97335]"
            value={filters.booking_status}
            onChange={(e) => handleFilterChange("booking_status", e.target.value)}
          >
            <option value="">Tất cả trạng thái đơn</option>
            <option value="Pending">Pending (Đang chờ)</option>
            <option value="Paid">Paid (Đã thanh toán)</option>
            <option value="Cancelled">Cancelled (Đã hủy)</option>
          </select>

          <select
            className="h-9 rounded-xl border border-[#E3DED7] bg-white px-3 py-1.5 text-xs text-[#1F2937] focus:outline-none focus:border-[#F97335]"
            value={filters.payment_status}
            onChange={(e) => handleFilterChange("payment_status", e.target.value)}
          >
            <option value="">Tất cả trạng thái tiền</option>
            <option value="Success">Success (Thành công)</option>
            <option value="Pending">Pending (Chờ thanh toán)</option>
            <option value="Failed">Failed (Thất bại)</option>
          </select>

          <Input
            type="date"
            value={filters.date_from}
            onChange={(e) => handleFilterChange("date_from", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl focus:border-[#F97335]"
          />

          <Input
            type="date"
            value={filters.date_to}
            onChange={(e) => handleFilterChange("date_to", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl focus:border-[#F97335]"
          />

          <div className="flex items-center gap-2">
            <Button
              onClick={applyFilters}
              disabled={loading}
              className="flex-1 bg-[#F97335] hover:bg-[#EA580C] text-white text-xs rounded-xl font-semibold h-9 shadow-sm"
            >
              Lọc Dữ Liệu
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
              disabled={loading}
              className="border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#667085] text-xs rounded-xl h-9 px-3"
            >
              Đặt Lại
            </Button>
          </div>
        </div>
      </InternalPanel>

      {error && (
        <div className="rounded-xl border border-[#FDEDEF] bg-[#FDEDEF] px-4 py-3 text-xs text-[#D95464]">
          {error}
        </div>
      )}

      {/* Data Table */}
      <InternalPanel className="p-0 overflow-hidden">
        <InternalTable>
          <InternalTableHeader
            columns={[
              { label: "Mã Booking", className: "w-36" },
              { label: "Khách Hàng" },
              { label: "Phim & Suất Chiếu" },
              { label: "Ghế Đặt", className: "w-28" },
              { label: "Tổng Tiền", className: "w-32" },
              { label: "Trạng Thái", align: "center", className: "w-36" },
              { label: "Thời Gian", className: "w-40" },
              { label: "Thao Tác", align: "center", className: "w-28" },
            ]}
          />
          <tbody>
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-[#98A2B3]">
                  <ReceiptText className="w-8 h-8 mx-auto mb-2 text-[#D4CEC6]" />
                  <p className="font-semibold text-[#667085]">Chưa có dữ liệu lịch sử thanh toán</p>
                </td>
              </tr>
            )}

            {items.map((item) => {
              const canReprint =
                (item.booking_status || "").toLowerCase() === "paid" ||
                (item.payment_status || "").toLowerCase() === "success";

              const isSuccess =
                (item.payment_status || "").toLowerCase() === "success" ||
                (item.booking_status || "").toLowerCase() === "paid";

              return (
                <InternalTableRow key={item.id}>
                  <InternalTableCell className="font-mono font-bold text-[#F97335]">
                    {item.booking_code}
                  </InternalTableCell>

                  <InternalTableCell>
                    <div className="font-medium text-[#1F2937]">{item.customer_name || "Khách vãng lai"}</div>
                    <div className="text-[10px] text-[#2F9D72] font-mono">
                      {item.customer_type === "registered" ? "★ Thành viên rạp" : "Khách vãng lai"}
                    </div>
                    <div className="text-[11px] text-[#667085] font-mono">
                      {item.customer_phone || "—"}
                    </div>
                  </InternalTableCell>

                  <InternalTableCell className="max-w-[200px]">
                    <div className="font-medium text-[#1F2937] truncate">{item.movie_title}</div>
                    <div className="text-[11px] text-[#667085]">{item.cinema_name} • {item.hall_name}</div>
                  </InternalTableCell>

                  <InternalTableCell className="font-mono text-[#F97335] font-semibold">
                    {item.seats || "—"}
                  </InternalTableCell>

                  <InternalTableCell className="font-display font-black text-[#1F2937] text-sm whitespace-nowrap">
                    {Math.round(Number(item.final_price || 0)).toLocaleString("vi-VN")}đ
                  </InternalTableCell>

                  <InternalTableCell align="center">
                    <InternalStatusBadge
                      status={isSuccess ? "paid" : "pending"}
                      label={item.payment_status || item.booking_status}
                    />
                  </InternalTableCell>

                  <InternalTableCell className="font-mono text-[#667085] whitespace-nowrap text-[11px]">
                    {item.created_at ? new Date(item.created_at.replace(" ", "T")).toLocaleString("vi-VN") : "—"}
                  </InternalTableCell>

                  <InternalTableCell className="text-center whitespace-nowrap min-w-[120px]">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!canReprint || reprintingBookingId === item.id}
                      onClick={() => void handleReprintBooking(item.id)}
                      className="inline-flex h-9 min-w-[96px] items-center justify-center gap-2 px-3 border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#1F2937] text-xs rounded-xl shadow-sm"
                    >
                      {reprintingBookingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-[#F97335]" />
                      ) : (
                        <Printer className="w-3.5 h-3.5 shrink-0 text-[#F97335]" />
                      )}
                      In Bill
                    </Button>
                  </InternalTableCell>
                </InternalTableRow>
              );
            })}
          </tbody>
        </InternalTable>
      </InternalPanel>
    </div>
  );
};

export default StaffPaymentHistory;
