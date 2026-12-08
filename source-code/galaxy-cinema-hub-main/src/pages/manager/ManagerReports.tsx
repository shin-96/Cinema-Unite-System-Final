import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Download, RefreshCw, TrendingUp, Users2, BarChart2,
  Calendar, DollarSign, Percent, FileSpreadsheet, FileText,
  CalendarDays, X, ChevronDown
} from "lucide-react";
import { apiCall, API_ENDPOINTS } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import * as XLSX from "xlsx";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TDocumentDefinitions, Content, TableCell as PdfTableCell } from "pdfmake/interfaces";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
} from "@/components/internal";

let pdfFontsInitialized = false;
const ensurePdfMakeReady = () => {
  if (pdfFontsInitialized) return;
  const fontsData = pdfFonts as { vfs?: Record<string, string>; pdfMake?: { vfs?: Record<string, string> } };
  const vfs = fontsData.vfs ?? fontsData.pdfMake?.vfs;
  if (vfs) {
    if (typeof pdfMake.addVirtualFileSystem === "function") {
      pdfMake.addVirtualFileSystem(vfs);
    } else {
      (pdfMake as typeof pdfMake & { vfs?: Record<string, string> }).vfs = vfs;
    }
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
}

interface RevenueRow { label: string; revenue: number; booking_count: number; }

// Vietnam timezone (Asia/Ho_Chi_Minh) date helpers
export interface VNTimeParts {
  year: number;
  month: number; // 1-12
  day: number;
  dateStr: string; // YYYY-MM-DD
}

export const getVietnamToday = (): VNTimeParts => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date()).split("-");

  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  return {
    year,
    month,
    day,
    dateStr: `${parts[0]}-${parts[1]}-${parts[2]}`,
  };
};

export const formatIsoDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const formatShortDate = (d: Date): string => {
  const day = String(d.getDate()).padStart(2, "0");
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}/${m}`;
};

// Given a date (noon), calculate Monday (start of week) and Sunday (end of week)
export const getWeekBounds = (date: Date): { from: string; to: string } => {
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(monday.getDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);

  return {
    from: formatIsoDate(monday),
    to: formatIsoDate(sunday),
  };
};

export interface WeekOption {
  key: string; // from_to
  label: string; // Tuần DD/MM - DD/MM
  from: string;
  to: string;
}

export const getWeeksInMonth = (year: number, month: number): WeekOption[] => {
  const weeks: WeekOption[] = [];
  const firstOfMonth = new Date(year, month - 1, 1, 12, 0, 0);
  const lastOfMonth = new Date(year, month, 0, 12, 0, 0);

  const dayOfWeek = firstOfMonth.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const cursor = new Date(firstOfMonth);
  cursor.setDate(cursor.getDate() + diffToMonday);

  while (cursor <= lastOfMonth) {
    const monday = new Date(cursor);
    const sunday = new Date(cursor);
    sunday.setDate(sunday.getDate() + 6);

    const from = formatIsoDate(monday);
    const to = formatIsoDate(sunday);
    const label = `Tuần ${formatShortDate(monday)} - ${formatShortDate(sunday)}`;

    weeks.push({
      key: `${from}_${to}`,
      label,
      from,
      to,
    });

    cursor.setDate(cursor.getDate() + 7);
  }

  return weeks;
};

export const getMonthOptions = () => {
  const { year: currentYear, month: currentMonth } = getVietnamToday();
  const options: { value: string; label: string }[] = [];
  const baseDate = new Date(currentYear, currentMonth - 1, 1, 12, 0, 0);
  for (let offset = -11; offset <= 2; offset++) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + offset, 1, 12, 0, 0);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    options.push({
      value: `${y}-${m}`,
      label: `Tháng ${m}/${y}`,
    });
  }
  return options;
};

const VI_DAY_MAP: Record<number, { short: string; full: string }> = {
  1: { short: "T2", full: "Thứ Hai" },
  2: { short: "T3", full: "Thứ Ba" },
  3: { short: "T4", full: "Thứ Tư" },
  4: { short: "T5", full: "Thứ Năm" },
  5: { short: "T6", full: "Thứ Sáu" },
  6: { short: "T7", full: "Thứ Bảy" },
  0: { short: "CN", full: "Chủ Nhật" },
};

const getDayInfo = (isoDate: string) => {
  const d = new Date(isoDate + "T12:00:00");
  const day = d.getDay();
  const dayNum = String(d.getDate()).padStart(2, "0");
  const monthNum = String(d.getMonth() + 1).padStart(2, "0");
  const info = VI_DAY_MAP[day] || { short: `T${day}`, full: `Thứ ${day}` };
  return {
    ...info,
    formattedDate: `${dayNum}/${monthNum}`,
    fullFormattedDate: `${dayNum}/${monthNum}/${d.getFullYear()}`,
  };
};

// SVG Line chart for revenue (Galaxy Operations HUD Style)
const RevenueLineChart: React.FC<{ data: RevenueRow[]; height?: number }> = ({ data, height = 260 }) => {
  if (!data.length) return null;
  const W = 700;
  const H = height;
  const PAD = { top: 30, right: 35, bottom: 45, left: 65 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxRev = Math.max(...data.map(d => Number(d.revenue) || 0), 100_000);
  const pts = data.map((d, i) => ({
    x: PAD.left + (i / Math.max(data.length - 1, 1)) * innerW,
    y: PAD.top + innerH - ((Number(d.revenue) || 0) / maxRev) * innerH,
    ...d,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaD = [`M ${pts[0].x} ${PAD.top + innerH}`, ...pts.map(p => `L ${p.x} ${p.y}`), `L ${pts[pts.length - 1].x} ${PAD.top + innerH}`, "Z"].join(" ");
  const fmt = (v: number) => v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : `${v}`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => ({ val: maxRev * f, y: PAD.top + innerH - f * innerH }));

  const todayVN = getVietnamToday().dateStr;

  const fmtTooltipCurrency = (v: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
      <defs>
        <linearGradient id="ops-rv-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F56A2A" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#F56A2A" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#F56A2A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ops-rv-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F56A2A" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {ticks.map(({ y }, i) => (
        <line key={i} x1={PAD.left} y1={y} x2={PAD.left + innerW} y2={y} stroke="#E2E6EA" strokeDasharray="3 3" strokeWidth="1" />
      ))}
      {/* Y Axis ticks */}
      {ticks.map(({ val, y }, i) => (
        <text key={i} x={PAD.left - 10} y={y + 3.5} textAnchor="end" fill="#667085" fontSize="10" fontFamily="ui-monospace, monospace">
          {fmt(val)}
        </text>
      ))}
      {/* X Axis labels (T2 dd/mm ... CN dd/mm) */}
      {pts.map((p, i) => {
        const info = getDayInfo(p.label);
        const isToday = p.label === todayVN;
        return (
          <text
            key={i}
            x={p.x}
            y={H - 12}
            textAnchor="middle"
            fill={isToday ? "#F56A2A" : "#475467"}
            fontWeight={isToday ? "700" : "500"}
            fontSize="10.5"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {`${info.short} ${info.formattedDate}`}
          </text>
        );
      })}
      {/* Area & line */}
      <path d={areaD} fill="url(#ops-rv-area)" />
      <path d={pathD} fill="none" stroke="url(#ops-rv-line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* Interactive Points with Tooltips */}
      {pts.map((p, i) => {
        const info = getDayInfo(p.label);
        const isToday = p.label === todayVN;
        const revAmount = Number(p.revenue) || 0;
        return (
          <g key={i} className="cursor-pointer group">
            <circle
              cx={p.x}
              cy={p.y}
              r={isToday ? 6 : 4.5}
              fill="#FFFFFF"
              stroke="#F56A2A"
              strokeWidth="2.5"
            />
            {isToday && (
              <circle cx={p.x} cy={p.y} r={10} fill="none" stroke="#F56A2A" strokeWidth="1.5" strokeOpacity="0.4" />
            )}
            {/* Expanded hoverable hit-box */}
            <circle cx={p.x} cy={p.y} r={16} fill="transparent" />
            <title>{`${info.full}, ${info.fullFormattedDate}\nDoanh thu: ${fmtTooltipCurrency(revAmount)}\nSố đơn: ${p.booking_count} đơn`}</title>
          </g>
        );
      })}
    </svg>
  );
};

const EXPORT_PERIODS = [
  { label: "7 ngày", value: 7 },
  { label: "15 ngày", value: 15 },
  { label: "30 ngày", value: 30 },
];

const ManagerReports: React.FC = () => {
  const { toast } = useToast();
  
  // Date & Week selection in Vietnam timezone
  const monthOptions = useMemo(() => getMonthOptions(), []);
  const todayVN = useMemo(() => getVietnamToday(), []);

  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    return `${todayVN.year}-${String(todayVN.month).padStart(2, "0")}`;
  });

  const availableWeeks = useMemo(() => {
    const [y, m] = selectedMonth.split("-").map(Number);
    return getWeeksInMonth(y, m);
  }, [selectedMonth]);

  const [selectedWeekKey, setSelectedWeekKey] = useState<string>(() => {
    const todayDate = new Date(todayVN.year, todayVN.month - 1, todayVN.day, 12, 0, 0);
    const curWeek = getWeekBounds(todayDate);
    return `${curWeek.from}_${curWeek.to}`;
  });

  // Keep selectedWeekKey valid when month changes
  useEffect(() => {
    if (!availableWeeks.some((w) => w.key === selectedWeekKey)) {
      if (availableWeeks.length > 0) {
        const todayDate = new Date(todayVN.year, todayVN.month - 1, todayVN.day, 12, 0, 0);
        const todayWeek = getWeekBounds(todayDate);
        const todayKey = `${todayWeek.from}_${todayWeek.to}`;
        const foundToday = availableWeeks.find((w) => w.key === todayKey);
        setSelectedWeekKey(foundToday ? foundToday.key : availableWeeks[0].key);
      }
    }
  }, [availableWeeks, selectedWeekKey, todayVN]);

  const selectedWeekObj = useMemo(() => {
    return availableWeeks.find((w) => w.key === selectedWeekKey) || availableWeeks[0];
  }, [availableWeeks, selectedWeekKey]);

  const [revenueData, setRevenueData] = useState<RevenueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportingType, setExportingType] = useState<"excel" | "pdf" | null>(null);
  const [cinemaName, setCinemaName] = useState("");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportPeriod, setExportPeriod] = useState(7);

  const fmtCurrency = (v: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

  const formatVND = (v: number): string =>
    `${Math.round(Number(v) || 0).toLocaleString("vi-VN")}đ`;

  const formatNumber = (v: number) => Math.round(Number(v) || 0).toLocaleString("vi-VN");

  const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString("vi-VN");
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString("vi-VN");

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = { success: "Thành công", pending: "Đang xử lý", failed: "Thất bại", refunded: "Đã hoàn tiền" };
    return labels[status] || status;
  };

  const isCashMethod = (method?: string) => {
    const normalized = String(method || "").toLowerCase().trim();
    return normalized.includes("cash") || normalized.includes("tiền mặt");
  };

  const toPercent = (part: number, total: number) =>
    total > 0 ? `${((part / total) * 100).toFixed(1)}%` : "0%";

  const computeDateRange = useCallback((customPeriod?: number) => {
    const p = customPeriod ?? 7;
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - p + 1);
    return {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    };
  }, []);

  /** Zero-fill missing dates so the chart always shows a continuous 7-day time series */
  const normalizeRevenueTimeSeries = useCallback((items: RevenueRow[], fromStr: string, toStr: string): RevenueRow[] => {
    const map = new Map<string, RevenueRow>();
    for (const item of items) {
      map.set(item.label, item);
    }
    const result: RevenueRow[] = [];
    const cursor = new Date(fromStr + "T12:00:00");
    const end = new Date(toStr + "T12:00:00");
    while (cursor <= end) {
      const key = formatIsoDate(cursor);
      result.push(map.get(key) ?? { label: key, revenue: 0, booking_count: 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    return result;
  }, []);

  const totalRevenue = revenueData.reduce((s, r) => s + (Number(r.revenue) || 0), 0);
  const totalBookings = revenueData.reduce((s, r) => s + (Number(r.booking_count) || 0), 0);

  const fetchReports = useCallback(async () => {
    if (!selectedWeekObj) return;
    setLoading(true);
    try {
      const from = selectedWeekObj.from;
      const to = selectedWeekObj.to;
      const [rvRes, cinemaRes] = await Promise.all([
        apiCall<{ success: boolean; data: { total_revenue: number; items: RevenueRow[] } }>(
          `${API_ENDPOINTS.MANAGER_REPORT_REVENUE}?from=${from}&to=${to}&group_by=day`
        ),
        apiCall<{ success: boolean; data: { cinema: { id: number; name: string } } }>(
          API_ENDPOINTS.MANAGER_CINEMA_INFO
        ),
      ]);
      if (rvRes.success) {
        const rawItems = rvRes.data.items ?? [];
        setRevenueData(normalizeRevenueTimeSeries(rawItems, from, to));
      }
      if (cinemaRes.success) setCinemaName(cinemaRes.data.cinema?.name ?? "");
    } catch (e: unknown) {
      toast({ title: "Lỗi", description: e instanceof Error ? e.message : "Không thể tải báo cáo", variant: "destructive" });
    } finally { setLoading(false); }
  }, [selectedWeekObj, normalizeRevenueTimeSeries, toast]);

  useEffect(() => { void fetchReports(); }, [fetchReports]);

  // ── Fetch transactions for export ──
  const fetchTransactionsForExport = async (customPeriod?: number): Promise<TransactionItem[]> => {
    const p = customPeriod ?? exportPeriod;
    const { from, to } = computeDateRange(p);
    const res = await apiCall<{ success: boolean; data: { items: TransactionItem[] } }>(
      `${API_ENDPOINTS.MANAGER_TRANSACTIONS}?limit=5000&date_from=${from}&date_to=${to}`
    );
    return res.data?.items || [];
  };

  const fetchTransactionDetailsForExport = async (customPeriod?: number): Promise<any[]> => {
    const p = customPeriod ?? exportPeriod;
    const { from, to } = computeDateRange(p);
    const res = await apiCall<{ success: boolean; data: { items: any[] } }>(
      `${API_ENDPOINTS.MANAGER_TRANSACTIONS_EXPORT_DETAILS}?date_from=${from}&date_to=${to}`
    );
    return res.data?.items || [];
  };

  // ── Export Excel ──
  const exportTransactionsExcel = async () => {
    if (exportingType) return;
    setExportingType("excel");
    setExportDialogOpen(false);
    try {
      const rows = await fetchTransactionsForExport(exportPeriod);
      if (rows.length === 0) {
        toast({ title: "Không có dữ liệu", description: `Không có giao dịch nào trong ${exportPeriod} ngày qua`, variant: "destructive" });
        return;
      }

      const detailRows = rows.map((t, i) => ({
        STT: i + 1,
        "Mã đặt vé": t.bookingCode,
        "Khách hàng": t.customerName,
        Email: t.customerEmail,
        Phim: t.movieTitle,
        Rạp: t.cinemaName,
        "Ngày chiếu": t.showDate ? formatDate(t.showDate) : "-",
        "Giờ chiếu": t.showTime || "-",
        "Số ghế": t.seatCount,
        "Số tiền": formatVND(Number(t.amount || 0)),
        "Phương thức TT": t.paymentMethod,
        "Trạng thái": getStatusLabel(t.status),
        "Thời gian giao dịch": t.transactionDate ? formatDateTime(t.transactionDate) : "-",
      }));

      const workbook = XLSX.utils.book_new();

      // Sheet summary
      const { from, to } = computeDateRange(exportPeriod);
      const headerInfo = [
        { "Thông tin": "Báo cáo giao dịch", "Giá trị": `${cinemaName || "Manager"}` },
        { "Thông tin": "Ngày xuất", "Giá trị": new Date().toLocaleString("vi-VN") },
        { "Thông tin": "Khoảng thời gian", "Giá trị": `${exportPeriod} ngày gần nhất (${from} → ${to})` },
        { "Thông tin": "Tổng giao dịch", "Giá trị": `${rows.length} giao dịch` },
        { "Thông tin": "Tổng doanh thu", "Giá trị": formatVND(rows.reduce((s, r) => s + Number(r.amount || 0), 0)) },
      ];
      const summarySheet = XLSX.utils.json_to_sheet(headerInfo);
      summarySheet["!cols"] = [{ wch: 24 }, { wch: 48 }];
      XLSX.utils.book_append_sheet(workbook, summarySheet, "TomTat");

      const detailSheet = XLSX.utils.json_to_sheet(detailRows);
      detailSheet["!cols"] = [
        { wch: 6 }, { wch: 20 }, { wch: 22 }, { wch: 28 }, { wch: 32 },
        { wch: 24 }, { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 14 },
        { wch: 14 }, { wch: 16 }, { wch: 24 },
      ];
      XLSX.utils.book_append_sheet(workbook, detailSheet, "GiaoDich");

      // Sheet 2: Details
      const detailsArray = await fetchTransactionDetailsForExport(exportPeriod);
      const itemDetailRows = detailsArray.map((item, i) => ({
        STT: i + 1,
        "Mã đặt vé": item.bookingCode,
        "Khách hàng": item.customerName,
        "Loại mục": item.itemType === "ticket" ? "Vé xem phim" : "Bắp nước",
        "Tên mục / Ghế": item.itemName,
        "Số lượng": item.quantity,
        "Đơn giá": formatVND(Number(item.unitPrice || 0)),
        "Thành tiền": formatVND(Number(item.totalPrice || 0)),
      }));
      const itemSheet = XLSX.utils.json_to_sheet(itemDetailRows);
      itemSheet["!cols"] = [{ wch: 6 }, { wch: 20 }, { wch: 24 }, { wch: 16 }, { wch: 24 }, { wch: 10 }, { wch: 16 }, { wch: 16 }];
      XLSX.utils.book_append_sheet(workbook, itemSheet, "ChiTietMuc");

      const exportDate = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(workbook, `bao-cao-giao-dich-${cinemaName || "manager"}-${exportPeriod}ngay-${exportDate}.xlsx`);
      toast({ title: "✅ Xuất thành công", description: `File Excel báo cáo ${exportPeriod} ngày đã được tải về` });
    } catch (e: unknown) {
      toast({ title: "❌ Lỗi", description: e instanceof Error ? e.message : "Xuất báo cáo thất bại", variant: "destructive" });
    } finally { setExportingType(null); }
  };

  // ── Export PDF ──
  const exportRevenueReportPdf = async () => {
    if (exportingType) return;
    setExportingType("pdf");
    setExportDialogOpen(false);
    try {
      ensurePdfMakeReady();
      const rows = await fetchTransactionsForExport(exportPeriod);
      if (rows.length === 0) {
        toast({ title: "Không có dữ liệu", description: `Không có giao dịch nào trong ${exportPeriod} ngày qua`, variant: "destructive" });
        return;
      }

      const totalTransactions = rows.length;
      const totalRevenueAmount = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
      const avgOrderValue = totalTransactions > 0 ? Math.round(totalRevenueAmount / totalTransactions) : 0;

      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();
      const monthRows = rows.filter((r) => {
        if (!r.transactionDate) return false;
        const d = new Date(r.transactionDate);
        return d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear;
      });
      const monthRevenue = monthRows.reduce((s, r) => s + Number(r.amount || 0), 0);
      const monthTickets = monthRows.reduce((s, r) => s + Number(r.seatCount || 0), 0);

      // Movie stats
      const movieMap = new Map<string, { tickets: number; revenue: number }>();
      for (const r of monthRows) {
        const title = r.movieTitle || "Khác";
        const current = movieMap.get(title) || { tickets: 0, revenue: 0 };
        current.tickets += Number(r.seatCount || 0);
        current.revenue += Number(r.amount || 0);
        movieMap.set(title, current);
      }
      const topMovies = Array.from(movieMap.entries())
        .map(([movie, stats]) => ({ movie, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

      // Payment methods
      const cashCount = monthRows.filter((r) => isCashMethod(r.paymentMethod)).length;
      const transferCount = monthRows.length - cashCount;

      const paymentTableBody: PdfTableCell[][] = [
        [{ text: "Phương thức", style: "tableHeader" }, { text: "Số GD", style: "tableHeader" }, { text: "Tỷ trọng", style: "tableHeader" }],
        [{ text: "Tiền mặt", style: "tableCell" }, { text: formatNumber(cashCount), style: "tableCell" }, { text: toPercent(cashCount, monthRows.length), style: "tableCell" }],
        [{ text: "Chuyển khoản / Cổng TT", style: "tableCell" }, { text: formatNumber(transferCount), style: "tableCell" }, { text: toPercent(transferCount, monthRows.length), style: "tableCell" }],
      ];

      const statusMap = new Map<string, number>();
      for (const r of rows) {
        const s = r.status || "other";
        statusMap.set(s, (statusMap.get(s) || 0) + 1);
      }
      const statusTableBody: PdfTableCell[][] = [
        [{ text: "Trạng thái", style: "tableHeader" }, { text: "Số lượng", style: "tableHeader" }, { text: "Tỷ trọng", style: "tableHeader" }],
        ...Array.from(statusMap.entries()).map(([st, cnt]) => [
          { text: getStatusLabel(st), style: "tableCell" },
          { text: formatNumber(cnt), style: "tableCell" },
          { text: toPercent(cnt, rows.length), style: "tableCell" },
        ]),
      ];

      const movieTableBody: PdfTableCell[][] = [
        [{ text: "#", style: "tableHeader" }, { text: "Tên phim", style: "tableHeader" }, { text: "Số vé", style: "tableHeader" }, { text: "Doanh thu", style: "tableHeader" }],
        ...topMovies.map((m, idx) => [
          { text: String(idx + 1), style: "tableCell" },
          { text: m.movie, style: "tableCell" },
          { text: formatNumber(m.tickets), style: "tableCell" },
          { text: formatVND(m.revenue), style: "tableCell" },
        ]),
      ];

      const buildMetricCard = (title: string, value: string, hint: string, bg: string): Content =>
        ({
          table: {
            widths: ["*"],
            body: [[{
              fillColor: bg,
              margin: [8, 8, 8, 8],
              stack: [
                { text: title.toUpperCase(), style: "metricLabel" },
                { text: value, style: "metricValue" },
                { text: hint, style: "metricHint" },
              ],
            }]],
          },
          layout: "noBorders",
        } as Content);

      const metricBlocks = [
        buildMetricCard("Tổng doanh thu", formatVND(totalRevenueAmount), `${formatNumber(totalTransactions)} giao dịch`, "#eef2ff"),
        buildMetricCard(`Doanh thu tháng ${currentMonth}`, formatVND(monthRevenue), `${formatNumber(monthRows.length)} giao dịch trong tháng`, "#ecfdf5"),
        buildMetricCard("Giá trị TB/giao dịch", formatVND(avgOrderValue), "Trên toàn bộ dữ liệu", "#fff7ed"),
        buildMetricCard("Số vé tháng", formatNumber(monthTickets), `${formatNumber(movieMap.size)} phim đang được thống kê`, "#fdf2f8"),
      ];

      const metricRows: Content[] = [];
      for (let i = 0; i < metricBlocks.length; i += 2) {
        metricRows.push({ columns: metricBlocks.slice(i, i + 2), columnGap: 14, margin: [0, i === 0 ? 16 : 8, 0, 0] } as unknown as Content);
      }

      const tableLayout = {
        fillColor: (rowIndex: number) => (rowIndex === 0 ? "#0f172a" : rowIndex % 2 === 0 ? "#ffffff" : "#f9fafb"),
        hLineWidth: (rowIndex: number) => (rowIndex === 0 ? 0 : 0.5),
        vLineWidth: () => 0,
        hLineColor: () => "#e5e7eb",
        paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 6, paddingBottom: () => 6,
      };

      const exportDate = new Date().toISOString().slice(0, 10);
      const { from: exportFrom, to: exportTo } = computeDateRange(exportPeriod);
      const docDefinition: TDocumentDefinitions = {
        info: { title: `Báo cáo doanh thu ${cinemaName} - ${exportPeriod} ngày - ${exportDate}` },
        pageMargins: [40, 50, 40, 60],
        defaultStyle: { font: "Roboto", fontSize: 11, color: "#0f172a" },
        content: [
          { text: "BÁO CÁO DOANH THU GIAO DỊCH", style: "header" },
          { text: `Rạp: ${cinemaName}`, style: "meta" },
          { text: `Khoảng thời gian: ${exportPeriod} ngày gần nhất (${exportFrom} → ${exportTo})`, style: "meta" },
          { text: `Phạm vi: Tháng ${currentMonth}/${currentYear} • Tổng dữ liệu: ${formatNumber(totalTransactions)} giao dịch`, style: "meta" },
          { text: `Ngày xuất: ${new Date().toLocaleString("vi-VN")}`, style: "meta", margin: [0, 0, 0, 20] },
          ...metricRows,
          { text: "Chi tiết thanh toán", style: "sectionTitle" },
          { table: { widths: ["*", "auto", "auto"], body: paymentTableBody }, layout: tableLayout },
          { text: "Tình trạng giao dịch", style: "sectionTitle" },
          { table: { widths: ["*", "auto", "auto"], body: statusTableBody }, layout: tableLayout },
          { text: "Top 10 phim bán chạy", style: "sectionTitle" },
          { table: { widths: ["auto", "*", "auto", "auto"], body: movieTableBody }, layout: tableLayout },
        ],
        styles: {
          header: { fontSize: 20, bold: true, alignment: "center", color: "#111827" },
          meta: { fontSize: 11, color: "#4b5563", alignment: "center" },
          sectionTitle: { fontSize: 14, bold: true, color: "#111827", margin: [0, 24, 0, 10] },
          metricLabel: { fontSize: 10, color: "#6b7280" },
          metricValue: { fontSize: 18, bold: true, color: "#111827", margin: [0, 4, 0, 2] },
          metricHint: { fontSize: 10, color: "#4b5563" },
          tableHeader: { color: "#ffffff", bold: true },
          tableCell: { fontSize: 11, color: "#0f172a" },
          tableCellMuted: { fontSize: 11, color: "#6b7280" },
        },
      };

      pdfMake.createPdf(docDefinition).download(`bao-cao-${cinemaName || "manager"}-${exportPeriod}ngay-${exportDate}.pdf`);
      toast({ title: "✅ Xuất thành công", description: `File PDF báo cáo ${exportPeriod} ngày đã được tải về` });
    } catch (e: unknown) {
      toast({ title: "❌ Lỗi", description: e instanceof Error ? e.message : "Xuất báo cáo thất bại", variant: "destructive" });
    } finally { setExportingType(null); }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <InternalPageHeader
        badge="Financial Intelligence"
        title={
          <div className="flex items-center gap-3">
            <span>Báo Cáo & Thống Kê</span>
            {cinemaName && (
              <span className="text-xs font-normal px-2.5 py-1 rounded-lg bg-ops-surface-dark border border-ops-border-subtle text-ops-text-secondary font-mono">
                {cinemaName}
              </span>
            )}
          </div>
        }
        description="Phân tích doanh thu chuỗi rạp, đối soát booking và xuất báo cáo tài chính"
        actions={
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => void fetchReports()}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-ops-surface hover:bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary border border-ops-border-subtle transition-all cursor-pointer"
              title="Làm mới báo cáo"
            >
              <RefreshCw className={cn("w-4 h-4 text-ops-accent-orange", loading && "animate-spin")} />
            </button>
            <button
              onClick={() => setExportDialogOpen(true)}
              disabled={exportingType !== null}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs disabled:opacity-50 transition-all shadow-lg shadow-emerald-600/20 active:scale-95 cursor-pointer"
            >
              {exportingType ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{exportingType ? "Đang xuất..." : "Xuất File Báo Cáo"}</span>
            </button>
          </div>
        }
      />

      {/* Time selector: Month & Week dropdowns (Asia/Ho_Chi_Minh) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white border border-[#E2E6EA] rounded-2xl shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#475467]">
            <Calendar className="w-4 h-4 text-[#F56A2A]" />
            <span>Thời gian báo cáo:</span>
          </div>

          {/* Month selector */}
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => {
                const newMonth = e.target.value;
                setSelectedMonth(newMonth);
                const [y, m] = newMonth.split("-").map(Number);
                const weeks = getWeeksInMonth(y, m);
                const todayVN = getVietnamToday();
                const todayDate = new Date(todayVN.year, todayVN.month - 1, todayVN.day, 12, 0, 0);
                const todayWeek = getWeekBounds(todayDate);
                const todayWeekKey = `${todayWeek.from}_${todayWeek.to}`;
                const foundToday = weeks.find((w) => w.key === todayWeekKey);
                if (foundToday) {
                  setSelectedWeekKey(foundToday.key);
                } else if (weeks.length > 0) {
                  setSelectedWeekKey(weeks[0].key);
                }
              }}
              className="appearance-none bg-[#F8FAFC] border border-[#E2E6EA] hover:border-[#D2D8DE] focus:border-[#F56A2A] focus:outline-none focus:ring-1 focus:ring-[#F56A2A] rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-[#172033] cursor-pointer transition-all shadow-sm"
            >
              {monthOptions.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#667085] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Week selector */}
          <div className="relative">
            <select
              value={selectedWeekKey}
              onChange={(e) => setSelectedWeekKey(e.target.value)}
              className="appearance-none bg-[#F8FAFC] border border-[#E2E6EA] hover:border-[#D2D8DE] focus:border-[#F56A2A] focus:outline-none focus:ring-1 focus:ring-[#F56A2A] rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-[#172033] cursor-pointer transition-all shadow-sm"
            >
              {availableWeeks.map((w) => (
                <option key={w.key} value={w.key}>
                  {w.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#667085] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Selected Range Badge */}
        {selectedWeekObj && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E6EA] text-xs font-mono text-[#475467]">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span className="font-semibold text-[#172033]">Thứ Hai ({selectedWeekObj.from})</span>
            <span>→</span>
            <span className="font-semibold text-[#172033]">Chủ Nhật ({selectedWeekObj.to})</span>
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#E2E6EA] animate-pulse" />
          ))
        ) : (
          <>
            <InternalStatCard
              label="Tổng Doanh Thu (Tuần)"
              value={fmtCurrency(totalRevenue)}
              icon={DollarSign}
              accent="brand"
              subtext={selectedWeekObj?.label || "Thứ 2 → Chủ Nhật"}
            />
            <InternalStatCard
              label="Tổng Booking (Tuần)"
              value={`${totalBookings.toLocaleString()} đơn`}
              icon={Users2}
              accent="info"
              subtext={selectedWeekObj?.label || "Thứ 2 → Chủ Nhật"}
            />
            <InternalStatCard
              label="Trung Bình / Ngày"
              value={fmtCurrency(Math.round(totalRevenue / 7))}
              icon={Percent}
              accent="warning"
              subtext="7 ngày trong tuần"
            />
            <InternalStatCard
              label="Chi Nhánh Vận Hành"
              value={cinemaName || "—"}
              icon={BarChart2}
              accent="success"
              subtext="Rạp phụ trách"
            />
          </>
        )}
      </div>

      {/* Revenue Chart Section */}
      <InternalPanel>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-base font-bold text-[#172033] flex items-center gap-2.5">
              <TrendingUp className="w-5 h-5 text-[#F56A2A]" />
              Đồ Thị Xu Hướng Doanh Thu Tuần
            </h2>
            <p className="text-xs text-[#667085] mt-1">
              Biểu đồ doanh thu 7 ngày từ Thứ Hai đến Chủ Nhật {selectedWeekObj ? `(${selectedWeekObj.label})` : ""}
            </p>
          </div>
          {!loading && revenueData.length > 0 && (
            <div className="text-left sm:text-right px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E6EA]">
              <p className="text-[10px] text-[#667085] uppercase font-mono">Bình quân / Ngày</p>
              <p className="text-sm font-bold font-mono text-[#F56A2A]">
                {fmtCurrency(Math.round(totalRevenue / 7))}
              </p>
            </div>
          )}
        </div>

        {loading ? (
          <div className="h-56 rounded-xl bg-[#F8FAFC] border border-[#E2E6EA] animate-pulse" />
        ) : revenueData.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center text-[#667085] text-sm">
            <TrendingUp className="w-10 h-10 mb-2 text-[#CBD5E1]" />
            Chưa có dữ liệu giao dịch trong tuần này
          </div>
        ) : (
          <div className="overflow-hidden">
            <RevenueLineChart data={revenueData} height={280} />
          </div>
        )}
      </InternalPanel>

      {/* Revenue Breakdown by Day (Monday -> Sunday) */}
      <InternalPanel>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#172033] flex items-center gap-2.5">
              <DollarSign className="w-5 h-5 text-[#F56A2A]" />
              Chi Tiết Doanh Thu 7 Ngày Trong Tuần
            </h2>
            <p className="text-xs text-[#667085] mt-1">
              Phân bổ tỷ trọng và số lượng vé bán ra từ Thứ Hai đến Chủ Nhật
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E6EA] animate-pulse" />
            ))}
          </div>
        ) : revenueData.length === 0 ? (
          <div className="py-12 text-center text-[#667085] text-sm">Chưa có dữ liệu đối soát</div>
        ) : (
          <div className="space-y-2">
            {revenueData.map((row, i) => {
              const info = getDayInfo(row.label);
              const rev = Number(row.revenue) || 0;
              const ratio = totalRevenue > 0 ? rev / totalRevenue : 0;
              const isToday = row.label === todayVN.dateStr;

              return (
                <div
                  key={i}
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-xl border transition-all",
                    isToday
                      ? "bg-[#FFF7ED] border-[#FDBA74]"
                      : "bg-[#F8FAFC] border-[#E2E6EA] hover:bg-white hover:border-[#D2D8DE]"
                  )}
                >
                  <div className="w-40 text-xs font-semibold text-[#172033] shrink-0 flex items-center gap-2">
                    <span
                      className={cn(
                        "w-8 py-0.5 text-center rounded text-[11px] font-bold shrink-0",
                        isToday ? "bg-[#F56A2A] text-white" : "bg-[#E2E6EA] text-[#475467]"
                      )}
                    >
                      {info.short}
                    </span>
                    <span>{info.full}, {info.formattedDate}</span>
                  </div>
                  <div className="flex-1">
                    <div className="h-2.5 rounded-full bg-[#E2E6EA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F56A2A] to-[#FB923C] transition-all duration-500"
                        style={{ width: `${Math.min(ratio * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0 min-w-[140px]">
                    <div className="text-xs font-mono font-bold text-[#172033]">
                      {fmtCurrency(rev)}
                    </div>
                    <div className="text-[11px] font-mono text-[#667085]">
                      {row.booking_count} đơn hàng ({ratio > 0 ? `${(ratio * 100).toFixed(1)}%` : "0%"})
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </InternalPanel>

      {/* ── Export Dialog Modal ── */}
      {exportDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4"
          onClick={() => setExportDialogOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E6EA] rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E6EA] pb-4">
              <h3 className="text-lg font-bold text-[#172033] flex items-center gap-2.5">
                <Download className="w-5 h-5 text-emerald-600" />
                Xuất Báo Cáo Tài Chính
              </h3>
              <button
                onClick={() => setExportDialogOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F8FAFC] text-[#667085] hover:text-[#172033] hover:bg-[#EEF2F6] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Period selector */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-[#667085] uppercase font-mono tracking-wider">
                Khoảng thời gian thống kê
              </label>
              <div className="grid grid-cols-3 gap-3">
                {EXPORT_PERIODS.map(ep => (
                  <button
                    key={ep.value}
                    onClick={() => setExportPeriod(ep.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all font-semibold text-sm cursor-pointer",
                      exportPeriod === ep.value
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-sm"
                        : "border-[#E2E6EA] bg-[#F8FAFC] hover:bg-white text-[#667085] hover:text-[#172033]"
                    )}
                  >
                    <CalendarDays className="w-5 h-5" />
                    <span>{ep.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected range info */}
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E6EA] p-3.5 text-xs font-mono text-[#667085]">
              <span>Khoảng ngày đối soát: </span>
              <span className="font-semibold text-[#172033]">
                {computeDateRange(exportPeriod).from} → {computeDateRange(exportPeriod).to}
              </span>
            </div>

            {/* Action buttons */}
            <div className="border-t border-[#E2E6EA] pt-4 flex gap-3">
              <button
                onClick={() => void exportTransactionsExcel()}
                disabled={exportingType !== null}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs disabled:opacity-50 transition-all shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                {exportingType === "excel" ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                <span>{exportingType === "excel" ? "Đang xuất..." : "Xuất Excel"}</span>
              </button>
              <button
                onClick={() => void exportRevenueReportPdf()}
                disabled={exportingType !== null}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F56A2A] hover:bg-[#E05316] text-white font-semibold text-xs disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20 cursor-pointer"
              >
                {exportingType === "pdf" ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                <span>{exportingType === "pdf" ? "Đang xuất..." : "Xuất PDF"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerReports;
