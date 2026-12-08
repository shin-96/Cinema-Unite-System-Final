import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  FileSpreadsheet,
  FileText,
  BarChart,
  LineChart as LineChartIcon,
  Eye,
  Loader2,
  Wrench,
  Film,
  MapPin,
  Calendar,
  Armchair,
  Popcorn,
  Ticket,
  CalendarDays,
  CalendarRange,
  X,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalBadge,
  InternalTableAction,
} from "@/components/internal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_BASE_URL, API_ENDPOINTS, apiCall } from "@/lib/api";
import * as XLSX from "xlsx";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type {
  TDocumentDefinitions,
  Content,
  TableCell as PdfTableCell,
} from "pdfmake/interfaces";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

let pdfFontsInitialized = false;
const ensurePdfMakeReady = () => {
  if (pdfFontsInitialized) return;

  const fontsData = pdfFonts as {
    vfs?: Record<string, string>;
    pdfMake?: { vfs?: Record<string, string> };
  };
  const vfs = fontsData.vfs ?? fontsData.pdfMake?.vfs;
  if (vfs) {
    if (typeof pdfMake.addVirtualFileSystem === "function") {
      pdfMake.addVirtualFileSystem(vfs);
    } else {
      (pdfMake as typeof pdfMake & { vfs?: Record<string, string> }).vfs = vfs;
    }
  } else {
    console.warn(
      "Không tìm thấy font vfs cho pdfMake, PDF có thể bị lỗi hiển thị tiếng Việt.",
    );
  }

  pdfMake.setFonts({
    Roboto: {
      normal: "Roboto-Regular.ttf",
      bold: "Roboto-Medium.ttf",
      italics: "Roboto-Italic.ttf",
      bolditalics: "Roboto-MediumItalic.ttf",
    },
  });
  pdfFontsInitialized = true;
};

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

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

interface SummaryData {
  totalRevenue: number;
  successCount: number;
  pendingCount: number;
  failedOrRefundedCount: number;
}

interface AdminTransactionsData {
  items: TransactionItem[];
  pagination: PaginationData;
  summary: SummaryData;
}

interface CustomerStat {
  email: string;
  name: string;
  revenue: number;
  orders: TransactionItem[];
}

interface ExportDetailItem {
  bookingCode: string;
  customerName: string;
  itemType: string;
  itemName: string;
  unitPrice: number | string;
  quantity: number;
  totalPrice: number | string;
  transactionDate: string;
}

const AdminTransactions: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<BookingDetail | null>(
    null,
  );
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasMore: false,
  });
  const [summary, setSummary] = useState<SummaryData>({
    totalRevenue: 0,
    successCount: 0,
    pendingCount: 0,
    failedOrRefundedCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [exportingType, setExportingType] = useState<"excel" | "pdf" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  // Export dialog state
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportDateMode, setExportDateMode] = useState<
    "all" | "day" | "month" | "year" | "custom"
  >("all");
  const [exportDay, setExportDay] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [exportMonth, setExportMonth] = useState(new Date().getMonth() + 1);
  const [exportYear, setExportYear] = useState(new Date().getFullYear());
  const [exportCustomFrom, setExportCustomFrom] = useState("");
  const [exportCustomTo, setExportCustomTo] = useState("");

  const getExportDateRange = (): { from: string; to: string } | null => {
    switch (exportDateMode) {
      case "day":
        return { from: exportDay, to: exportDay };
      case "month": {
        const firstDay = `${exportYear}-${String(exportMonth).padStart(2, "0")}-01`;
        const lastDay = new Date(exportYear, exportMonth, 0).getDate();
        return {
          from: firstDay,
          to: `${exportYear}-${String(exportMonth).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
        };
      }
      case "year":
        return { from: `${exportYear}-01-01`, to: `${exportYear}-12-31` };
      case "custom":
        if (exportCustomFrom && exportCustomTo)
          return { from: exportCustomFrom, to: exportCustomTo };
        if (exportCustomFrom)
          return { from: exportCustomFrom, to: "2099-12-31" };
        if (exportCustomTo) return { from: "2000-01-01", to: exportCustomTo };
        return null;
      default:
        return null;
    }
  };

  const getExportDateLabel = (): string => {
    switch (exportDateMode) {
      case "day":
        return new Date(exportDay).toLocaleDateString("vi-VN");
      case "month":
        return `Tháng ${exportMonth}/${exportYear}`;
      case "year":
        return `Năm ${exportYear}`;
      case "custom": {
        const parts: string[] = [];
        if (exportCustomFrom)
          parts.push(new Date(exportCustomFrom).toLocaleDateString("vi-VN"));
        if (exportCustomTo)
          parts.push(new Date(exportCustomTo).toLocaleDateString("vi-VN"));
        return parts.join(" - ") || "Tất cả";
      }
      default:
        return "Tất cả";
    }
  };

  // Stats view state
  const [showStats, setShowStats] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"day" | "month" | "year">("day");
  const [movieData, setMovieData] = useState<
    Array<{ title: string; tickets: number; revenue: number }>
  >([]);
  const [statsLoading, setStatsLoading] = useState(false);
  const [moviePage, setMoviePage] = useState(1);
  const [movieSearch, setMovieSearch] = useState("");
  const [movieSort, setMovieSort] = useState<
    "revenue-desc" | "revenue-asc" | "tickets-desc" | "tickets-asc"
  >("revenue-desc");
  const moviesPerPage = 10;
  const [paymentShare, setPaymentShare] = useState({
    cash: 0,
    transfer: 0,
    total: 0,
  });
  const [dayRevenueData, setDayRevenueData] = useState<
    Array<{ day: number; revenue: number }>
  >([]);
  const [monthRevenueData, setMonthRevenueData] = useState<
    Array<{ month: number; revenue: number }>
  >([]);
  const [yearRevenueData, setYearRevenueData] = useState<
    Array<{ year: number; revenue: number }>
  >([]);

  const [customerStats, setCustomerStats] = useState<CustomerStat[]>([]);
  const [customerSort, setCustomerSort] = useState<"desc" | "asc">("desc");
  const [selectedCustomerOrders, setSelectedCustomerOrders] = useState<
    TransactionItem[] | null
  >(null);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [fixingStatus, setFixingStatus] = useState<
    "confirm" | "cancel" | "refund" | null
  >(null);
  const [fixDialogOpen, setFixDialogOpen] = useState(false);
  const [fixTargetTransaction, setFixTargetTransaction] =
    useState<TransactionItem | null>(null);

  const handleFixStatus = async (action: "confirm" | "cancel") => {
    if (!selectedDetail || fixingStatus) return;
    const bookingId = selectedDetail.id;
    if (!bookingId) return;
    setFixingStatus(action);
    try {
      const endpoint =
        action === "confirm"
          ? API_ENDPOINTS.CONFIRM_BOOKING(bookingId)
          : API_ENDPOINTS.CANCEL_BOOKING(bookingId);
      await apiCall(endpoint, { method: "PUT" });
      // Reload detail and transaction list
      const res = await apiCall<{ success: boolean; data: BookingDetail }>(
        `${API_BASE_URL}/api/bookings/${bookingId}`,
      );
      if (res.success && res.data) setSelectedDetail(res.data);
      // Refresh list
      const params = buildQueryParams(page, limit);
      const listRes = await apiCall<ApiResponse<AdminTransactionsData>>(
        `${API_ENDPOINTS.ADMIN_TRANSACTIONS}?${params.toString()}`,
      );
      setTransactions(listRes.data.items || []);
      setPagination(listRes.data.pagination || pagination);
      setSummary(listRes.data.summary || summary);
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái:", err);
    } finally {
      setFixingStatus(null);
    }
  };

  const isShowtimeActive = (transaction: TransactionItem): boolean => {
    if (!transaction.showDate || !transaction.showTime) return false;
    const dateStr = `${transaction.showDate}T${transaction.showTime}`;
    const showDateTime = new Date(dateStr);
    return showDateTime > new Date();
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
      // Refresh list
      const params = buildQueryParams(page, limit);
      const listRes = await apiCall<ApiResponse<AdminTransactionsData>>(
        `${API_ENDPOINTS.ADMIN_TRANSACTIONS}?${params.toString()}`,
      );
      setTransactions(listRes.data.items || []);
      setPagination(listRes.data.pagination || pagination);
      setSummary(listRes.data.summary || summary);
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái:", err);
    } finally {
      setFixingStatus(null);
    }
  };

  const pieChartData = useMemo(
    () => [
      { name: "Tiền mặt", value: paymentShare.cash },
      { name: "Chuyển khoản", value: paymentShare.transfer },
    ],
    [paymentShare.cash, paymentShare.transfer],
  );

  const formatPiePercent = (value: number) => {
    const total = paymentShare.total || 0;
    if (!total) return "0%";
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  const buildQueryParams = useCallback(
    (nextPage = page, nextLimit = limit) => {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", String(nextLimit));

      if (searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      }

      if (filterStatus !== "all") {
        params.set("status", filterStatus);
      }

      if (paymentMethod !== "all") {
        params.set("payment_method", paymentMethod);
      }

      if (dateFrom) {
        params.set("date_from", dateFrom);
      }

      if (dateTo) {
        params.set("date_to", dateTo);
      }

      return params;
    },
    [searchQuery, filterStatus, paymentMethod, dateFrom, dateTo, page, limit],
  );

  useEffect(() => {
    const loadTransactions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const params = buildQueryParams(page, limit);

        const res = await apiCall<ApiResponse<AdminTransactionsData>>(
          `${API_ENDPOINTS.ADMIN_TRANSACTIONS}?${params.toString()}`,
        );

        setTransactions(res.data.items || []);
        setPagination(
          res.data.pagination || {
            total: 0,
            page,
            limit,
            totalPages: 1,
            hasMore: false,
          },
        );
        setSummary(
          res.data.summary || {
            totalRevenue: 0,
            successCount: 0,
            pendingCount: 0,
            failedOrRefundedCount: 0,
          },
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Không thể tải dữ liệu giao dịch";
        setError(message);
        setTransactions([]);
      } finally {
        setIsLoading(false);
      }
    };

    void loadTransactions();
  }, [page, limit, buildQueryParams]);

  const totalRevenue = useMemo(
    () => summary.totalRevenue || 0,
    [summary.totalRevenue],
  );

  const pageNumbers = useMemo(() => {
    const totalPages = pagination.totalPages || 1;
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    const numbers: number[] = [];
    for (let i = start; i <= end; i += 1) {
      numbers.push(i);
    }
    return numbers;
  }, [pagination.totalPages, page]);

  const getStatusBadge = (status: string) => {
    const configs = {
      success: {
        color: "bg-[#EAF6F1] text-[#348B6A] border-[#348B6A]/30",
        label: "Thành công",
        icon: CheckCircle,
      },
      pending: {
        color: "bg-[#FFF0E8] text-[#F56A2A] border-[#F56A2A]/30",
        label: "Đang xử lý",
        icon: Clock,
      },
      failed: {
        color: "bg-[#FBEDEF] text-[#C94F5D] border-[#C94F5D]/30",
        label: "Thất bại",
        icon: XCircle,
      },
      refunded: {
        color: "bg-[#F0F2F5] text-[#667085] border-[#E1E5EA]",
        label: "Đã hoàn tiền",
        icon: CreditCard,
      },
    };
    const config = configs[status as keyof typeof configs] ?? configs.pending;
    return (
      <Badge variant="outline" className={`${config.color} gap-1.5 px-2.5 py-0.5 rounded-full font-medium text-xs`}>
        <config.icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("vi-VN");
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("vi-VN");
  };

  const formatVND = (value: number): string =>
    `${Math.round(Number(value) || 0).toLocaleString("vi-VN")}đ`;

  const openDetail = async (transaction: TransactionItem) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      // Resolve bookingId: prefer explicit bookingId, fallback to numeric id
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
      const msg = err instanceof Error ? err.message : "Lỗi tải chi tiết";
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
        _error: msg,
      } as BookingDetail & { _error?: string });
    } finally {
      setDetailLoading(false);
    }
  };

  const getStatusLabel = (status: TransactionItem["status"]): string => {
    const labels: Record<TransactionItem["status"], string> = {
      success: "Thành công",
      pending: "Đang xử lý",
      failed: "Thất bại",
      refunded: "Đã hoàn tiền",
    };
    return labels[status] || status;
  };

  const isCashMethod = (method?: string) => {
    const normalized = String(method || "")
      .toLowerCase()
      .trim();
    return normalized.includes("cash") || normalized.includes("tiền mặt");
  };

  const fetchTransactionsForExport = async (
    overrideDateRange?: { from: string; to: string } | null,
  ): Promise<TransactionItem[]> => {
    const params = buildQueryParams(1, 5000);
    // Override date range for export if provided
    if (overrideDateRange) {
      params.set("date_from", overrideDateRange.from);
      params.set("date_to", overrideDateRange.to);
    }
    const res = await apiCall<ApiResponse<AdminTransactionsData>>(
      `${API_ENDPOINTS.ADMIN_TRANSACTIONS}?${params.toString()}`,
    );
    return res.data?.items || [];
  };

  const fetchTransactionDetailsForExport = async (
    overrideDateRange?: { from: string; to: string } | null,
  ): Promise<ExportDetailItem[]> => {
    const params = buildQueryParams(1, 5000);
    if (overrideDateRange) {
      params.set("date_from", overrideDateRange.from);
      params.set("date_to", overrideDateRange.to);
    }
    const res = await apiCall<{
      success: boolean;
      data: { items: ExportDetailItem[] };
    }>(
      `${API_ENDPOINTS.ADMIN_TRANSACTIONS}/export-details?${params.toString()}`,
    );
    return res.data?.items || [];
  };

  const fetchRevenueData = useCallback(async () => {
    setStatsLoading(true);
    try {
      const rows = await fetchTransactionsForExport();

      // Filter by selected month/year for day chart
      const filteredRows = rows.filter((row) => {
        if (!row.transactionDate) return false;
        const date = new Date(row.transactionDate);
        return (
          date.getMonth() + 1 === selectedMonth &&
          date.getFullYear() === selectedYear
        );
      });

      // Filter by selected year for month chart
      const yearRows = rows.filter((row) => {
        if (!row.transactionDate) return false;
        return new Date(row.transactionDate).getFullYear() === selectedYear;
      });

      // Group by movie
      const movieMap = new Map<string, { tickets: number; revenue: number }>();
      filteredRows.forEach((row) => {
        const key = row.movieTitle || "(Không rõ phim)";
        const current = movieMap.get(key) || { tickets: 0, revenue: 0 };
        current.tickets += Number(row.seatCount || 0);
        current.revenue += Number(row.amount || 0);
        movieMap.set(key, current);
      });

      const movies = Array.from(movieMap.entries())
        .map(([title, stats]) => ({ title, ...stats }))
        .sort((a, b) => {
          switch (movieSort) {
            case "revenue-desc":
              return b.revenue - a.revenue;
            case "revenue-asc":
              return a.revenue - b.revenue;
            case "tickets-desc":
              return b.tickets - a.tickets;
            case "tickets-asc":
              return a.tickets - b.tickets;
            default:
              return 0;
          }
        });

      setMovieData(movies);
      setMoviePage(1);

      // Top 5 Customers
      const customerMap = new Map<string, CustomerStat>();
      filteredRows.forEach((row) => {
        const key =
          row.customerEmail &&
          row.customerEmail !== "-" &&
          row.customerEmail !== "guest" &&
          row.customerEmail !== "Khách vãng lai"
            ? row.customerEmail
            : row.customerName || "Khách vãng lai";

        if (!customerMap.has(key)) {
          customerMap.set(key, {
            email: row.customerEmail || "",
            name: row.customerName || "Khách Vãng Lai",
            revenue: 0,
            orders: [],
          });
        }
        const curr = customerMap.get(key)!;
        curr.revenue += Number(row.amount || 0);
        curr.orders.push(row);
      });

      const topCustomers = Array.from(customerMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
      setCustomerStats(topCustomers);

      // Payment share for pie chart
      const total = filteredRows.length;
      const cash = filteredRows.filter((row) =>
        isCashMethod(row.paymentMethod),
      ).length;
      const transfer = Math.max(total - cash, 0);
      setPaymentShare({ cash, transfer, total });

      // Day revenue chart data (stop at last available day in month)
      const revenueByDay = new Map<number, number>();
      filteredRows.forEach((item) => {
        if (!item.transactionDate) return;
        const date = new Date(item.transactionDate);
        const day = date.getDate();
        revenueByDay.set(
          day,
          (revenueByDay.get(day) || 0) + Number(item.amount || 0),
        );
      });
      const daysWithData = Array.from(revenueByDay.keys()).sort(
        (a, b) => a - b,
      );
      const today = new Date();
      const isCurrentMonth =
        today.getFullYear() === selectedYear &&
        today.getMonth() + 1 === selectedMonth;
      const fallbackDay = isCurrentMonth ? today.getDate() : 0;
      const maxDay =
        daysWithData.length > 0
          ? daysWithData[daysWithData.length - 1]
          : fallbackDay;
      const dayPoints: Array<{ day: number; revenue: number }> = [];
      for (let i = 1; i <= Math.max(maxDay, 0); i += 1) {
        dayPoints.push({ day: i, revenue: revenueByDay.get(i) || 0 });
      }
      setDayRevenueData(dayPoints);

      // Month revenue chart data (12 months in selected year)
      const revenueByMonth = new Map<number, number>();
      yearRows.forEach((item) => {
        if (!item.transactionDate) return;
        const month = new Date(item.transactionDate).getMonth() + 1;
        revenueByMonth.set(
          month,
          (revenueByMonth.get(month) || 0) + Number(item.amount || 0),
        );
      });
      const monthPoints: Array<{ month: number; revenue: number }> = [];
      for (let i = 1; i <= 12; i += 1) {
        monthPoints.push({ month: i, revenue: revenueByMonth.get(i) || 0 });
      }
      setMonthRevenueData(monthPoints);

      // Year revenue chart (last 5 years, all rows)
      const revenueByYear = new Map<number, number>();
      rows.forEach((item) => {
        if (!item.transactionDate) return;
        const year = new Date(item.transactionDate).getFullYear();
        revenueByYear.set(
          year,
          (revenueByYear.get(year) || 0) + Number(item.amount || 0),
        );
      });
      const currentYear = new Date().getFullYear();
      const years = Array.from({ length: 5 }, (_, i) => currentYear - 4 + i);
      const yearPoints = years.map((year) => ({
        year,
        revenue: revenueByYear.get(year) || 0,
      }));
      setYearRevenueData(yearPoints);
    } finally {
      setStatsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear, chartType, movieSort]);

  useEffect(() => {
    if (showStats) {
      void fetchRevenueData();
    }
  }, [showStats, fetchRevenueData]);

  const exportTransactionsExcel = async () => {
    if (exportingType) return;

    setExportingType("excel");
    setExportDialogOpen(false);
    try {
      const dateRange = getExportDateRange();
      const rows = await fetchTransactionsForExport(dateRange);
      if (rows.length === 0) {
        setExportingType(null);
        return;
      }
      const detailRows = rows.map((transaction, index) => ({
        STT: index + 1,
        "Mã đặt vé": transaction.bookingCode,
        "Khách hàng": transaction.customerName,
        Email: transaction.customerEmail,
        Phim: transaction.movieTitle,
        Rạp: transaction.cinemaName,
        "Ngày chiếu": transaction.showDate
          ? formatDate(transaction.showDate)
          : "-",
        "Giờ chiếu": transaction.showTime || "-",
        "Số ghế": transaction.seatCount,
        "Số tiền": formatVND(Number(transaction.amount || 0)),
        "Phương thức TT": transaction.paymentMethod,
        "Trạng thái": getStatusLabel(transaction.status),
        "Thời gian giao dịch": transaction.transactionDate
          ? formatDateTime(transaction.transactionDate)
          : "-",
      }));

      const workbook = XLSX.utils.book_new();

      // Sheet tiêu đề với thông tin khoảng thời gian
      const headerInfo = [
        {
          "Thông tin": "Báo cáo giao dịch",
          "Giá trị": `Ngày xuất: ${new Date().toLocaleString("vi-VN")}`,
        },
        { "Thông tin": "Khoảng thời gian", "Giá trị": getExportDateLabel() },
        {
          "Thông tin": "Tổng giao dịch",
          "Giá trị": `${rows.length} giao dịch`,
        },
        {
          "Thông tin": "Tổng doanh thu",
          "Giá trị": formatVND(
            rows.reduce((s, r) => s + Number(r.amount || 0), 0),
          ),
        },
      ];
      const summarySheet = XLSX.utils.json_to_sheet(headerInfo);
      summarySheet["!cols"] = [{ wch: 24 }, { wch: 40 }];
      XLSX.utils.book_append_sheet(workbook, summarySheet, "TomTat");

      const detailSheet = XLSX.utils.json_to_sheet(detailRows);
      detailSheet["!cols"] = [
        { wch: 6 },
        { wch: 16 },
        { wch: 22 },
        { wch: 28 },
        { wch: 32 },
        { wch: 24 },
        { wch: 14 },
        { wch: 10 },
        { wch: 10 },
        { wch: 14 },
        { wch: 14 },
        { wch: 16 },
        { wch: 24 },
      ];
      XLSX.utils.book_append_sheet(workbook, detailSheet, "GiaoDich");

      // Sheet 2: Chi tiết giao dịch (Vé + Bắp nước)
      const detailsArray = await fetchTransactionDetailsForExport(dateRange);
      const itemDetailRows = detailsArray.map((item, index) => ({
        STT: index + 1,
        "Mã đặt vé": item.bookingCode,
        "Khách hàng": item.customerName,
        Loại: item.itemType,
        "Sản phẩm": item.itemName,
        "Đơn giá": formatVND(Number(item.unitPrice || 0)),
        "Số lượng": item.quantity,
        "Thành tiền": formatVND(Number(item.totalPrice || 0)),
        "Thời gian giao dịch":
          item.transactionDate && item.transactionDate !== "-"
            ? formatDateTime(item.transactionDate)
            : "-",
      }));

      const itemDetailSheet = XLSX.utils.json_to_sheet(itemDetailRows);
      itemDetailSheet["!cols"] = [
        { wch: 6 },
        { wch: 16 },
        { wch: 22 },
        { wch: 12 },
        { wch: 26 },
        { wch: 14 },
        { wch: 10 },
        { wch: 14 },
        { wch: 22 },
      ];
      XLSX.utils.book_append_sheet(
        workbook,
        itemDetailSheet,
        "ChiTietGiaoDich",
      );

      const exportDate = new Date().toISOString().slice(0, 10);
      const fileSuffix =
        exportDateMode !== "all"
          ? `-${exportDateMode}-${getExportDateLabel().replace(/[\s/]/g, "-")}`
          : "";
      XLSX.writeFile(workbook, `giao-dich${fileSuffix}-${exportDate}.xlsx`);
    } finally {
      setExportingType(null);
    }
  };

  const exportRevenueReportPdf = async () => {
    if (exportingType) return;

    setExportingType("pdf");
    setExportDialogOpen(false);
    try {
      const dateRange = getExportDateRange();
      const rows = await fetchTransactionsForExport(dateRange);
      if (rows.length === 0) {
        setExportingType(null);
        return;
      }

      ensurePdfMakeReady();

      const monthRows = rows.filter((row) => {
        if (!row.transactionDate) return false;
        const date = new Date(row.transactionDate);
        return (
          date.getMonth() + 1 === selectedMonth &&
          date.getFullYear() === selectedYear
        );
      });

      const yearRows = rows.filter((row) => {
        if (!row.transactionDate) return false;
        return new Date(row.transactionDate).getFullYear() === selectedYear;
      });

      const totalTransactions = rows.length;
      const totalRevenueAmount = rows.reduce(
        (sum, row) => sum + Number(row.amount || 0),
        0,
      );

      const cashCount = monthRows.filter((row) =>
        isCashMethod(row.paymentMethod),
      ).length;
      const transferCount = Math.max(monthRows.length - cashCount, 0);

      const movieMap = new Map<string, { tickets: number; revenue: number }>();
      rows.forEach((row) => {
        const key = row.movieTitle || "(Khong ro phim)";
        const current = movieMap.get(key) || { tickets: 0, revenue: 0 };
        current.tickets += Number(row.seatCount || 0);
        current.revenue += Number(row.amount || 0);
        movieMap.set(key, current);
      });

      const topMovies = Array.from(movieMap.entries())
        .map(([movie, stats]) => ({ movie, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

      // Build chart data
      const dayPoints = (() => {
        const revenueByDay = new Map<number, number>();
        monthRows.forEach((item) => {
          if (!item.transactionDate) return;
          const d = new Date(item.transactionDate).getDate();
          revenueByDay.set(
            d,
            (revenueByDay.get(d) || 0) + Number(item.amount || 0),
          );
        });
        const today = new Date();
        const isCurrentMonth =
          today.getFullYear() === selectedYear &&
          today.getMonth() + 1 === selectedMonth;
        const maxDay = Math.max(
          revenueByDay.size > 0 ? Math.max(...revenueByDay.keys()) : 0,
          isCurrentMonth ? today.getDate() : 0,
        );
        const pts: Array<{ label: string; value: number }> = [];
        for (let i = 1; i <= Math.max(maxDay, 1); i += 1) {
          pts.push({ label: String(i), value: revenueByDay.get(i) || 0 });
        }
        return pts;
      })();

      const monthPoints: Array<{ label: string; value: number }> = (() => {
        const revenueByMonth = new Map<number, number>();
        yearRows.forEach((item) => {
          if (!item.transactionDate) return;
          const m = new Date(item.transactionDate).getMonth() + 1;
          revenueByMonth.set(
            m,
            (revenueByMonth.get(m) || 0) + Number(item.amount || 0),
          );
        });
        const pts: Array<{ label: string; value: number }> = [];
        for (let i = 1; i <= 12; i += 1) {
          pts.push({ label: `T${i}`, value: revenueByMonth.get(i) || 0 });
        }
        return pts;
      })();

      const yearPoints: Array<{ label: string; value: number }> = (() => {
        const revenueByYear = new Map<number, number>();
        rows.forEach((item) => {
          if (!item.transactionDate) return;
          const y = new Date(item.transactionDate).getFullYear();
          revenueByYear.set(
            y,
            (revenueByYear.get(y) || 0) + Number(item.amount || 0),
          );
        });
        const currentYear = new Date().getFullYear();
        const years = Array.from({ length: 5 }, (_, i) => currentYear - 4 + i);
        return years.map((y) => ({
          label: String(y),
          value: revenueByYear.get(y) || 0,
        }));
      })();

      const formatNumber = (value: number) =>
        Math.round(Number(value) || 0).toLocaleString("vi-VN");
      const toPercent = (part: number, total: number) =>
        total > 0 ? `${((part / total) * 100).toFixed(1)}%` : "0%";

      const buildMetricCard = (
        label: string,
        value: string,
        hint?: string,
        fillColor = "#eef2ff",
      ) => {
        const stack: Content[] = [
          { text: label.toUpperCase(), style: "metricLabel" },
          { text: value, style: "metricValue" },
        ];
        if (hint) {
          stack.push({ text: hint, style: "metricHint" });
        }
        return {
          table: {
            widths: ["*"],
            body: [
              [
                {
                  stack,
                  border: [false, false, false, false],
                  fillColor,
                },
              ],
            ],
          },
          layout: {
            hLineWidth: () => 0,
            vLineWidth: () => 0,
            paddingLeft: () => 14,
            paddingRight: () => 14,
            paddingTop: () => 12,
            paddingBottom: () => 12,
          },
        };
      };

      const monthRevenue = monthRows.reduce(
        (sum, row) => sum + Number(row.amount || 0),
        0,
      );
      const monthTickets = monthRows.reduce(
        (sum, row) => sum + Number(row.seatCount || 0),
        0,
      );
      const avgOrderValue = totalTransactions
        ? totalRevenueAmount / totalTransactions
        : 0;

      const statusCounters = {
        success: rows.filter((row) => row.status === "success").length,
        pending: rows.filter((row) => row.status === "pending").length,
        failed: rows.filter((row) => row.status === "failed").length,
        refunded: rows.filter((row) => row.status === "refunded").length,
      };

      const paymentTableBody: PdfTableCell[][] = [
        [
          { text: "Hình thức", style: "tableHeader" },
          { text: "Số giao dịch", style: "tableHeader", alignment: "right" },
          { text: "Tỷ lệ", style: "tableHeader", alignment: "right" },
        ],
        [
          { text: "Tiền mặt", style: "tableCell" },
          {
            text: formatNumber(cashCount),
            style: "tableCell",
            alignment: "right",
          },
          {
            text: toPercent(cashCount, monthRows.length),
            style: "tableCell",
            alignment: "right",
          },
        ],
        [
          { text: "Chuyển khoản", style: "tableCell" },
          {
            text: formatNumber(transferCount),
            style: "tableCell",
            alignment: "right",
          },
          {
            text: toPercent(transferCount, monthRows.length),
            style: "tableCell",
            alignment: "right",
          },
        ],
      ] as unknown as PdfTableCell[][];

      const statusTableBody: PdfTableCell[][] = [
        [
          { text: "Trạng thái", style: "tableHeader" },
          { text: "Số lượng", style: "tableHeader", alignment: "right" },
          { text: "Tỷ lệ", style: "tableHeader", alignment: "right" },
        ],
        ...Object.entries(statusCounters).map(([key, value]) => [
          {
            text: getStatusLabel(key as TransactionItem["status"]),
            style: "tableCell",
          },
          { text: formatNumber(value), style: "tableCell", alignment: "right" },
          {
            text: toPercent(value, totalTransactions),
            style: "tableCell",
            alignment: "right",
          },
        ]),
      ] as unknown as PdfTableCell[][];

      const movieTableBody: PdfTableCell[][] = [
        [
          { text: "Hạng", style: "tableHeader", alignment: "center" },
          { text: "Phim", style: "tableHeader" },
          { text: "Vé bán", style: "tableHeader", alignment: "right" },
          { text: "Doanh thu", style: "tableHeader", alignment: "right" },
        ],
        ...topMovies.map((item, index) => [
          { text: `#${index + 1}`, style: "tableCell", alignment: "center" },
          { text: item.movie, style: "tableCell" },
          {
            text: formatNumber(item.tickets),
            style: "tableCell",
            alignment: "right",
          },
          {
            text: formatVND(item.revenue),
            style: "tableCell",
            alignment: "right",
          },
        ]),
      ] as unknown as PdfTableCell[][];

      if (topMovies.length === 0) {
        movieTableBody.push([
          {
            text: "Chưa có dữ liệu về phim bán chạy trong giai đoạn này",
            colSpan: 4,
            alignment: "center",
            style: "tableCellMuted",
          },
          {},
          {},
          {},
        ]);
      }

      const bestDayPoint = dayPoints.reduce(
        (best, current) => (current.value > best.value ? current : best),
        dayPoints[0] ?? { label: "", value: 0 },
      );
      const bestMonthPoint = monthPoints.reduce(
        (best, current) => (current.value > best.value ? current : best),
        monthPoints[0],
      );
      const bestYearPoint = yearPoints.reduce(
        (best, current) => (current.value > best.value ? current : best),
        yearPoints[0],
      );
      const monthLabelText = bestMonthPoint.label.startsWith("T")
        ? `Tháng ${bestMonthPoint.label.slice(1)}`
        : bestMonthPoint.label;

      const highlightItems = [
        bestDayPoint.value > 0
          ? `Ngày ${bestDayPoint.label}/${selectedMonth} dẫn đầu với ${formatVND(bestDayPoint.value)} doanh thu.`
          : `Chưa có dữ liệu doanh thu theo ngày cho tháng ${selectedMonth}.`,
        bestMonthPoint.value > 0
          ? `${monthLabelText} là tháng có doanh thu cao nhất năm ${selectedYear} với ${formatVND(bestMonthPoint.value)}.`
          : `Chưa có dữ liệu doanh thu theo tháng cho năm ${selectedYear}.`,
        bestYearPoint.value > 0
          ? `Năm ${bestYearPoint.label} đạt ${formatVND(bestYearPoint.value)} tổng doanh thu.`
          : "Chưa có dữ liệu doanh thu theo năm.",
        topMovies.length > 0
          ? `${topMovies[0].movie} dẫn đầu với ${formatNumber(topMovies[0].tickets)} vé (${formatVND(topMovies[0].revenue)}).`
          : "Chưa ghi nhận phim bán chạy trong giai đoạn này.",
        `Tỷ trọng thanh toán: ${toPercent(cashCount, monthRows.length)} tiền mặt • ${toPercent(transferCount, monthRows.length)} chuyển khoản.`,
        `Giá trị trung bình mỗi giao dịch: ${formatVND(avgOrderValue)}.`,
      ];

      const metricBlocks = [
        buildMetricCard(
          "Tổng doanh thu",
          formatVND(totalRevenueAmount),
          `${formatNumber(totalTransactions)} giao dịch`,
          "#eef2ff",
        ),
        buildMetricCard(
          `Doanh thu tháng ${selectedMonth}`,
          formatVND(monthRevenue),
          `${formatNumber(monthRows.length)} giao dịch trong tháng`,
          "#ecfdf5",
        ),
        buildMetricCard(
          "Giá trị TB/giao dịch",
          formatVND(avgOrderValue),
          "Trên toàn bộ dữ liệu",
          "#fff7ed",
        ),
        buildMetricCard(
          "Số vé tháng",
          formatNumber(monthTickets),
          `${formatNumber(movieMap.size)} phim đang được thống kê`,
          "#fdf2f8",
        ),
      ];

      const metricRows: Content[] = [];
      for (let i = 0; i < metricBlocks.length; i += 2) {
        metricRows.push({
          columns: metricBlocks.slice(i, i + 2),
          columnGap: 14,
          margin: [0, i === 0 ? 16 : 8, 0, 0],
        } as unknown as Content);
      }

      const exportDate = new Date().toISOString().slice(0, 10);
      const exportDateLabel = getExportDateLabel();
      const docDefinition: TDocumentDefinitions = {
        info: {
          title: `Báo cáo doanh thu ${exportDateLabel} - ${exportDate}`,
          subject: "Báo cáo doanh thu giao dịch",
        },
        pageMargins: [40, 50, 40, 60],
        defaultStyle: {
          font: "Roboto",
          fontSize: 11,
          color: "#0f172a",
        },
        content: [
          { text: "BÁO CÁO DOANH THU GIAO DỊCH", style: "header" },
          {
            text: `Khoảng thời gian: ${exportDateLabel}`,
            style: "meta",
          },
          {
            text: `Phạm vi: Tháng ${selectedMonth}/${selectedYear} • Tổng dữ liệu: ${formatNumber(totalTransactions)} giao dịch`,
            style: "meta",
          },
          {
            text: `Ngày xuất: ${new Date().toLocaleString("vi-VN")}`,
            style: "meta",
            margin: [0, 0, 0, 20],
          },
          ...metricRows,
          { text: "Chi tiết thanh toán", style: "sectionTitle" },
          {
            table: {
              widths: ["*", "auto", "auto"],
              body: paymentTableBody,
            },
            layout: {
              fillColor: (rowIndex: number) => {
                if (rowIndex === 0) return "#0f172a";
                return rowIndex % 2 === 0 ? "#ffffff" : "#f9fafb";
              },
              hLineWidth: (rowIndex: number) => (rowIndex === 0 ? 0 : 0.5),
              vLineWidth: () => 0,
              hLineColor: () => "#e5e7eb",
              paddingLeft: () => 10,
              paddingRight: () => 10,
              paddingTop: () => 6,
              paddingBottom: () => 6,
            },
          },
          { text: "Tình trạng giao dịch", style: "sectionTitle" },
          {
            table: {
              widths: ["*", "auto", "auto"],
              body: statusTableBody,
            },
            layout: {
              fillColor: (rowIndex: number) => {
                if (rowIndex === 0) return "#0f172a";
                return rowIndex % 2 === 0 ? "#ffffff" : "#f9fafb";
              },
              hLineWidth: (rowIndex: number) => (rowIndex === 0 ? 0 : 0.5),
              vLineWidth: () => 0,
              hLineColor: () => "#e5e7eb",
              paddingLeft: () => 10,
              paddingRight: () => 10,
              paddingTop: () => 6,
              paddingBottom: () => 6,
            },
          },
          { text: "Top 10 phim bán chạy", style: "sectionTitle" },
          {
            table: {
              widths: ["auto", "*", "auto", "auto"],
              body: movieTableBody,
            },
            layout: {
              fillColor: (rowIndex: number) => {
                if (rowIndex === 0) return "#0f172a";
                return rowIndex % 2 === 0 ? "#ffffff" : "#f8fafc";
              },
              hLineWidth: (rowIndex: number) => (rowIndex === 0 ? 0 : 0.5),
              vLineWidth: () => 0,
              hLineColor: () => "#e5e7eb",
              paddingLeft: () => 10,
              paddingRight: () => 10,
              paddingTop: () => 6,
              paddingBottom: () => 6,
            },
          },
          { text: "Điểm nhấn nổi bật", style: "sectionTitle" },
          {
            ul: highlightItems,
            style: "bulletList",
          },
        ],
        styles: {
          header: {
            fontSize: 20,
            bold: true,
            alignment: "center",
            color: "#111827",
          },
          meta: { fontSize: 11, color: "#4b5563", alignment: "center" },
          sectionTitle: {
            fontSize: 14,
            bold: true,
            color: "#111827",
            margin: [0, 24, 0, 10],
          },
          metricLabel: { fontSize: 10, color: "#6b7280" },
          metricValue: {
            fontSize: 18,
            bold: true,
            color: "#111827",
            margin: [0, 4, 0, 2],
          },
          metricHint: { fontSize: 10, color: "#4b5563" },
          tableHeader: { color: "#ffffff", bold: true },
          tableCell: { fontSize: 11, color: "#0f172a" },
          tableCellMuted: { fontSize: 11, color: "#6b7280" },
          bulletList: { margin: [0, 4, 0, 0] },
        },
      };

      const pdfSuffix =
        exportDateMode !== "all"
          ? `-${exportDateMode}-${exportDateLabel.replace(/[\s/]/g, "-")}`
          : "";
      pdfMake
        .createPdf(docDefinition)
        .download(`bao-cao-doanh-thu${pdfSuffix}-${exportDate}.pdf`);
    } finally {
      setExportingType(null);
    }
  };

  const filteredMovies = useMemo(() => {
    return movieData.filter((movie) =>
      movie.title.toLowerCase().includes(movieSearch.toLowerCase()),
    );
  }, [movieData, movieSearch]);

  const paginatedMovies = useMemo(() => {
    const start = (moviePage - 1) * moviesPerPage;
    return filteredMovies.slice(start, start + moviesPerPage);
  }, [filteredMovies, moviePage]);

  const totalMoviePages = Math.ceil(filteredMovies.length / moviesPerPage);

  const getRevenueStats = (rows: TransactionItem[]) => {
    const total = rows.length;
    const cashCount = rows.filter((row) =>
      isCashMethod(row.paymentMethod),
    ).length;
    const transferCount = Math.max(total - cashCount, 0);
    const totalRevenue = rows.reduce(
      (sum, row) => sum + Number(row.amount || 0),
      0,
    );

    return { total, cashCount, transferCount, totalRevenue };
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1600px] mx-auto text-[#172033]">
      {/* Header */}
      <InternalPageHeader
        badgeText="Sổ Nhật Ký Thanh Toán & Đối Soát"
        badgeIcon={<CreditCard className="w-3.5 h-3.5 text-[#F56A2A]" />}
        title="Quản Lý Giao Dịch"
        subtitle="Theo dõi, đối soát và quản lý giao dịch thanh toán toàn hệ thống"
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              className={`gap-2 rounded-xl transition-all h-11 px-4 text-xs font-semibold ${
                showStats
                  ? "bg-[#F56A2A] hover:bg-[#E05316] text-white shadow-sm"
                  : "bg-white hover:bg-[#F5F6F8] text-[#172033] border border-[#E1E5EA]"
              }`}
              onClick={() => {
                setShowStats(!showStats);
                setMoviePage(1);
              }}
            >
              <BarChart className="w-4 h-4 text-[#5577A5]" />
              {showStats ? "Danh Sách Giao Dịch" : "Thống Kê Doanh Thu"}
            </Button>
            <Button
              className="gap-2 rounded-xl bg-[#348B6A] hover:bg-[#2C7459] text-white h-11 px-5 text-xs font-semibold shadow-sm"
              onClick={() => setExportDialogOpen(true)}
              disabled={isLoading || exportingType !== null}
            >
              <Download className="w-4 h-4" />
              {exportingType ? "Đang xuất..." : "Xuất File Báo Cáo"}
            </Button>
          </div>
        }
      />

      {/* Stats Cards */}
      {!showStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InternalStatCard
            label="Tổng Doanh Thu"
            value={`${totalRevenue.toLocaleString("vi-VN")}đ`}
            subtext="Tất cả nguồn giao dịch"
            icon={<CreditCard className="w-5 h-5 text-[#F56A2A]" />}
            iconBg="bg-[#FFF0E8]"
            iconBorder="border-[#F56A2A]/30"
            accent="brand"
          />
          <InternalStatCard
            label="Giao Dịch Thành Công"
            value={summary.successCount}
            subtext="Thanh toán hoàn tất"
            icon={<CheckCircle className="w-5 h-5 text-[#348B6A]" />}
            iconBg="bg-[#EAF6F1]"
            iconBorder="border-[#348B6A]/30"
            accent="green"
          />
          <InternalStatCard
            label="Đang Xử Lý (Pending)"
            value={summary.pendingCount}
            subtext="Chờ cổng thanh toán xác nhận"
            icon={<Clock className="w-5 h-5 text-[#5577A5]" />}
            iconBg="bg-[#EDF3F9]"
            iconBorder="border-[#5577A5]/30"
            accent="blue"
          />
          <InternalStatCard
            label="Thất Bại / Đã Hoàn"
            value={summary.failedOrRefundedCount}
            subtext="Hủy hoặc hoàn tiền"
            icon={<XCircle className="w-5 h-5 text-[#C94F5D]" />}
            iconBg="bg-[#FBEDEF]"
            iconBorder="border-[#C94F5D]/30"
            accent="red"
          />
        </div>
      )}

      {/* Stats View */}
      {showStats && (
        <div className="space-y-6">
          {statsLoading ? (
            <div className="rounded-2xl bg-white border border-[#E1E5EA] p-12 text-center shadow-sm flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#F56A2A]" />
              <p className="text-sm text-[#667085]">Đang đồng bộ dữ liệu thống kê...</p>
            </div>
          ) : (
            <>
              {/* Month/Year Selection */}
              <div className="rounded-2xl bg-white border border-[#E1E5EA] p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-[#667085] uppercase tracking-wider">Tháng:</label>
                      <Select
                        value={String(selectedMonth)}
                        onValueChange={(value) =>
                          setSelectedMonth(Number(value))
                        }
                      >
                        <SelectTrigger className="w-32 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                          {Array.from({ length: 12 }, (_, i) => i + 1).map(
                            (month) => (
                              <SelectItem key={month} value={String(month)}>
                                Tháng {month}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-[#667085] uppercase tracking-wider">Năm:</label>
                      <Select
                        value={String(selectedYear)}
                        onValueChange={(value) =>
                          setSelectedYear(Number(value))
                        }
                      >
                        <SelectTrigger className="w-32 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                          {Array.from(
                            { length: 5 },
                            (_, i) => new Date().getFullYear() - 2 + i,
                          ).map((year) => (
                            <SelectItem key={year} value={String(year)}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-[#FAFAFB] p-1 rounded-xl border border-[#E1E5EA]">
                    <Button
                      variant={chartType === "day" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setChartType("day")}
                      className={`gap-1.5 rounded-lg text-xs font-medium transition-all ${
                        chartType === "day"
                          ? "bg-[#F56A2A] hover:bg-[#E05316] text-white shadow-sm"
                          : "text-[#667085] hover:text-[#172033] hover:bg-white"
                      }`}
                    >
                      <LineChartIcon className="w-3.5 h-3.5" />
                      Theo Ngày
                    </Button>
                    <Button
                      variant={chartType === "month" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setChartType("month")}
                      className={`gap-1.5 rounded-lg text-xs font-medium transition-all ${
                        chartType === "month"
                          ? "bg-[#F56A2A] hover:bg-[#E05316] text-white shadow-sm"
                          : "text-[#667085] hover:text-[#172033] hover:bg-white"
                      }`}
                    >
                      <BarChart className="w-3.5 h-3.5" />
                      Theo Tháng
                    </Button>
                    <Button
                      variant={chartType === "year" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setChartType("year")}
                      className={`gap-1.5 rounded-lg text-xs font-medium transition-all ${
                        chartType === "year"
                          ? "bg-[#F56A2A] hover:bg-[#E05316] text-white shadow-sm"
                          : "text-[#667085] hover:text-[#172033] hover:bg-white"
                      }`}
                    >
                      <BarChart className="w-3.5 h-3.5" />
                      Theo Năm
                    </Button>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-white border border-[#E1E5EA] p-6 shadow-sm flex flex-col">
                  <h3 className="text-base font-bold text-[#172033] mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#348B6A]" />
                    Tỷ Lệ Phương Thức Thanh Toán
                  </h3>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieChartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={65}
                          outerRadius={100}
                          paddingAngle={4}
                          label={({ percent }) =>
                            `${(percent * 100).toFixed(1)}%`
                          }
                        >
                          <Cell fill="#348B6A" />
                          <Cell fill="#F56A2A" />
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#E1E5EA",
                            borderRadius: "12px",
                            color: "#172033",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                          }}
                          formatter={(value: number) =>
                            formatPiePercent(Number(value))
                          }
                        />
                        <Legend
                          verticalAlign="middle"
                          align="right"
                          layout="vertical"
                          wrapperStyle={{ color: "#667085", fontSize: "12px" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E1E5EA] p-6 shadow-sm flex flex-col">
                  <h3 className="text-base font-bold text-[#172033] mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F56A2A]" />
                    Biểu Đồ Doanh Thu{" "}
                    {chartType === "day"
                      ? "Theo Ngày"
                      : chartType === "month"
                        ? "Theo Tháng"
                        : "Theo Năm"}
                  </h3>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === "day" ? (
                        <LineChart
                          data={dayRevenueData}
                          margin={{ top: 16, right: 16, left: 8, bottom: 8 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E1E5EA"
                          />
                          <XAxis dataKey="day" stroke="#CCD3DC" tick={{ fill: "#667085", fontSize: 11 }} />
                          <YAxis
                            stroke="#CCD3DC"
                            tick={{ fill: "#667085", fontSize: 11 }}
                            tickFormatter={(v) => `${(v / 1000).toLocaleString("vi-VN")}k`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#FFFFFF",
                              borderColor: "#E1E5EA",
                              borderRadius: "12px",
                              color: "#172033",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            }}
                            labelFormatter={(label) => `Ngày ${label}`}
                            formatter={(value: number) => [
                              `${value.toLocaleString("vi-VN")}đ`,
                              "Doanh thu",
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#F56A2A"
                            strokeWidth={3}
                            dot={{ r: 4, fill: "#F56A2A" }}
                            activeDot={{ r: 6, fill: "#fff", stroke: "#F56A2A", strokeWidth: 2 }}
                          />
                        </LineChart>
                      ) : chartType === "month" ? (
                        <LineChart
                          data={monthRevenueData}
                          margin={{ top: 16, right: 16, left: 8, bottom: 8 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E1E5EA"
                          />
                          <XAxis dataKey="month" stroke="#CCD3DC" tick={{ fill: "#667085", fontSize: 11 }} />
                          <YAxis
                            stroke="#CCD3DC"
                            tick={{ fill: "#667085", fontSize: 11 }}
                            tickFormatter={(v) => `${(v / 1000000).toLocaleString("vi-VN")}tr`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#FFFFFF",
                              borderColor: "#E1E5EA",
                              borderRadius: "12px",
                              color: "#172033",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            }}
                            labelFormatter={(label) => `Tháng ${label}`}
                            formatter={(value: number) => [
                              `${value.toLocaleString("vi-VN")}đ`,
                              "Doanh thu",
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#5577A5"
                            strokeWidth={3}
                            dot={{ r: 4, fill: "#5577A5" }}
                            activeDot={{ r: 6, fill: "#fff", stroke: "#5577A5", strokeWidth: 2 }}
                          />
                        </LineChart>
                      ) : (
                        <LineChart
                          data={yearRevenueData}
                          margin={{ top: 16, right: 16, left: 8, bottom: 8 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E1E5EA"
                          />
                          <XAxis dataKey="year" stroke="#CCD3DC" tick={{ fill: "#667085", fontSize: 11 }} />
                          <YAxis
                            stroke="#CCD3DC"
                            tick={{ fill: "#667085", fontSize: 11 }}
                            tickFormatter={(v) => `${(v / 1000000).toLocaleString("vi-VN")}tr`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#FFFFFF",
                              borderColor: "#E1E5EA",
                              borderRadius: "12px",
                              color: "#172033",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            }}
                            labelFormatter={(label) => `Năm ${label}`}
                            formatter={(value: number) => [
                              `${value.toLocaleString("vi-VN")}đ`,
                              "Doanh thu",
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#348B6A"
                            strokeWidth={3}
                            dot={{ r: 4, fill: "#348B6A" }}
                            activeDot={{ r: 6, fill: "#fff", stroke: "#348B6A", strokeWidth: 2 }}
                          />
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Movie Revenue Table */}
              <div className="rounded-2xl bg-white border border-[#E1E5EA] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h3 className="text-base font-bold text-[#172033] flex items-center gap-2">
                    <Film className="w-5 h-5 text-[#F56A2A]" />
                    Doanh Thu Theo Phim
                  </h3>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3]" />
                      <Input
                        placeholder="Tìm tên phim..."
                        value={movieSearch}
                        onChange={(e) => {
                          setMovieSearch(e.target.value);
                          setMoviePage(1);
                        }}
                        className="pl-9 bg-white border-[#E1E5EA] text-[#172033] placeholder:text-[#98A2B3] rounded-xl"
                      />
                    </div>
                    <Select
                      value={movieSort}
                      onValueChange={(value) =>
                        setMovieSort(
                          value as
                            | "revenue-desc"
                            | "revenue-asc"
                            | "tickets-desc"
                            | "tickets-asc",
                        )
                      }
                    >
                      <SelectTrigger className="w-full sm:w-48 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                        <SelectValue placeholder="Sắp xếp" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                        <SelectItem value="revenue-desc">
                          Doanh Thu Cao Nhất
                        </SelectItem>
                        <SelectItem value="revenue-asc">
                          Doanh Thu Thấp Nhất
                        </SelectItem>
                        <SelectItem value="tickets-desc">
                          Vé Bán Chạy Nhất
                        </SelectItem>
                        <SelectItem value="tickets-asc">
                          Vé Bán Ít Nhất
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E1E5EA] overflow-hidden bg-white">
                  <Table>
                    <TableHeader className="bg-[#FAFAFB]">
                      <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                        <TableHead className="text-[#667085] font-semibold text-xs uppercase tracking-wider pl-4">Phim</TableHead>
                        <TableHead className="text-right text-[#667085] font-semibold text-xs uppercase tracking-wider">Vé Bán</TableHead>
                        <TableHead className="text-right text-[#667085] font-semibold text-xs uppercase tracking-wider pr-4">Doanh Thu</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedMovies.length === 0 ? (
                        <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                          <TableCell
                            colSpan={3}
                            className="text-center py-8 text-[#667085]"
                          >
                            Không tìm thấy phim
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedMovies.map((movie) => (
                          <TableRow key={movie.title} className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8] transition-colors">
                            <TableCell className="font-semibold text-[#172033] pl-4">
                              {movie.title}
                            </TableCell>
                            <TableCell className="text-right text-[#667085] font-medium">
                              {movie.tickets}
                            </TableCell>
                            <TableCell className="text-right font-bold text-[#F56A2A] pr-4">
                              {movie.revenue.toLocaleString("vi-VN")}đ
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {filteredMovies.length > 0 && (
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-xs text-[#667085]">
                      Hiển thị {(moviePage - 1) * moviesPerPage + 1} -
                      {Math.min(
                        moviePage * moviesPerPage,
                        filteredMovies.length,
                      )}{" "}
                      / {filteredMovies.length} phim
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={moviePage <= 1}
                        onClick={() =>
                          setMoviePage((prev) => Math.max(1, prev - 1))
                        }
                        className="rounded-lg border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033] text-xs h-8"
                      >
                        Trước
                      </Button>

                      {Array.from(
                        { length: totalMoviePages },
                        (_, i) => i + 1,
                      )
                        .filter(
                          (num) =>
                            num === 1 ||
                            num === totalMoviePages ||
                            Math.abs(num - moviePage) <= 1,
                        )
                        .map((num, idx, arr) => (
                          <React.Fragment key={num}>
                            {idx > 0 && arr[idx - 1] !== num - 1 && (
                              <span className="text-[#98A2B3] px-1">
                                ...
                              </span>
                            )}
                            <Button
                              size="sm"
                              variant={
                                num === moviePage ? "default" : "outline"
                              }
                              onClick={() => setMoviePage(num)}
                              className={`rounded-lg h-8 min-w-[32px] px-2 text-xs font-semibold ${
                                num === moviePage
                                  ? "bg-[#F56A2A] text-white hover:bg-[#E05316] border-transparent shadow-sm"
                                  : "border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033]"
                              }`}
                            >
                              {num}
                            </Button>
                          </React.Fragment>
                        ))}

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={moviePage >= totalMoviePages}
                        onClick={() =>
                          setMoviePage((prev) =>
                            Math.min(totalMoviePages, prev + 1),
                          )
                        }
                        className="rounded-lg border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033] text-xs h-8"
                      >
                        Sau
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Top 5 Customers Card */}
              <div className="rounded-2xl bg-white border border-[#E1E5EA] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <h3 className="text-base font-bold text-[#172033] flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#348B6A]" />
                    Top Khách Hàng Tiêu Biểu
                  </h3>
                  <Select
                    value={customerSort}
                    onValueChange={(val: "desc" | "asc") =>
                      setCustomerSort(val)
                    }
                  >
                    <SelectTrigger className="w-full sm:w-48 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                      <SelectValue placeholder="Sắp xếp" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                      <SelectItem value="desc">Tổng tiền giảm dần</SelectItem>
                      <SelectItem value="asc">Tổng tiền tăng dần</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-xl border border-[#E1E5EA] overflow-hidden bg-white">
                  <Table>
                    <TableHeader className="bg-[#FAFAFB]">
                      <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                        <TableHead className="text-[#667085] font-semibold text-xs uppercase tracking-wider pl-4">Khách Hàng</TableHead>
                        <TableHead className="text-[#667085] font-semibold text-xs uppercase tracking-wider">Email</TableHead>
                        <TableHead className="text-center text-[#667085] font-semibold text-xs uppercase tracking-wider">
                          Số Đơn Hàng
                        </TableHead>
                        <TableHead className="text-right text-[#667085] font-semibold text-xs uppercase tracking-wider">Tổng Mua</TableHead>
                        <TableHead className="text-center text-[#667085] font-semibold text-xs uppercase tracking-wider pr-4">Đơn Hàng</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customerStats.length === 0 ? (
                        <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                          <TableCell
                            colSpan={5}
                            className="text-center py-8 text-[#667085]"
                          >
                            Không có dữ liệu khách hàng
                          </TableCell>
                        </TableRow>
                      ) : (
                        [...customerStats]
                          .sort((a, b) =>
                            customerSort === "desc"
                              ? b.revenue - a.revenue
                              : a.revenue - b.revenue,
                          )
                          .map((c, i) => (
                            <TableRow key={i} className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8] transition-colors">
                              <TableCell className="font-semibold text-[#172033] pl-4">
                                {c.name}
                              </TableCell>
                              <TableCell className="text-[#667085] text-xs font-mono">
                                {c.email}
                              </TableCell>
                              <TableCell className="text-center">
                                <span className="inline-block px-2 py-0.5 rounded-full bg-[#FAFAFB] border border-[#E1E5EA] text-xs text-[#172033] font-medium">
                                  {c.orders.length} đơn
                                </span>
                              </TableCell>
                              <TableCell className="text-right font-bold text-[#348B6A]">
                                {c.revenue.toLocaleString("vi-VN")}đ
                              </TableCell>
                              <TableCell className="text-center pr-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedCustomerOrders(c.orders);
                                    setCustomerDialogOpen(true);
                                  }}
                                  className="h-8 px-3 rounded-lg border-[#E1E5EA] bg-white text-[#172033] hover:bg-[#EDF3F9] hover:text-[#5577A5] text-xs font-medium"
                                >
                                  Xem {c.orders.length} Đơn
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {!showStats && (
        <div className="rounded-2xl bg-white border border-[#E1E5EA] p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="internal-section-title text-[#172033] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#F56A2A]" />
                Sổ Nhật Ký Giao Dịch
              </h2>
              <p className="text-xs text-[#667085] mt-0.5">Tra cứu mã đặt vé, đối soát cổng thanh toán và trạng thái vé</p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3]" />
                <Input
                  placeholder="Mã GD/booking/khách/phim..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="pl-10 bg-white border-[#E1E5EA] text-[#172033] placeholder:text-[#98A2B3] rounded-xl text-xs h-10"
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setFiltersExpanded(!filtersExpanded)}
                className={`h-10 px-3.5 rounded-xl border text-xs font-semibold gap-1.5 transition-colors ${
                  filtersExpanded || filterStatus !== "all" || paymentMethod !== "all" || dateFrom || dateTo
                    ? "bg-[#FFF0E8] border-[#F56A2A] text-[#F56A2A]"
                    : "bg-white border-[#E1E5EA] text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033]"
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Bộ lọc</span>
                {(filterStatus !== "all" || paymentMethod !== "all" || dateFrom || dateTo) && (
                  <span className="w-2 h-2 rounded-full bg-[#F56A2A]" />
                )}
              </Button>
            </div>
          </div>

          {(filtersExpanded || filterStatus !== "all" || paymentMethod !== "all" || dateFrom || dateTo) && (
            <div className="flex flex-wrap items-center gap-3 p-3.5 bg-[#FAFAFB] rounded-xl border border-[#E1E5EA]">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#667085] font-medium">Trạng thái:</span>
                <Select
                  value={filterStatus}
                  onValueChange={(value) => {
                    setFilterStatus(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-[140px] bg-white border-[#E1E5EA] text-[#172033] rounded-lg text-xs h-9">
                    <SelectValue placeholder="Trạng thái" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="success">Thành công</SelectItem>
                    <SelectItem value="pending">Đang xử lý</SelectItem>
                    <SelectItem value="failed">Thất bại</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#667085] font-medium">Cổng TT:</span>
                <Select
                  value={paymentMethod}
                  onValueChange={(value) => {
                    setPaymentMethod(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-[130px] bg-white border-[#E1E5EA] text-[#172033] rounded-lg text-xs h-9">
                    <SelectValue placeholder="Thanh toán" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                    <SelectItem value="all">Tất cả cổng</SelectItem>
                    <SelectItem value="cash">Tiền mặt</SelectItem>
                    <SelectItem value="momo">MoMo</SelectItem>
                    <SelectItem value="vnpay">VNPay</SelectItem>
                    <SelectItem value="card">Thẻ (Card)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#667085] font-medium">Từ ngày:</span>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="w-36 bg-white border-[#E1E5EA] text-[#172033] rounded-lg text-xs h-9"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#667085] font-medium">Đến ngày:</span>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="w-36 bg-white border-[#E1E5EA] text-[#172033] rounded-lg text-xs h-9"
                />
              </div>

              {(filterStatus !== "all" || paymentMethod !== "all" || dateFrom || dateTo) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setFilterStatus("all");
                    setPaymentMethod("all");
                    setDateFrom("");
                    setDateTo("");
                    setPage(1);
                  }}
                  className="text-[#C94F5D] hover:bg-[#FBEDEF] hover:text-[#C94F5D] text-xs h-9 px-3 rounded-lg font-medium"
                >
                  Xóa bộ lọc
                </Button>
              )}
            </div>
          )}

          <div className="rounded-xl border border-[#E1E5EA] overflow-hidden bg-white">
            <Table>
              <TableHeader className="bg-[#FAFAFB]">
                <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                  <TableHead className="internal-table-header text-[#667085] pl-4">Mã Đặt Vé</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Khách Hàng</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Phim</TableHead>
                  <TableHead className="internal-table-header text-[#667085] hidden xl:table-cell">Rạp / Suất Chiếu</TableHead>
                  <TableHead className="internal-table-header text-[#667085] text-center hidden 2xl:table-cell">Số Ghế</TableHead>
                  <TableHead className="internal-table-header text-[#667085] text-right">Số Tiền</TableHead>
                  <TableHead className="internal-table-header text-[#667085] hidden lg:table-cell">Cổng TT</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Trạng Thái</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Thời Gian</TableHead>
                  <TableHead className="internal-table-header text-[#667085] text-center w-[100px] min-w-[100px] pr-3 sticky right-0 bg-[#FAFAFB] shadow-[-4px_0_6px_rgba(0,0,0,0.03)]">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                    <TableCell
                      colSpan={10}
                      className="text-center py-12 text-[#667085]"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-[#F56A2A]" />
                        <span>Đang đồng bộ dữ liệu giao dịch...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && error && (
                  <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                    <TableCell
                      colSpan={10}
                      className="text-center py-12 text-[#C94F5D] font-medium"
                    >
                      {error}
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && !error && transactions.length === 0 && (
                  <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                    <TableCell
                      colSpan={10}
                      className="text-center py-12 text-[#667085]"
                    >
                      Không có giao dịch phù hợp với bộ lọc
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading &&
                  !error &&
                  transactions.map((transaction) => (
                    <TableRow key={transaction.id} className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8] transition-colors group">
                      <TableCell className="font-mono font-bold text-[#F56A2A] text-xs pl-4">
                        {transaction.bookingCode}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="internal-cell-primary text-[#172033]">
                            {transaction.customerName}
                          </div>
                          <div className="internal-cell-secondary text-[#667085] font-mono">
                            {transaction.customerEmail}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="internal-cell-primary text-[#172033] max-w-[180px] truncate">
                        {transaction.movieTitle}
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="text-xs">
                          <div className="text-[#172033] font-medium">{transaction.cinemaName}</div>
                          <div className="text-[#667085] text-[11px] font-mono">
                            {transaction.showDate
                              ? `${formatDate(transaction.showDate)} - ${transaction.showTime}`
                              : "-"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-[#172033] text-xs hidden 2xl:table-cell">
                        {transaction.seatCount}
                      </TableCell>
                      <TableCell className="text-right font-bold font-mono text-[#172033] text-xs">
                        {Math.round(transaction.amount).toLocaleString("vi-VN")}đ
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[#F0F2F5] border border-[#E1E5EA] text-[11px] text-[#667085] font-semibold uppercase font-mono">
                          {transaction.paymentMethod}
                        </span>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(transaction.status)}
                      </TableCell>
                      <TableCell className="text-[11px] text-[#667085] font-mono">
                        {transaction.transactionDate
                          ? formatDateTime(transaction.transactionDate)
                          : "-"}
                      </TableCell>
                      <TableCell className="w-[100px] min-w-[100px] text-center pr-3 sticky right-0 bg-white group-hover:bg-[#F5F6F8] shadow-[-4px_0_6px_rgba(0,0,0,0.03)] transition-colors">
                        <div className="flex items-center justify-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-9 h-9 p-0 rounded-lg border-[#E1E5EA] bg-white text-[#172033] hover:bg-[#EDF3F9] hover:text-[#5577A5] hover:border-[#5577A5]/30 transition-all flex items-center justify-center shrink-0"
                            onClick={() => openDetail(transaction)}
                            title="Xem chi tiết"
                            aria-label="Xem chi tiết giao dịch"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {transaction.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-9 h-9 p-0 rounded-lg border-[#F56A2A]/30 bg-[#FFF0E8] text-[#F56A2A] hover:bg-[#FFE3D4] transition-all flex items-center justify-center shrink-0"
                              onClick={() => {
                                setFixTargetTransaction(transaction);
                                setFixDialogOpen(true);
                              }}
                              title="Xử lý giao dịch"
                              aria-label="Xử lý giao dịch"
                            >
                              <Wrench className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>

          {!isLoading && !error && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
              <div className="text-xs text-[#667085]">
                Hiển thị {(pagination.page - 1) * pagination.limit + 1} -{" "}
                {Math.min(
                  pagination.page * pagination.limit,
                  pagination.total,
                )}{" "}
                / {pagination.total} giao dịch
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={String(limit)}
                  onValueChange={(value) => {
                    setLimit(Number(value));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-28 bg-white border-[#E1E5EA] text-[#172033] rounded-xl text-xs h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                    <SelectItem value="10">10 / trang</SelectItem>
                    <SelectItem value="20">20 / trang</SelectItem>
                    <SelectItem value="50">50 / trang</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="rounded-lg border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033] text-xs h-8"
                >
                  Trước
                </Button>

                {pageNumbers.map((num) => (
                  <Button
                    key={num}
                    size="sm"
                    variant={num === page ? "default" : "outline"}
                    onClick={() => setPage(num)}
                    className={`rounded-lg h-8 min-w-[32px] px-2 text-xs font-semibold ${
                      num === page
                        ? "bg-[#F56A2A] text-white hover:bg-[#E05316] border-transparent shadow-sm"
                        : "border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033]"
                    }`}
                  >
                    {num}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= (pagination.totalPages || 1)}
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(pagination.totalPages || 1, prev + 1),
                    )
                  }
                  className="rounded-lg border-[#E1E5EA] bg-white text-[#667085] hover:bg-[#F5F6F8] hover:text-[#172033] text-xs h-8"
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TRANSACTION DETAIL DIALOG ===================== */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#E1E5EA] text-[#172033] shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-[#172033]">
              <div className="w-8 h-8 rounded-lg bg-[#EDF3F9] border border-[#5577A5]/30 flex items-center justify-center text-[#5577A5]">
                <Ticket className="w-4 h-4" />
              </div>
              Chi Tiết Hồ Sơ Giao Dịch
            </DialogTitle>
          </DialogHeader>

          {detailLoading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#F56A2A]" />
              <p className="text-sm text-[#667085]">
                Đang nạp dữ liệu chi tiết vé & thanh toán...
              </p>
            </div>
          )}

          {!detailLoading && selectedDetail && (
            <div className="space-y-5">
              {/* Booking info */}
              <div className="rounded-2xl border border-[#E1E5EA] bg-[#FAFAFB] p-4 space-y-3">
                <h3 className="font-bold text-xs text-[#667085] uppercase tracking-wider">
                  Thông Tin Đơn Đặt Vé
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-[#667085]">Mã đặt vé:</span>
                    <p className="font-mono font-bold text-[#F56A2A]">
                      {selectedDetail.booking_code}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#667085]">Trạng thái vé:</span>
                    <p className="font-semibold capitalize text-[#172033]">
                      {selectedDetail.status}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#667085]">Khách hàng:</span>
                    <p className="font-medium text-[#172033]">
                      {selectedDetail.customer_name || "(Khách vãng lai)"}
                    </p>
                  </div>
                  {selectedDetail.customer_email &&
                  selectedDetail.customer_email !== "-" &&
                  !selectedDetail.customer_email.includes("@guest.local") ? (
                    <div>
                      <span className="text-xs text-[#667085]">Email:</span>
                      <p className="text-xs text-[#667085] font-mono break-all">
                        {selectedDetail.customer_email}
                      </p>
                    </div>
                  ) : null}
                  <div>
                    <span className="text-xs text-[#667085]">Cổng thanh toán:</span>
                    <p className="font-medium text-[#172033] uppercase text-xs">
                      {selectedDetail.transaction?.payment_method ||
                        selectedDetail.payment_method ||
                        "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#667085]">Trạng thái giao dịch:</span>
                    <p className="font-semibold text-[#348B6A]">
                      {selectedDetail.transaction?.status ||
                        selectedDetail.payment_status ||
                        "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Show info */}
              <div className="rounded-2xl border border-[#E1E5EA] bg-[#FAFAFB] p-4 space-y-2.5">
                <h3 className="font-bold text-xs text-[#667085] uppercase tracking-wider">
                  Thông Tin Suất Chiếu
                </h3>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Film className="w-4 h-4 text-[#5577A5] shrink-0" />
                    <span className="font-bold text-[#172033]">
                      {selectedDetail.movie_title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#C94F5D] shrink-0" />
                    <span className="text-[#667085]">
                      {selectedDetail.cinema_name}
                      {selectedDetail.hall_name
                        ? ` — ${selectedDetail.hall_name}`
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#348B6A] shrink-0" />
                    <span className="text-[#667085]">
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
              </div>

              {/* Tickets */}
              <div className="space-y-2">
                <h3 className="font-bold text-xs text-[#667085] uppercase tracking-wider flex items-center gap-2">
                  <Armchair className="w-4 h-4 text-[#F56A2A]" /> Danh Sách Ghế Ngồi (
                  {selectedDetail.tickets?.length ?? 0})
                </h3>
                {selectedDetail.tickets && selectedDetail.tickets.length > 0 ? (
                  <div className="rounded-xl border border-[#E1E5EA] overflow-hidden bg-white">
                    <table className="w-full text-sm">
                      <thead className="bg-[#FAFAFB] border-b border-[#E1E5EA]">
                        <tr>
                          <th className="text-left px-3 py-2 text-xs font-semibold text-[#667085]">
                            Ghế
                          </th>
                          <th className="text-left px-3 py-2 text-xs font-semibold text-[#667085]">
                            Hạng
                          </th>
                          <th className="text-right px-3 py-2 text-xs font-semibold text-[#667085]">
                            Giá vé
                          </th>
                          <th className="text-center px-3 py-2 text-xs font-semibold text-[#667085]">
                            Trạng thái
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedDetail.tickets.map((ticket, idx) => (
                          <tr
                            key={ticket.ticket_code ?? idx}
                            className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8]"
                          >
                            <td className="px-3 py-2 font-mono font-bold text-[#F56A2A]">
                              {ticket.row_code}
                              {ticket.number}
                            </td>
                            <td className="px-3 py-2 text-xs uppercase font-medium text-[#667085]">
                              {ticket.seat_type}
                            </td>
                            <td className="px-3 py-2 text-right font-bold text-[#172033]">
                              {formatVND(ticket.price)}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-[#EAF6F1] border border-[#348B6A]/30 text-[#348B6A] text-xs font-medium">
                                {ticket.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-[#667085] italic pl-1">
                    Không có thông tin vé
                  </p>
                )}
              </div>

              {/* Concessions */}
              {selectedDetail.concessions &&
                selectedDetail.concessions.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-bold text-xs text-[#667085] uppercase tracking-wider flex items-center gap-2">
                      <Popcorn className="w-4 h-4 text-[#F56A2A]" /> Bắp Nước & Đồ Ăn (
                      {selectedDetail.concessions.length})
                    </h3>
                    <div className="rounded-xl border border-[#E1E5EA] overflow-hidden bg-white">
                      <table className="w-full text-sm">
                        <thead className="bg-[#FAFAFB] border-b border-[#E1E5EA]">
                          <tr>
                            <th className="text-left px-3 py-2 text-xs font-semibold text-[#667085]">
                              Sản phẩm
                            </th>
                            <th className="text-center px-3 py-2 text-xs font-semibold text-[#667085]">
                              SL
                            </th>
                            <th className="text-right px-3 py-2 text-xs font-semibold text-[#667085]">
                              Đơn giá
                            </th>
                            <th className="text-right px-3 py-2 text-xs font-semibold text-[#667085]">
                              Thành tiền
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDetail.concessions.map((item, idx) => (
                            <tr key={idx} className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8]">
                              <td className="px-3 py-2 font-medium text-[#172033]">
                                {item.name}
                              </td>
                              <td className="px-3 py-2 text-center text-[#667085] font-bold">
                                {item.quantity}
                              </td>
                              <td className="px-3 py-2 text-right text-[#667085]">
                                {formatVND(item.price)}
                              </td>
                              <td className="px-3 py-2 text-right font-bold text-[#172033]">
                                {formatVND(item.price * item.quantity)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              {/* Price summary */}
              <div className="rounded-2xl border border-[#E1E5EA] bg-[#FAFAFB] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#667085]">
                  <span>Tổng giá gốc (Vé + Bắp nước):</span>
                  <span className="font-medium text-[#172033]">{formatVND(selectedDetail.total_price)}</span>
                </div>
                {selectedDetail.discount_amount > 0 && (
                  <div className="flex justify-between text-[#348B6A]">
                    <span>Ưu đãi voucher / khuyến mãi:</span>
                    <span className="font-semibold">- {formatVND(selectedDetail.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base border-t border-[#E1E5EA] pt-2 text-[#172033]">
                  <span>Thực thu quyết toán:</span>
                  <span className="text-[#F56A2A] font-bold text-lg">
                    {formatVND(selectedDetail.final_price)}
                  </span>
                </div>
              </div>

              {/* Fix pending status actions */}
              {selectedDetail.status?.toLowerCase() === "pending" && (
                <div className="rounded-2xl border border-[#F56A2A]/30 bg-[#FFF0E8] p-4 space-y-3">
                  <h3 className="font-bold text-xs text-[#F56A2A] uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Xử Lý Giao Dịch Đang Chờ (Pending Resolution)
                  </h3>
                  <p className="text-xs text-[#667085]">
                    Giao dịch đang ở trạng thái{" "}
                    <span className="font-bold text-[#F56A2A]">
                      Đang xử lý
                    </span>
                    . Bạn có thể can thiệp thủ công để đồng bộ thanh toán.
                  </p>
                  <div className="flex gap-3">
                    <Button
                      size="sm"
                      className="gap-2 rounded-xl bg-[#348B6A] hover:bg-[#2C7459] text-white shadow-sm"
                      disabled={fixingStatus !== null}
                      onClick={() => handleFixStatus("confirm")}
                    >
                      {fixingStatus === "confirm" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle className="w-3.5 h-3.5" />
                      )}
                      Xác nhận thành công
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="gap-2 rounded-xl bg-[#C94F5D] hover:bg-[#B3404E] text-white shadow-sm"
                      disabled={fixingStatus !== null}
                      onClick={() => handleFixStatus("cancel")}
                    >
                      {fixingStatus === "cancel" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      Đánh dấu thất bại
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ===================== FIX STATUS DIALOG ===================== */}
      <Dialog open={fixDialogOpen} onOpenChange={setFixDialogOpen}>
        <DialogContent className="max-w-md bg-white border border-[#E1E5EA] text-[#172033] shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-[#172033]">
              <div className="w-8 h-8 rounded-lg bg-[#FFF0E8] border border-[#F56A2A]/30 flex items-center justify-center text-[#F56A2A]">
                <Wrench className="w-4 h-4" />
              </div>
              Xử Lý Giao Dịch Chờ Thanh Toán
            </DialogTitle>
          </DialogHeader>

          {fixTargetTransaction && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E1E5EA] bg-[#FAFAFB] p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Mã đặt vé:</span>
                  <span className="font-mono font-bold text-[#F56A2A]">
                    {fixTargetTransaction.bookingCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Khách hàng:</span>
                  <span className="font-medium text-[#172033]">
                    {fixTargetTransaction.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Phim:</span>
                  <span className="font-medium text-[#172033]">{fixTargetTransaction.movieTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Suất chiếu:</span>
                  <span className="text-[#667085]">
                    {fixTargetTransaction.showDate
                      ? `${formatDate(fixTargetTransaction.showDate)} – ${fixTargetTransaction.showTime}`
                      : "-"}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E1E5EA] pt-1.5">
                  <span className="text-[#667085]">Số tiền thanh toán:</span>
                  <span className="font-bold text-[#F56A2A]">
                    {fixTargetTransaction.amount.toLocaleString("vi-VN")}đ
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#667085]">
                Chọn tác vụ quản trị để cập nhật dứt điểm giao dịch:
              </p>

              <div className="flex flex-col gap-2.5">
                {/* Đã hoàn tiền */}
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12 rounded-xl border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  disabled={fixingStatus !== null}
                  onClick={() => handleTableFix("refund")}
                >
                  {fixingStatus === "refund" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-amber-600" />
                  )}
                  <div className="text-left">
                    <div className="font-bold text-xs">Đã hoàn tiền (Refunded)</div>
                    <div className="text-[11px] text-amber-700">
                      Đã hoàn tiền trực tiếp cho khách hàng
                    </div>
                  </div>
                </Button>

                {/* Thất bại */}
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12 rounded-xl border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100"
                  disabled={fixingStatus !== null}
                  onClick={() => handleTableFix("cancel")}
                >
                  {fixingStatus === "cancel" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600" />
                  )}
                  <div className="text-left">
                    <div className="font-bold text-xs">Giao dịch thất bại (Failed)</div>
                    <div className="text-[11px] text-rose-700">
                      Hủy đặt chỗ và mở lại ghế cho khách khác
                    </div>
                  </div>
                </Button>

                {/* Thành công – chỉ hiện nếu suất chiếu chưa qua */}
                {isShowtimeActive(fixTargetTransaction) && (
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-3 h-12 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                    disabled={fixingStatus !== null}
                    onClick={() => handleTableFix("confirm")}
                  >
                    {fixingStatus === "confirm" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    )}
                    <div className="text-left">
                      <div className="font-bold text-xs">Xác nhận thành công (Success)</div>
                      <div className="text-[11px] text-emerald-700">
                        Xác nhận đã nhận tiền và phát hành vé
                      </div>
                    </div>
                  </Button>
                )}
              </div>

              <div className="pt-1">
                <Button
                  variant="ghost"
                  className="w-full rounded-xl text-[#667085] hover:text-[#172033] hover:bg-[#F5F6F8]"
                  disabled={fixingStatus !== null}
                  onClick={() => setFixDialogOpen(false)}
                >
                  Đóng
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ===================== EXPORT DIALOG ===================== */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="max-w-lg bg-white border border-[#E1E5EA] text-[#172033] shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-[#172033]">
              <div className="w-8 h-8 rounded-lg bg-[#EAF6F1] border border-[#348B6A]/30 flex items-center justify-center text-[#348B6A]">
                <Download className="w-4 h-4" />
              </div>
              Xuất Báo Cáo Tài Chính & Giao Dịch
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            {/* Date mode selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#667085] uppercase tracking-wider">
                Khoảng Thời Gian Báo Cáo
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  {
                    mode: "all" as const,
                    label: "Tất cả",
                    icon: CalendarRange,
                  },
                  { mode: "day" as const, label: "Ngày", icon: CalendarDays },
                  { mode: "month" as const, label: "Tháng", icon: Calendar },
                  { mode: "year" as const, label: "Năm", icon: Calendar },
                  {
                    mode: "custom" as const,
                    label: "Tuỳ chọn",
                    icon: CalendarRange,
                  },
                ].map(({ mode, label, icon: Icon }) => (
                  <button
                    key={mode}
                    onClick={() => setExportDateMode(mode)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-xs font-semibold ${
                      exportDateMode === mode
                        ? "border-[#F56A2A] bg-[#FFF0E8] text-[#F56A2A] shadow-sm"
                        : "border-[#E1E5EA] bg-[#FAFAFB] text-[#667085] hover:text-[#172033] hover:bg-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date inputs based on mode */}
            {exportDateMode === "day" && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-[#667085] w-24 shrink-0">
                  Chọn ngày:
                </label>
                <Input
                  type="date"
                  value={exportDay}
                  onChange={(e) => setExportDay(e.target.value)}
                  className="flex-1 bg-white border-[#E1E5EA] text-[#172033] rounded-xl"
                />
              </div>
            )}

            {exportDateMode === "month" && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-[#667085] w-24 shrink-0">
                  Tháng/Năm:
                </label>
                <div className="flex gap-2 flex-1">
                  <Select
                    value={String(exportMonth)}
                    onValueChange={(v) => setExportMonth(Number(v))}
                  >
                    <SelectTrigger className="flex-1 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                        <SelectItem key={m} value={String(m)}>
                          Tháng {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(exportYear)}
                    onValueChange={(v) => setExportYear(Number(v))}
                  >
                    <SelectTrigger className="w-28 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                      {Array.from(
                        { length: 6 },
                        (_, i) => new Date().getFullYear() - 3 + i,
                      ).map((y) => (
                        <SelectItem key={y} value={String(y)}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {exportDateMode === "year" && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-[#667085] w-24 shrink-0">
                  Năm:
                </label>
                <Select
                  value={String(exportYear)}
                  onValueChange={(v) => setExportYear(Number(v))}
                >
                  <SelectTrigger className="flex-1 bg-white border-[#E1E5EA] text-[#172033] rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E1E5EA] text-[#172033]">
                    {Array.from(
                      { length: 6 },
                      (_, i) => new Date().getFullYear() - 3 + i,
                    ).map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {exportDateMode === "custom" && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-[#667085] w-24 shrink-0">
                    Từ ngày:
                  </label>
                  <Input
                    type="date"
                    value={exportCustomFrom}
                    onChange={(e) => setExportCustomFrom(e.target.value)}
                    className="flex-1 bg-white border-[#E1E5EA] text-[#172033] rounded-xl"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-[#667085] w-24 shrink-0">
                    Đến ngày:
                  </label>
                  <Input
                    type="date"
                    value={exportCustomTo}
                    onChange={(e) => setExportCustomTo(e.target.value)}
                    className="flex-1 bg-white border-[#E1E5EA] text-[#172033] rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* Selected range summary */}
            <div className="rounded-xl bg-[#FAFAFB] border border-[#E1E5EA] p-3.5 text-xs">
              <span className="text-[#667085]">Phạm vi trích xuất dữ liệu: </span>
              <span className="font-bold text-[#F56A2A]">
                {getExportDateLabel()}
              </span>
            </div>

            {/* Export buttons */}
            <div className="flex gap-3 pt-1 border-t border-[#E1E5EA]">
              <Button
                className="flex-1 gap-2 rounded-xl bg-[#348B6A] hover:bg-[#2C7459] text-white shadow-sm font-semibold"
                onClick={() => void exportTransactionsExcel()}
                disabled={exportingType !== null}
              >
                <FileSpreadsheet className="w-4 h-4" />
                {exportingType === "excel" ? "Đang kết xuất..." : "Xuất File Excel"}
              </Button>
              <Button
                className="flex-1 gap-2 rounded-xl bg-[#5577A5] hover:bg-[#47658E] text-white shadow-sm font-semibold"
                onClick={() => void exportRevenueReportPdf()}
                disabled={exportingType !== null}
              >
                <FileText className="w-4 h-4" />
                {exportingType === "pdf" ? "Đang tạo PDF..." : "Xuất Báo Cáo PDF"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ===================== CUSTOMER ORDERS DIALOG ===================== */}
      <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto w-full bg-white border border-[#E1E5EA] text-[#172033] shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-[#172033]">
              <div className="w-8 h-8 rounded-lg bg-[#EDF3F9] border border-[#5577A5]/30 flex items-center justify-center text-[#5577A5]">
                <Ticket className="w-4 h-4" />
              </div>
              Chi Tiết Đơn Hàng Của Khách Hàng
            </DialogTitle>
          </DialogHeader>
          <div className="rounded-xl border border-[#E1E5EA] overflow-hidden mt-4 bg-white">
            <Table>
              <TableHeader className="bg-[#FAFAFB]">
                <TableRow className="border-b border-[#E1E5EA] hover:bg-transparent">
                  <TableHead className="internal-table-header text-[#667085] pl-4">Mã Đặt Vé</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Phim</TableHead>
                  <TableHead className="internal-table-header text-[#667085]">Thời Gian</TableHead>
                  <TableHead className="internal-table-header text-[#667085] text-right">Số Tiền</TableHead>
                  <TableHead className="internal-table-header text-[#667085] text-center pr-4">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedCustomerOrders?.map((ord) => (
                  <TableRow key={ord.id} className="border-b border-[#E1E5EA] hover:bg-[#F5F6F8] transition-colors">
                    <TableCell className="font-mono font-bold text-[#F56A2A] text-xs pl-4">
                      {ord.bookingCode}
                    </TableCell>
                    <TableCell className="font-medium text-[#172033] text-xs">{ord.movieTitle}</TableCell>
                    <TableCell className="text-xs text-[#667085] font-mono">
                      {ord.transactionDate
                        ? formatDateTime(ord.transactionDate)
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right font-bold text-[#172033] text-xs">
                      {ord.amount.toLocaleString("vi-VN")}đ
                    </TableCell>
                    <TableCell className="text-center pr-4">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 h-7 px-2.5 text-xs font-semibold rounded-lg border-[#E1E5EA] bg-white text-[#172033] hover:bg-[#EDF3F9] hover:text-[#5577A5] transition-all"
                        onClick={() => openDetail(ord)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Chi tiết
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminTransactions;
