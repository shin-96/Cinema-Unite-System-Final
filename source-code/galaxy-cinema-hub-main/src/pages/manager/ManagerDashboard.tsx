import React, { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  Ticket,
  Clock,
  Users,
  Film,
  RefreshCw,
  ArrowRight,
  ChevronRight,
  Building2,
  BarChart2,
  Calendar,
  Armchair,
  Receipt,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiCall, API_ENDPOINTS } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalPanel,
} from "@/components/internal";

interface DashboardStats {
  cinema_id: number;
  cinema_name: string;
  today_revenue: number;
  today_tickets: number;
  today_shows: number;
  occupancy_rate: number;
  changes: { revenue: number };
}

interface RevenueItem {
  date: string;
  day: string;
  revenue: number;
}

interface UpcomingShow {
  id: number;
  movie_title: string;
  hall_name: string;
  start_time: string;
  total_seats: number;
  sold_seats: number;
}

// SVG Line Chart component (Warm Light Theme)
const LineChart: React.FC<{ data: RevenueItem[]; height?: number }> = ({
  data,
  height = 180,
}) => {
  if (!data.length) return null;
  const W = 600;
  const H = height;
  const PAD = { top: 20, right: 20, bottom: 32, left: 56 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const maxVal = Math.max(...data.map((d) => d.revenue), 1);
  const minVal = 0;
  const pts = data.map((d, i) => ({
    x: PAD.left + (i / Math.max(data.length - 1, 1)) * innerW,
    y: PAD.top + innerH - ((d.revenue - minVal) / (maxVal - minVal)) * innerH,
    revenue: d.revenue,
    day: d.day,
    date: d.date,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaD = [
    `M ${pts[0].x} ${PAD.top + innerH}`,
    ...pts.map((p) => `L ${p.x} ${p.y}`),
    `L ${pts[pts.length - 1].x} ${PAD.top + innerH}`,
    "Z",
  ].join(" ");

  // Y-axis ticks
  const yTicks = 4;
  const yLabels = Array.from({ length: yTicks + 1 }, (_, i) => {
    const val = (maxVal / yTicks) * i;
    return { val, y: PAD.top + innerH - (i / yTicks) * innerH };
  });

  const fmt = (v: number) =>
    v >= 1_000_000
      ? `${(v / 1_000_000).toFixed(1)}M`
      : v >= 1000
        ? `${(v / 1000).toFixed(0)}K`
        : `${v}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      preserveAspectRatio="none"
      style={{ height }}
    >
      <defs>
        <linearGradient id="mgr-area-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F56A2A" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#F56A2A" stopOpacity="0.0" />
        </linearGradient>
        <linearGradient id="mgr-line-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F56A2A" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {yLabels.map(({ y }, i) => (
        <line
          key={i}
          x1={PAD.left}
          y1={y}
          x2={PAD.left + innerW}
          y2={y}
          stroke="#E1E5EA"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}

      {/* Y labels */}
      {yLabels.map(({ val, y }, i) => (
        <text
          key={i}
          x={PAD.left - 8}
          y={y + 4}
          textAnchor="end"
          fill="#667085"
          fontSize="10"
          fontFamily="sans-serif"
        >
          {fmt(val)}
        </text>
      ))}

      {/* X labels */}
      {pts.map((p, i) => (
        <text
          key={i}
          x={p.x}
          y={H - 6}
          textAnchor="middle"
          fill={i === pts.length - 1 ? "#F56A2A" : "#667085"}
          fontSize="10"
          fontFamily="sans-serif"
          fontWeight={i === pts.length - 1 ? "700" : "400"}
        >
          {p.day}
        </text>
      ))}

      {/* Area fill */}
      <path d={areaD} fill="url(#mgr-area-grad)" />

      {/* Line */}
      <path
        d={pathD}
        fill="none"
        stroke="url(#mgr-line-grad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Data points */}
      {pts.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={i === pts.length - 1 ? "4" : "3"}
            fill="#FFFFFF"
            stroke="#F56A2A"
            strokeWidth="2"
          />
        </g>
      ))}
    </svg>
  );
};

export const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueItem[]>([]);
  const [upcomingShows, setUpcomingShows] = useState<UpcomingShow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await apiCall<{
        success: boolean;
        data: DashboardStats & { stats?: DashboardStats };
      }>(API_ENDPOINTS.MANAGER_DASHBOARD_STATS);
      if (res.success && res.data) {
        const statsData = (res.data as any)?.stats || res.data;
        if (statsData && typeof statsData.today_revenue !== "undefined") {
          setStats(statsData);
        }
      }
    } catch (err) {
      console.error("Failed to load manager dashboard stats:", err);
    }
  }, []);

  const fetchRevenue = useCallback(async () => {
    try {
      const res = await apiCall<{
        success: boolean;
        data: { revenue?: RevenueItem[]; items?: RevenueItem[] };
      }>(`${API_ENDPOINTS.MANAGER_DASHBOARD_REVENUE}?days=7`);
      if (res.success && res.data) {
        const revList = res.data.revenue || res.data.items || [];
        setRevenueData(revList);
      }
    } catch (err) {
      console.error("Failed to load manager dashboard revenue:", err);
    }
  }, []);

  const fetchUpcoming = useCallback(async () => {
    try {
      const res = await apiCall<{
        success: boolean;
        data: { showtimes?: UpcomingShow[]; upcoming_shows?: UpcomingShow[] };
      }>(`${API_ENDPOINTS.MANAGER_DASHBOARD_UPCOMING}?limit=5`);
      if (res.success && res.data) {
        const showList = res.data.showtimes || res.data.upcoming_shows || [];
        setUpcomingShows(showList);
      }
    } catch (err) {
      console.error("Failed to load manager upcoming shows:", err);
    }
  }, []);

  const fetchAll = useCallback(async (showRefreshingState = false) => {
    if (showRefreshingState) setIsRefreshing(true);
    setError(null);
    try {
      await Promise.all([fetchStats(), fetchRevenue(), fetchUpcoming()]);
    } catch (e) {
      setError("Không thể tải toàn bộ dữ liệu bảng điều khiển.");
    } finally {
      setLoading(false);
      if (showRefreshingState) setIsRefreshing(false);
    }
  }, [fetchStats, fetchRevenue, fetchUpcoming]);

  useEffect(() => {
    void fetchAll(false);
    const handleFocus = () => {
      void fetchAll(false);
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchAll]);

  const formatCurrency = (val: number) =>
    Math.round(val).toLocaleString("vi-VN") + " đ";

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white border border-[#E1E5EA] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-2xl bg-white border border-[#E1E5EA] animate-pulse" />
          <div className="h-72 rounded-2xl bg-white border border-[#E1E5EA] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="p-4 rounded-xl bg-[#FBEDEF] border border-[#C94F5D]/20 text-[#C94F5D] flex items-center justify-between">
          <span className="text-xs font-semibold">{error}</span>
          <button
            onClick={() => void fetchAll()}
            className="text-xs px-3 py-1.5 bg-white border border-[#C94F5D]/30 text-[#C94F5D] rounded-lg transition-colors font-semibold"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const todayRevenue = stats?.today_revenue ?? 0;
  const revenueChange = stats?.changes.revenue ?? 0;
  const todayTickets = stats?.today_tickets ?? 0;
  const todayShows = stats?.today_shows ?? 0;
  const occupancyRate = stats?.occupancy_rate ?? 0;

  return (
    <div className="space-y-6 text-[#172033]">
      {/* Header */}
      <InternalPageHeader
        badge="Quản lý rạp"
        title="Bảng Điều Khiển Quản Lý"
        subtitle={
          stats?.cinema_name
            ? `${stats.cinema_name} · Hôm nay ${new Date().toLocaleDateString("vi-VN")}`
            : "Tổng quan hoạt động và vận hành rạp"
        }
        actions={
          <button
            onClick={() => void fetchAll(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F0F2F5] text-[#172033] text-xs font-semibold transition-all border border-[#E1E5EA] shadow-xs cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-[#F56A2A]", isRefreshing && "animate-spin")} />
            <span>{isRefreshing ? "Đang cập nhật..." : "Làm mới số liệu"}</span>
          </button>
        }
      />

      {/* Hierarchical KPI Cards: 2 Primary (Doanh thu + Lấp đầy) & 2 Secondary (Vé bán + Suất chiếu) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Primary Metric 1: Doanh thu hôm nay */}
        <div className="p-5 md:p-6 rounded-xl bg-white border border-[#E2E6EA] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between hover:border-[#D2D8DE] transition-all">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-[13px] font-semibold text-[#667085]">DOANH THU HÔM NAY</span>
            <div className="w-11 h-11 rounded-xl bg-[#FFF1E8] border border-[#F56A2A]/20 flex items-center justify-center text-[#F56A2A] shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-[28px] md:text-[30px] font-bold text-[#1F2937] leading-tight font-sans tracking-tight">
              {formatCurrency(todayRevenue)}
            </p>
            <div className="flex items-center gap-1.5 text-xs mt-2">
              {revenueChange >= 0 ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#348B6A]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +{revenueChange}%
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-[#C95461]">
                  <TrendingDown className="w-3.5 h-3.5" />
                  {revenueChange}%
                </span>
              )}
              <span className="text-[#667085]">so với hôm qua</span>
            </div>
          </div>
        </div>

        {/* Primary Metric 2: Tỷ lệ lấp đầy */}
        <div className="p-5 md:p-6 rounded-xl bg-white border border-[#E2E6EA] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between hover:border-[#D2D8DE] transition-all">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-[13px] font-semibold text-[#667085]">TỶ LỆ LẤP ĐẦY</span>
            <div className="w-11 h-11 rounded-xl bg-[#FFF6E7] border border-[#C58A32]/20 flex items-center justify-center text-[#C58A32] shrink-0">
              <Armchair className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-[28px] md:text-[30px] font-bold text-[#1F2937] leading-tight font-sans tracking-tight">
              {occupancyRate}%
            </p>
            <div className="flex items-center gap-1.5 text-xs mt-2">
              <span className="text-[12px] font-medium text-[#348B6A]">
                {occupancyRate >= 70 ? "Hoạt động tối ưu" : occupancyRate >= 40 ? "Đang ổn định" : "Cần tăng cường suất"}
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Metric 1: Vé bán hôm nay */}
        <div className="p-4 md:p-5 rounded-xl bg-white border border-[#E2E6EA] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex items-center gap-3.5 hover:border-[#D2D8DE] transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#EAF6F1] border border-[#348B6A]/20 flex items-center justify-center text-[#348B6A] shrink-0">
            <Ticket className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#667085] block truncate">VÉ BÁN HÔM NAY</span>
            <p className="text-2xl font-bold text-[#1F2937] leading-tight font-sans mt-0.5">
              {todayTickets.toLocaleString("vi-VN")} vé
            </p>
            <span className="text-[11px] text-[#667085] block mt-0.5">Giao dịch trong ca</span>
          </div>
        </div>

        {/* Secondary Metric 2: Suất chiếu hôm nay */}
        <div className="p-4 md:p-5 rounded-xl bg-white border border-[#E2E6EA] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex items-center gap-3.5 hover:border-[#D2D8DE] transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4FA] border border-[#557AA3]/20 flex items-center justify-center text-[#557AA3] shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#667085] block truncate">SUẤT CHIẾU HÔM NAY</span>
            <p className="text-2xl font-bold text-[#1F2937] leading-tight font-sans mt-0.5">
              {todayShows} suất
            </p>
            <span className="text-[11px] text-[#667085] block mt-0.5">{new Date().toLocaleDateString("vi-VN")}</span>
          </div>
        </div>
      </div>

      {/* Revenue Chart + Upcoming Showtimes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <InternalPanel className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Doanh Thu 7 Ngày Gần Nhất</h3>
              <p className="text-xs text-[#667085] mt-0.5">
                Biểu đồ đối soát doanh thu chi nhánh (VNĐ)
              </p>
            </div>
            {revenueData.length > 0 && (
              <div className="text-right">
                <p className="text-[11px] text-[#667085]">Hôm nay</p>
                <p className="text-sm font-bold text-[#F56A2A]">
                  {formatCurrency(revenueData[revenueData.length - 1]?.revenue ?? 0)}
                </p>
              </div>
            )}
          </div>
          {revenueData.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-[#98A2B3] text-xs">
              Chưa có dữ liệu doanh thu
            </div>
          ) : (
            <LineChart data={revenueData} height={180} />
          )}
        </InternalPanel>

        {/* Upcoming Shows */}
        <InternalPanel className="flex flex-col space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#E1E5EA]">
            <div>
              <h3 className="text-base font-bold text-[#172033]">Suất Chiếu Sắp Tới</h3>
              <p className="text-[11px] text-[#667085] mt-0.5">
                {new Date().toLocaleDateString("vi-VN")}
              </p>
            </div>
            <button
              onClick={() => navigate("/manager/showtimes")}
              className="text-xs text-[#F56A2A] hover:text-[#EA580C] flex items-center gap-0.5 transition-colors font-semibold"
            >
              Tất cả <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-56 pr-1">
            {upcomingShows.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-[#98A2B3] text-xs py-8 gap-2">
                <Film className="w-8 h-8 opacity-25" />
                <p>Không có suất chiếu sắp tới</p>
              </div>
            ) : (
              upcomingShows.map((show) => {
                const occ =
                  show.total_seats > 0
                    ? Math.round((show.sold_seats / show.total_seats) * 100)
                    : 0;
                const occColor =
                  occ >= 70
                    ? "bg-[#348B6A]"
                    : occ >= 40
                      ? "bg-[#EFA72A]"
                      : "bg-[#C94F5D]";
                const occText =
                  occ >= 70
                    ? "text-[#348B6A]"
                    : occ >= 40
                      ? "text-[#EFA72A]"
                      : "text-[#C94F5D]";
                return (
                  <div
                    key={show.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F1F3F5] hover:bg-[#E2E6EA]/50 border border-[#E2E6EA] transition-colors"
                  >
                    <div className="shrink-0 text-center w-12">
                      <div className="text-xs font-bold text-[#F56A2A]">
                        {new Date(show.start_time).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-[10px] text-[#667085]">{show.hall_name}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1F2937] truncate">
                        {show.movie_title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-[#E2E6EA] overflow-hidden">
                          <div
                            className={cn("h-full rounded-full transition-all", occColor)}
                            style={{ width: `${occ}%` }}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-bold shrink-0",
                            occText,
                          )}
                        >
                          {occ}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </InternalPanel>
      </div>

      {/* Quick Actions */}
      <InternalPanel className="space-y-4">
        <h3 className="text-base font-bold text-[#1F2937]">Thao Tác Nhanh Chi Nhánh</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              label: "Lịch Chiếu Phim",
              icon: Film,
              path: "/manager/showtimes",
              color: "bg-[#FFF1E8] text-[#F56A2A] border border-[#F56A2A]/20",
            },
            {
              label: "Quản Lý Nhân Viên",
              icon: Users,
              path: "/manager/staff",
              color: "bg-[#EEF4FA] text-[#557AA3] border border-[#557AA3]/20",
            },
            {
              label: "Báo Cáo Doanh Thu",
              icon: BarChart2,
              path: "/manager/reports",
              color: "bg-[#EAF6F1] text-[#348B6A] border border-[#348B6A]/20",
            },
            {
              label: "Cập Nhật Rạp",
              icon: Building2,
              path: "/manager/cinema",
              color: "bg-[#FFF6E7] text-[#C58A32] border border-[#C58A32]/20",
            },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="group p-3.5 rounded-xl border border-[#E1E5EA] hover:border-[#CCD3DC] bg-white hover:bg-[#F0F2F5] transition-all duration-200 flex flex-col items-start gap-2.5 text-left shadow-2xs cursor-pointer"
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center shadow-2xs",
                  action.color,
                )}
              >
                <action.icon className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-semibold text-[#172033] group-hover:text-[#F56A2A] transition-colors">
                  {action.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#98A2B3] group-hover:text-[#F56A2A] group-hover:translate-x-1 transition-all" />
              </div>
            </button>
          ))}
        </div>
      </InternalPanel>
    </div>
  );
};

export default ManagerDashboard;
