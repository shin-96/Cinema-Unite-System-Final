import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Loader2,
  Wrench,
  Film,
  MapPin,
  Calendar,
  Armchair,
  Popcorn,
  Ticket,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
} from "lucide-react";
import { API_BASE_URL, API_ENDPOINTS, apiCall } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface TransactionItem {
  id: string;
  bookingCode: string;
  customerName: string;
  customerEmail: string;
  movieTitle: string;
  cinemaName: string;
  showDate: string;
  showTime: string;
  seatCount: number;
  amount: number;
  paymentMethod: string;
  status: "success" | "pending" | "failed" | "refunded";
  transactionDate: string;
  bookingId?: number;
}

interface TicketDetail {
  ticket_code: string;
  row_code: string;
  number: number;
  seat_type: string;
  price: number;
  status: string;
}

interface ConcessionDetail {
  name: string;
  quantity: number;
  price: number;
  image_url?: string;
}

interface BookingDetail {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_email: string;
  movie_title: string;
  cinema_name: string;
  hall_name: string;
  show_date: string;
  show_time: string;
  total_price: number;
  discount_amount: number;
  final_price: number;
  status: string;
  payment_method: string;
  payment_status: string;
  start_time?: string;
  transaction?: {
    payment_method: string;
    status: string;
  };
  tickets: TicketDetail[];
  concessions: ConcessionDetail[];
}

const ManagerTransactions: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [allItems, setAllItems] = useState<TransactionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<BookingDetail | null>(null);

  const [fixDialogOpen, setFixDialogOpen] = useState(false);
  const [fixTargetTransaction, setFixTargetTransaction] = useState<TransactionItem | null>(null);
  const [fixingStatus, setFixingStatus] = useState<"confirm" | "cancel" | "refund" | null>(null);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (paymentMethod !== "all") params.set("payment_method", paymentMethod);
      if (dateFrom) params.set("date_from", dateFrom);
      if (dateTo) params.set("date_to", dateTo);

      const url = params.toString()
        ? `${API_ENDPOINTS.MANAGER_TRANSACTIONS}?${params.toString()}`
        : API_ENDPOINTS.MANAGER_TRANSACTIONS;

      const res = await apiCall<{
        success: boolean;
        data: { items: TransactionItem[] };
      }>(url);
      setAllItems(res.data?.items || []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tải dữ liệu giao dịch";
      setError(message);
      setAllItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, filterStatus, paymentMethod, dateFrom, dateTo]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  // Frontend pagination
  const totalItems = allItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * limit;
    return allItems.slice(start, start + limit);
  }, [allItems, page, limit]);

  // Stats summary calculation
  const summary = useMemo(() => {
    let totalRevenue = 0;
    let successCount = 0;
    let pendingCount = 0;
    let failedOrRefundedCount = 0;

    allItems.forEach((item) => {
      if (item.status === "success") {
        totalRevenue += item.amount;
        successCount += 1;
      } else if (item.status === "pending") {
        pendingCount += 1;
      } else {
        failedOrRefundedCount += 1;
      }
    });

    return { totalRevenue, successCount, pendingCount, failedOrRefundedCount };
  }, [allItems]);

  // Generate page numbers
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [page, totalPages]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#45D99A]/15 border border-[#45D99A]/30 text-[#45D99A]">
            <CheckCircle className="w-3 h-3" /> Thành công
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#F8C45A]/15 border border-[#F8C45A]/30 text-[#F8C45A]">
            <Clock className="w-3 h-3" /> Đang chờ
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#FF7084]/15 border border-[#FF7084]/30 text-[#FF7084]">
            <XCircle className="w-3 h-3" /> Thất bại
          </span>
        );
      case "refunded":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#152238] border border-[#2B3C56] text-[#B2BED0]">
            <CreditCard className="w-3 h-3" /> Đã hoàn tiền
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#152238] border border-[#2B3C56] text-[#8795AA]">
            {status}
          </span>
        );
    }
  };

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString("vi-VN");
  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("vi-VN");
  const formatTransactionTimeParts = (dateStr: string) => {
    if (!dateStr) return { time: "-", date: "" };
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { time: dateStr, date: "" };
    const time = d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const date = d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    return { time, date };
  };
  const formatVND = (value: number): string =>
    `${Math.round(Number(value) || 0).toLocaleString("vi-VN")}đ`;

  const openDetail = async (transaction: TransactionItem) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      const bookingId = transaction.bookingId ?? Number(transaction.id);
      const res = await apiCall<{ success: boolean; data: BookingDetail }>(
        `${API_BASE_URL}/api/bookings/${bookingId}`,
      );
      if (res.success && res.data) {
        setSelectedDetail(res.data);
      } else {
        throw new Error("Không tìm thấy chi tiết booking");
      }
    } catch (err) {
      setSelectedDetail({
        id: 0,
        booking_code: transaction.bookingCode,
        customer_name: transaction.customerName,
        customer_email: transaction.customerEmail,
        movie_title: transaction.movieTitle,
        cinema_name: transaction.cinemaName,
        hall_name: "",
        show_date: transaction.showDate,
        show_time: transaction.showTime,
        total_price: transaction.amount,
        discount_amount: 0,
        final_price: transaction.amount,
        status: transaction.status,
        payment_method: transaction.paymentMethod,
        payment_status: transaction.status,
        tickets: [],
        concessions: [],
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const isShowtimeActive = (transaction: TransactionItem): boolean => {
    if (!transaction.showDate || !transaction.showTime) return false;
    const dateStr = `${transaction.showDate}T${transaction.showTime}`;
    const showDateTime = new Date(dateStr);
    return showDateTime > new Date();
  };

  const handleFixStatus = async (action: "confirm" | "cancel" | "refund") => {
    if (!selectedDetail || fixingStatus) return;
    const bookingId = selectedDetail.id;
    if (!bookingId) return;
    setFixingStatus(action);
    try {
      await apiCall(API_ENDPOINTS.ADMIN_FORCE_BOOKING_STATUS(bookingId), {
        method: "PUT",
        body: JSON.stringify({ action }),
      });
      const res = await apiCall<{ success: boolean; data: BookingDetail }>(
        `${API_BASE_URL}/api/bookings/${bookingId}`,
      );
      if (res.success && res.data) setSelectedDetail(res.data);
      await loadTransactions();
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái:", err);
    } finally {
      setFixingStatus(null);
    }
  };

  const handleTableFix = async (action: "confirm" | "cancel" | "refund") => {
    if (!fixTargetTransaction || fixingStatus) return;
    const bookingId =
      fixTargetTransaction.bookingId ?? Number(fixTargetTransaction.id);
    if (!bookingId) return;
    setFixingStatus(action);
    try {
      await apiCall(API_ENDPOINTS.ADMIN_FORCE_BOOKING_STATUS(bookingId), {
        method: "PUT",
        body: JSON.stringify({ action }),
      });
      setFixDialogOpen(false);
      setFixTargetTransaction(null);
      await loadTransactions();
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái:", err);
    } finally {
      setFixingStatus(null);
    }
  };

  return (
    <div className="space-y-6 text-[#F6F8FC]">
      {/* Header */}
      <InternalPageHeader
        badge="SỔ CÁI GIAO DỊCH"
        title="Nhật Ký Giao Dịch"
        subtitle="Tra cứu đơn đặt vé, đối soát cổng thanh toán và xử lý đơn hàng chờ"
        actions={
          <button
            onClick={() => void loadTransactions()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#152238] hover:bg-[#1A2941] text-[#B2BED0] hover:text-[#F6F8FC] border border-[#2B3C56] text-xs font-semibold transition-all shadow-sm"
          >
            <RefreshCw
              className={cn(
                "w-3.5 h-3.5 text-[#FF9A45]",
                isLoading && "animate-spin",
              )}
            />
            <span>Làm mới bảng</span>
          </button>
        }
      />

      {/* Summary Stats KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng Doanh Số"
          value={`${Math.round(summary.totalRevenue).toLocaleString("vi-VN")}đ`}
          subtext="Doanh thu thực nhận"
          icon={<CreditCard className="w-5 h-5 text-[#FF9A45]" />}
        />

        <InternalStatCard
          label="Thành Công"
          value={`${summary.successCount} đơn`}
          subtext="Đã xuất vé hợp lệ"
          icon={<CheckCircle className="w-5 h-5 text-[#45D99A]" />}
        />

        <InternalStatCard
          label="Chờ Xử Lý"
          value={`${summary.pendingCount} đơn`}
          subtext="Cần kiểm tra đối soát"
          icon={<Clock className="w-5 h-5 text-[#F8C45A]" />}
        />

        <InternalStatCard
          label="Thất Bại / Hoàn"
          value={`${summary.failedOrRefundedCount} đơn`}
          subtext="Hủy hoặc hoàn tiền"
          icon={<XCircle className="w-5 h-5 text-[#FF7084]" />}
        />
      </div>

      {/* Filter Toolbar */}
      <InternalPanel className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8795AA]" />
          <input
            placeholder="Tìm theo mã GD, tên khách, phim..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45]"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] [&>option]:bg-[#101B2D]"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="success">Thành công</option>
          <option value="pending">Đang xử lý</option>
          <option value="failed">Thất bại</option>
          <option value="refunded">Đã hoàn tiền</option>
        </select>

        <select
          value={paymentMethod}
          onChange={(e) => {
            setPaymentMethod(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] [&>option]:bg-[#101B2D]"
        >
          <option value="all">Phương thức TT</option>
          <option value="cash">Tiền mặt (Cash)</option>
          <option value="momo">Ví MoMo</option>
          <option value="vnpay">Cổng VNPAY</option>
          <option value="card">Thẻ ngân hàng</option>
        </select>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#111D30] border border-[#2B3C56] text-xs text-[#8795AA]">
          <span>Từ</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="bg-transparent text-[#F6F8FC] text-xs focus:outline-none [color-scheme:dark]"
          />
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#111D30] border border-[#2B3C56] text-xs text-[#8795AA]">
          <span>Đến</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="bg-transparent text-[#F6F8FC] text-xs focus:outline-none [color-scheme:dark]"
          />
        </div>

        {(searchQuery ||
          filterStatus !== "all" ||
          paymentMethod !== "all" ||
          dateFrom ||
          dateTo) && (
          <button
            onClick={() => {
              setSearchQuery("");
              setFilterStatus("all");
              setPaymentMethod("all");
              setDateFrom("");
              setDateTo("");
              setPage(1);
            }}
            className="px-3 h-9 rounded-xl text-xs text-[#8795AA] hover:text-[#FF9A45] hover:bg-[#152238] transition-colors border border-transparent hover:border-[#2B3C56]"
          >
            Đặt lại
          </button>
        )}
      </InternalPanel>

      {/* Ledger Table */}
      <InternalPanel className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2B3C56] bg-[#152238]/60 text-[#8795AA] uppercase font-mono tracking-wider text-[11px]">
                <th className="py-2.5 px-3 font-bold w-[95px] min-w-[85px] max-w-[105px]">Mã Đặt Vé</th>
                <th className="py-2.5 px-3 font-bold w-[140px] max-w-[160px]">Khách Hàng</th>
                <th className="py-2.5 px-3 font-bold max-w-[140px]">Phim</th>
                <th className="py-2.5 px-2.5 font-bold w-[95px]">Suất Chiếu</th>
                <th className="py-2.5 px-2 text-center font-bold w-12">Ghế</th>
                <th className="py-2.5 px-3 font-bold text-right w-[95px]">Số Tiền</th>
                <th className="py-2.5 px-2.5 font-bold w-[85px]">Thanh Toán</th>
                <th className="py-2.5 px-2.5 font-bold w-[105px]">Trạng Thái</th>
                <th className="py-2.5 px-3 font-bold w-[100px] min-w-[95px] max-w-[105px]">Thời Gian</th>
                <th className="py-2.5 px-3 text-center font-bold w-24 sticky right-0 bg-[#152238] shadow-[-4px_0_6px_rgba(0,0,0,0.3)]">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B3C56]">
              {isLoading && (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-[#8795AA]">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#FF9A45] mb-2" />
                    Đang tải nhật ký giao dịch...
                  </td>
                </tr>
              )}
              {!isLoading && error && (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-[#FF7084]">
                    {error}
                  </td>
                </tr>
              )}
              {!isLoading && !error && paginatedItems.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-[#8795AA]">
                    Không có giao dịch nào phù hợp
                  </td>
                </tr>
              )}
              {!isLoading &&
                !error &&
                paginatedItems.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="hover:bg-[#152238]/60 transition-colors group"
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[#FF9A45] break-all max-w-[105px] text-xs leading-snug">
                      {transaction.bookingCode}
                    </td>
                    <td className="py-2.5 px-3 max-w-[150px]">
                      <div className="font-bold text-[#F6F8FC] group-hover:text-[#FF9A45] transition-colors truncate text-xs">
                        {transaction.customerName}
                      </div>
                      <div className="text-[11px] font-mono text-[#8795AA] truncate">
                        {transaction.customerEmail}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#F6F8FC] truncate max-w-[140px] text-xs">
                      {transaction.movieTitle}
                    </td>
                    <td className="py-2.5 px-2.5 text-[11px] font-mono text-[#8795AA] whitespace-nowrap">
                      {transaction.showDate ? (
                        <div>
                          <div>{formatDate(transaction.showDate)}</div>
                          <div className="text-[#8795AA] text-[10px]">{transaction.showTime}</div>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono font-bold text-[#F8C45A] text-xs">
                      {transaction.seatCount}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#FF9A45] text-right whitespace-nowrap text-xs">
                      {Math.round(transaction.amount).toLocaleString("vi-VN")}đ
                    </td>
                    <td className="py-2.5 px-2.5 text-[11px] font-mono uppercase text-[#B2BED0]">
                      <span className="px-1.5 py-0.5 rounded bg-[#152238] border border-[#2B3C56] text-[10px] whitespace-nowrap">
                        {transaction.paymentMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      {getStatusBadge(transaction.status)}
                    </td>
                    <td className="py-2.5 px-3 w-[100px] min-w-[95px] max-w-[105px]">
                      {transaction.transactionDate ? (() => {
                        const { time, date } = formatTransactionTimeParts(transaction.transactionDate);
                        return (
                          <div className="flex flex-col text-[11px] font-mono leading-tight">
                            <span className="text-[#F6F8FC] font-semibold">{time}</span>
                            <span className="text-[#8795AA] text-[10px] mt-0.5">{date}</span>
                          </div>
                        );
                      })() : "-"}
                    </td>
                    <td className="py-2.5 px-3 text-center sticky right-0 bg-[#0D1525] group-hover:bg-[#152238] shadow-[-4px_0_6px_rgba(0,0,0,0.3)] transition-colors">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openDetail(transaction)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#B2BED0] hover:text-[#F6F8FC] bg-[#152238] hover:bg-[#1A2941] border border-[#2B3C56] transition-all"
                          title="Xem hóa đơn & chi tiết đặt vé"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#FF9A45]" />
                          <span>Xem</span>
                        </button>
                        {transaction.status === "pending" && (
                          <button
                            onClick={() => {
                              setFixTargetTransaction(transaction);
                              setFixDialogOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-[#F8C45A] bg-[#F8C45A]/10 hover:bg-[#F8C45A]/20 border border-[#F8C45A]/30 transition-all"
                            title="Xử lý giao dịch đang chờ"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Xử lý</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {!isLoading && !error && totalItems > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 border-t border-[#2B3C56] bg-[#152238]/30 gap-3">
            <div className="text-xs text-[#8795AA] font-mono">
              Hiển thị {(page - 1) * limit + 1} -{" "}
              {Math.min(page * limit, totalItems)} / {totalItems} giao dịch
            </div>

            <div className="flex items-center gap-2">
              <select
                value={String(limit)}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="h-8 px-2 rounded-lg bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none [&>option]:bg-[#101B2D]"
              >
                <option value="10">10 / trang</option>
                <option value="20">20 / trang</option>
                <option value="50">50 / trang</option>
              </select>

              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] border border-[#2B3C56] disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  onClick={() => setPage(num)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-xs font-mono font-semibold transition-all border",
                    num === page
                      ? "bg-[#FF9A45] text-[#0B1220] font-bold border-transparent shadow-md shadow-[#FF9A45]/20"
                      : "bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] border-[#2B3C56]",
                  )}
                >
                  {num}
                </button>
              ))}

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] border border-[#2B3C56] disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </InternalPanel>

      {/* ===================== TRANSACTION DETAIL MODAL ===================== */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E2E6EA] text-[#172033] shadow-2xl p-6">
          <DialogHeader className="border-b border-[#E2E6EA] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFF1E8] border border-[#F56A2A]/30 flex items-center justify-center text-[#F56A2A]">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-[#172033]">
                  Chi Tiết Đơn Đặt Vé
                </DialogTitle>
                <p className="text-xs text-[#667085] font-mono">
                  {selectedDetail?.booking_code || "Galaxy Booking Voucher"}
                </p>
              </div>
            </div>
          </DialogHeader>

          {detailLoading && (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#F56A2A]" />
              <p className="text-xs text-[#667085]">
                Đang tải chi tiết đơn hàng...
              </p>
            </div>
          )}

          {!detailLoading && selectedDetail && (
            <div className="space-y-4">
              {/* Booking header card */}
              <div className="rounded-xl border border-[#E2E6EA] bg-[#F8F9FA] p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div>
                  <span className="text-[#667085]">Mã đặt vé:</span>
                  <p className="font-bold text-[#F56A2A] text-xs mt-0.5">
                    {selectedDetail.booking_code}
                  </p>
                </div>
                <div>
                  <span className="text-[#667085]">Trạng thái:</span>
                  <p className="mt-0.5">{getStatusBadge(selectedDetail.status)}</p>
                </div>
                <div>
                  <span className="text-[#667085]">Khách hàng:</span>
                  <p className="font-semibold text-[#172033] mt-0.5 truncate">
                    {selectedDetail.customer_name || "(Khách vãng lai)"}
                  </p>
                </div>
                <div>
                  <span className="text-[#667085]">Cổng TT:</span>
                  <p className="font-semibold text-[#475467] mt-0.5 uppercase">
                    {selectedDetail.transaction?.payment_method ||
                      selectedDetail.payment_method ||
                      "-"}
                  </p>
                </div>
              </div>

              {/* Showtime Card */}
              <div className="rounded-xl border border-[#E2E6EA] bg-[#F8F9FA] p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-[#F56A2A] shrink-0" />
                  <span className="font-bold text-[#172033]">
                    {selectedDetail.movie_title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#667085]">
                  <MapPin className="w-3.5 h-3.5 text-[#C95461] shrink-0" />
                  <span>
                    {selectedDetail.cinema_name}
                    {selectedDetail.hall_name
                      ? ` — ${selectedDetail.hall_name}`
                      : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[#667085]">
                  <Calendar className="w-3.5 h-3.5 text-[#348B6A] shrink-0" />
                  <span>
                    {selectedDetail.start_time ? (
                      <>
                        {formatDate(selectedDetail.start_time)} lúc{" "}
                        {new Date(
                          selectedDetail.start_time,
                        ).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </>
                    ) : (
                      <>
                        {selectedDetail.show_date
                          ? formatDate(selectedDetail.show_date)
                          : "-"}
                        {selectedDetail.show_time
                          ? ` lúc ${selectedDetail.show_time}`
                          : ""}
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Tickets list */}
              <div className="space-y-1.5">
                <h4 className="text-[11px] uppercase font-mono tracking-wider text-[#667085] flex items-center gap-1.5">
                  <Armchair className="w-3.5 h-3.5 text-[#F56A2A]" />
                  Danh sách ghế ({selectedDetail.tickets?.length ?? 0})
                </h4>
                {selectedDetail.tickets &&
                selectedDetail.tickets.length > 0 ? (
                  <div className="rounded-xl border border-[#E2E6EA] bg-white overflow-hidden">
                    <table className="w-full text-xs font-mono">
                      <thead className="bg-[#F8F9FA] border-b border-[#E2E6EA] text-[#475467]">
                        <tr>
                          <th className="py-2 px-3 text-left font-semibold">Mã Ghế</th>
                          <th className="py-2 px-3 text-left font-semibold">Hạng Ghế</th>
                          <th className="py-2 px-3 text-right font-semibold">Đơn Giá</th>
                          <th className="py-2 px-3 text-center font-semibold">Trạng Thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E6EA]">
                        {selectedDetail.tickets.map((ticket, idx) => (
                          <tr key={ticket.ticket_code ?? idx}>
                            <td className="py-2 px-3 font-bold text-[#172033]">
                              {ticket.row_code}
                              {ticket.number}
                            </td>
                            <td className="py-2 px-3 text-[#475467]">
                              {ticket.seat_type}
                            </td>
                            <td className="py-2 px-3 text-right text-[#F56A2A] font-bold">
                              {formatVND(ticket.price)}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span className="px-2 py-0.5 rounded bg-[#F1F3F5] border border-[#E2E6EA] text-[10px] text-[#475467]">
                                {ticket.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-[#667085] italic">
                    Không có dữ liệu ghế
                  </p>
                )}
              </div>

              {/* Concessions list */}
              {selectedDetail.concessions &&
                selectedDetail.concessions.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-[11px] uppercase font-mono tracking-wider text-[#667085] flex items-center gap-1.5">
                      <Popcorn className="w-3.5 h-3.5 text-[#C58A32]" />
                      Bắp Nước Kèm Theo ({selectedDetail.concessions.length})
                    </h4>
                    <div className="rounded-xl border border-[#E2E6EA] bg-white overflow-hidden">
                      <table className="w-full text-xs font-mono">
                        <thead className="bg-[#F8F9FA] border-b border-[#E2E6EA] text-[#475467]">
                          <tr>
                            <th className="py-2 px-3 text-left font-semibold">Sản Phẩm</th>
                            <th className="py-2 px-3 text-center font-semibold">SL</th>
                            <th className="py-2 px-3 text-right font-semibold">Đơn Giá</th>
                            <th className="py-2 px-3 text-right font-semibold">Thành Tiền</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E6EA]">
                          {selectedDetail.concessions.map((item, idx) => (
                            <tr key={idx}>
                              <td className="py-2 px-3 font-medium text-[#172033]">
                                {item.name}
                              </td>
                              <td className="py-2 px-3 text-center text-[#475467]">
                                {item.quantity}
                              </td>
                              <td className="py-2 px-3 text-right text-[#667085]">
                                {formatVND(item.price)}
                              </td>
                              <td className="py-2 px-3 text-right text-[#F56A2A] font-bold">
                                {formatVND(item.price * item.quantity)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              {/* Total breakdown */}
              <div className="border-t border-[#E2E6EA] pt-3 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-[#667085]">
                  <span>Tổng tiền gốc:</span>
                  <span>{formatVND(selectedDetail.total_price)}</span>
                </div>
                {selectedDetail.discount_amount > 0 && (
                  <div className="flex justify-between text-[#348B6A]">
                    <span>Chiết khấu / Ưu đãi:</span>
                    <span>- {formatVND(selectedDetail.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-[#172033] pt-2 border-t border-[#E2E6EA]">
                  <span>Tổng thanh toán thực tế:</span>
                  <span className="text-[#F56A2A]">
                    {formatVND(selectedDetail.final_price)}
                  </span>
                </div>
              </div>

              {/* Inline fix actions if pending */}
              {selectedDetail.status?.toLowerCase() === "pending" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2.5">
                  <h4 className="font-semibold text-xs text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Xử Lý Đơn Chờ Thanh Toán
                  </h4>
                  <p className="text-xs text-[#475467]">
                    Đơn hàng chưa nhận được tín hiệu callback thành công từ cổng thanh toán. Bạn có thể can thiệp xác nhận thủ công hoặc hủy đơn.
                  </p>
                  <div className="flex gap-2.5">
                    <button
                      disabled={fixingStatus !== null}
                      onClick={() => handleFixStatus("confirm")}
                      className="flex-1 h-9 rounded-xl bg-[#348B6A] hover:bg-[#348B6A]/90 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {fixingStatus === "confirm" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle className="w-3.5 h-3.5" />
                      )}
                      Xác nhận thành công
                    </button>
                    <button
                      disabled={fixingStatus !== null}
                      onClick={() => handleFixStatus("cancel")}
                      className="flex-1 h-9 rounded-xl bg-[#C95461] hover:bg-[#C95461]/90 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {fixingStatus === "cancel" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      Đánh dấu thất bại
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ===================== FIX STATUS DIALOG ===================== */}
      <Dialog open={fixDialogOpen} onOpenChange={setFixDialogOpen}>
        {fixTargetTransaction && (
          <DialogContent className="max-w-md bg-white border border-[#E2E6EA] text-[#172033] shadow-2xl p-6">
            <DialogHeader className="border-b border-[#E2E6EA] pb-3">
              <DialogTitle className="text-base font-bold text-[#172033] flex items-center gap-2">
                <Wrench className="w-4 h-4 text-[#F56A2A]" />
                Can Thiệp Trạng Thái Giao Dịch
              </DialogTitle>
            </DialogHeader>

            <div className="rounded-xl border border-[#E2E6EA] bg-[#F8F9FA] p-3 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-[#667085]">Mã đơn:</span>
                <span className="font-bold text-[#F56A2A]">
                  {fixTargetTransaction.bookingCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Khách hàng:</span>
                <span className="text-[#172033]">
                  {fixTargetTransaction.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Phim:</span>
                <span className="text-[#172033] truncate max-w-[200px]">
                  {fixTargetTransaction.movieTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Số tiền:</span>
                <span className="font-bold text-[#F56A2A]">
                  {Math.round(Number(fixTargetTransaction.amount) || 0).toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                disabled={fixingStatus !== null}
                onClick={() => handleTableFix("refund")}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-left transition-all text-amber-800 cursor-pointer disabled:opacity-50"
              >
                {fixingStatus === "refund" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4 text-amber-600" />
                )}
                <div>
                  <div className="font-bold text-xs">Đã hoàn tiền (Refunded)</div>
                  <div className="text-[11px] text-[#667085]">
                    Ghi nhận hoàn tiền trực tiếp cho khách
                  </div>
                </div>
              </button>

              <button
                disabled={fixingStatus !== null}
                onClick={() => handleTableFix("cancel")}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-left transition-all text-rose-800 cursor-pointer disabled:opacity-50"
              >
                {fixingStatus === "cancel" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600" />
                )}
                <div>
                  <div className="font-bold text-xs">Đánh dấu thất bại (Failed)</div>
                  <div className="text-[11px] text-[#667085]">
                    Hủy đơn hàng và giải phóng ghế giữ
                  </div>
                </div>
              </button>

              {isShowtimeActive(fixTargetTransaction) && (
                <button
                  disabled={fixingStatus !== null}
                  onClick={() => handleTableFix("confirm")}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-left transition-all text-emerald-800 cursor-pointer disabled:opacity-50"
                >
                  {fixingStatus === "confirm" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  )}
                  <div>
                    <div className="font-bold text-xs">
                      Xác nhận thanh toán (Success)
                    </div>
                    <div className="text-[11px] text-[#667085]">
                      Xuất vé hợp lệ (chỉ áp dụng khi suất chiếu chưa qua)
                    </div>
                  </div>
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-[#E2E6EA]">
              <button
                disabled={fixingStatus !== null}
                onClick={() => setFixDialogOpen(false)}
                className="w-full h-9 rounded-xl border border-[#E2E6EA] text-[#667085] hover:text-[#172033] hover:bg-[#F1F3F5] text-xs font-medium transition-all cursor-pointer"
              >
                Hủy bỏ
              </button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};

export default ManagerTransactions;
