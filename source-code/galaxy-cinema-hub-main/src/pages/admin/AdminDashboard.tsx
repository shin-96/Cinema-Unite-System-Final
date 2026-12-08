import React from "react";
import {
  Ticket,
  Users,
  DollarSign,
  AlertTriangle,
  Film,
  Sparkles,
  Layers,
  CreditCard,
  TrendingUp,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import SeatHeatmap from "@/components/admin/SeatHeatmap";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface DashboardStats {
  today_revenue: number;
  today_tickets: number;
  today_fill_rate: number;
  vn_ratio: number;
  vn_count: number;
  international_count: number;
  changes: {
    revenue: number;
    tickets: number;
    fill_rate: number;
  };
}

interface RevenueItem {
  day: string;
  date: string;
  revenue: number;
}

interface HeatmapItem {
  row: string;
  number: number;
  booking_count: number;
}

interface HeatmapStats {
  max_booking_count: number;
  zero_booking_seats: number;
  average_booking_count: number;
}

interface RecentTransaction {
  transaction_code: string;
  customer_name: string;
  customer_phone: string;
  payment_method: string;
  amount: number;
  status: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [revenueData, setRevenueData] = React.useState<RevenueItem[]>([]);
  const [heatmapItems, setHeatmapItems] = React.useState<HeatmapItem[]>([]);
  const [heatmapStats, setHeatmapStats] = React.useState<HeatmapStats | undefined>(undefined);
  const [transactions, setTransactions] = React.useState<RecentTransaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadDashboardData = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [statsRes, revenueRes, heatmapRes, txRes] = await Promise.all([
        apiCall<ApiResponse<DashboardStats>>(API_ENDPOINTS.ADMIN_STATS),
        apiCall<ApiResponse<{ items: RevenueItem[] }>>(API_ENDPOINTS.ADMIN_REVENUE),
        apiCall<ApiResponse<{ items: HeatmapItem[]; stats: HeatmapStats }>>(API_ENDPOINTS.ADMIN_SEAT_HEATMAP),
        apiCall<ApiResponse<{ items: RecentTransaction[] }>>(API_ENDPOINTS.ADMIN_RECENT_TRANSACTIONS),
      ]);

      setStats(statsRes.data);
      setRevenueData(
        (revenueRes.data.items || []).map((item) => ({
          ...item,
          revenue: Number(item.revenue) || 0,
        }))
      );
      setHeatmapItems(heatmapRes.data.items || []);
      setHeatmapStats(heatmapRes.data.stats);
      setTransactions(txRes.data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được dữ liệu dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[500px] gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-[#F56A2A]" />
        <p className="text-sm text-[#667085]">Đang tải dữ liệu tổng quan hệ thống...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 space-y-4 max-w-xl mx-auto my-12 rounded-2xl border border-[#C94F5D]/20 bg-[#FBEDEF] p-6 text-center">
        <AlertTriangle className="w-10 h-10 text-[#C94F5D] mx-auto" />
        <h3 className="text-lg font-bold text-[#172033]">Lỗi tải dữ liệu bảng điều khiển</h3>
        <p className="text-xs text-[#667085]">{error || "Dữ liệu không phản hồi từ máy chủ"}</p>
        <button
          onClick={() => void loadDashboardData()}
          className="px-4 py-2 rounded-xl bg-[#C94F5D] hover:bg-[#B5414F] text-white text-xs font-semibold cursor-pointer"
        >
          Thử kết nối lại
        </button>
      </div>
    );
  }

  const vnRatio = stats.vn_ratio;
  const isVNRatioLow = vnRatio < 15;
  const maxRevenue = Math.max(...revenueData.map((d) => d.revenue), 1);
  const hasRevenue = revenueData.some((d) => d.revenue > 0);

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full min-w-0">
      {/* Header */}
      <InternalPageHeader
        badgeText="Quản trị hệ thống"
        title="Tổng quan hệ thống"
        subtitle="Theo dõi hoạt động kinh doanh và vận hành toàn hệ thống."
        actions={
          <button
            onClick={() => void loadDashboardData()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F0F2F5] text-[#172033] border border-[#E1E5EA] text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4 text-[#F56A2A]" />
            <span>Cập nhật số liệu</span>
          </button>
        }
      />

      {/* VN Movie Alert */}
      {isVNRatioLow && (
        <div className="flex items-center gap-3.5 p-4 bg-[#FBEDEF] border border-[#C94F5D]/25 rounded-2xl shadow-xs">
          <div className="w-12 h-12 rounded-[14px] bg-[#C94F5D]/15 border border-[#C94F5D]/25 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-[#C94F5D]" />
          </div>
          <div>
            <p className="font-bold text-[#C94F5D] text-sm">
              Cảnh báo tuân thủ: Tỷ trọng suất chiếu phim Việt Nam đang dưới chuẩn!
            </p>
            <p className="text-xs text-[#667085] mt-0.5">
              Tỷ lệ hiện tại đạt: <strong className="text-[#C94F5D]">{vnRatio.toFixed(1)}%</strong>. Luật Điện Ảnh yêu cầu tối thiểu <strong className="text-[#172033]">15%</strong> tổng số suất chiếu của cụm rạp.
            </p>
          </div>
        </div>
      )}

      {/* Bento Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng Doanh Thu Hệ Thống"
          value={`${Math.round(stats.today_revenue).toLocaleString("vi-VN")}đ`}
          change={`${stats.changes.revenue >= 0 ? "+" : ""}${stats.changes.revenue.toFixed(1)}%`}
          trend={stats.changes.revenue >= 0 ? "up" : "down"}
          subtext="So với hôm qua"
          icon={DollarSign}
          accent="brand"
        />
        <InternalStatCard
          label="Tổng Vé Đã Phát Hành"
          value={String(stats.today_tickets)}
          change={`${stats.changes.tickets >= 0 ? "+" : ""}${stats.changes.tickets.toFixed(1)}%`}
          trend={stats.changes.tickets >= 0 ? "up" : "down"}
          subtext="So với hôm qua"
          icon={Ticket}
          accent="info"
        />
        <InternalStatCard
          label="Tỷ Lệ Lấp Đầy Toàn Mạng"
          value={`${stats.today_fill_rate.toFixed(1)}%`}
          change={`${stats.changes.fill_rate >= 0 ? "+" : ""}${stats.changes.fill_rate.toFixed(1)}%`}
          trend={stats.changes.fill_rate >= 0 ? "up" : "down"}
          subtext="So với hôm qua"
          icon={Users}
          accent="warning"
        />
        <InternalStatCard
          label="Tỷ Trọng Suất Chiếu Phim Việt"
          value={`${vnRatio.toFixed(0)}%`}
          change={vnRatio >= 15 ? "Đạt chuẩn quy định" : "Dưới ngưỡng quy chuẩn"}
          trend={vnRatio >= 15 ? "up" : "down"}
          subtext="Yêu cầu tối thiểu ≥ 15%"
          icon={Film}
          accent={vnRatio >= 15 ? "success" : "danger"}
          alert={isVNRatioLow}
        />
      </div>

      {/* Charts & Ratio Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Revenue Chart (8 cols) */}
        <div className="lg:col-span-8">
          <InternalPanel>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E1E5EA] pb-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#172033] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#F56A2A]" />
                  7 Mốc Doanh Thu Gần Nhất
                </h2>
                <p className="text-xs text-[#667085] mt-0.5">Biểu đồ đối soát doanh thu chuỗi rạp (triệu VNĐ)</p>
              </div>
              <span className="text-[11px] px-3 py-1 rounded-lg bg-[#FFF0E8] border border-[#F56A2A]/20 text-[#F56A2A] font-semibold self-start sm:self-auto">
                Số liệu thời gian thực
              </span>
            </div>

            {!hasRevenue ? (
              <div className="h-52 flex items-center justify-center text-xs text-[#98A2B3]">
                Chưa ghi nhận doanh thu ở các mốc thời gian này
              </div>
            ) : (
              <div className="flex items-end justify-between gap-3 h-52 pt-4">
                {revenueData.map((item, index) => {
                  const ratio = maxRevenue > 0 ? item.revenue / maxRevenue : 0;
                  const barHeightPx = item.revenue > 0 ? Math.max(ratio * 160, 14) : 4;

                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      {/* Bar frame */}
                      <div className="w-full bg-[#F0F2F5] hover:bg-[#E1E5EA] rounded-t-xl transition-all relative flex flex-col justify-end" style={{ height: "170px" }}>
                        <div
                          className="w-full bg-gradient-to-t from-[#F56A2A] to-[#FF8C52] rounded-t-xl transition-all duration-500 shadow-xs group-hover:brightness-105"
                          style={{ height: `${barHeightPx}px` }}
                        />

                        {/* Floating tooltip */}
                        <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-[#172033] text-white text-[11px] font-medium px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 shadow-md pointer-events-none">
                          {(item.revenue / 1_000_000).toFixed(2)}M đ
                        </div>
                      </div>

                      <span className="text-[11px] text-[#667085] truncate max-w-full text-center font-medium">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </InternalPanel>
        </div>

        {/* Right: VN Movie Ratio Gauge (4 cols) */}
        <div className="lg:col-span-4">
          <InternalPanel className="h-full flex flex-col justify-between">
            <div>
              <div className="border-b border-[#E1E5EA] pb-4 mb-4">
                <h2 className="text-base font-bold text-[#172033] flex items-center gap-2">
                  <Film className="w-5 h-5 text-[#348B6A]" />
                  Tuân Thủ Tỷ Lệ Phim Việt
                </h2>
                <p className="text-xs text-[#667085] mt-0.5">Tiêu chuẩn văn hóa bắt buộc ≥15%</p>
              </div>

              {/* Circular Gauge */}
              <div className="relative w-44 h-44 mx-auto my-2">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#E1E5EA"
                    strokeWidth="10"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={isVNRatioLow ? "#C94F5D" : "#348B6A"}
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={`${Math.min(vnRatio * 2.51, 251)} 251`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn("text-3xl font-bold font-sans", isVNRatioLow ? "text-[#C94F5D]" : "text-[#348B6A]")}>
                    {vnRatio.toFixed(0)}%
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-[#667085] font-semibold">
                    Phim Việt
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-[#E2E6EA] text-xs text-center">
              <div className="p-3 rounded-xl bg-[#F1F3F5] border border-[#E2E6EA]">
                <span className="text-[#348B6A] font-bold text-lg block">{stats.vn_count}</span>
                <span className="text-[11px] text-[#667085] font-medium">Suất Phim Việt</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F1F3F5] border border-[#E2E6EA]">
                <span className="text-[#1F2937] font-bold text-lg block">{stats.international_count}</span>
                <span className="text-[11px] text-[#667085] font-medium">Suất Quốc Tế</span>
              </div>
            </div>
          </InternalPanel>
        </div>
      </div>

      {/* Seat Heatmap Section */}
      <InternalPanel>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#F56A2A]" />
            Bản Đồ Nhiệt Mức Độ Đặt Ghế Toàn Hệ Thống
          </h2>
          <p className="text-xs text-[#667085] mt-0.5">
            Thống kê tần suất lựa chọn từng tọa độ ghế ngồi giúp tối ưu giá vé và xếp lịch
          </p>
        </div>

        <SeatHeatmap items={heatmapItems} stats={heatmapStats} />
      </InternalPanel>

      {/* Recent Transactions Table */}
      <InternalPanel flush>
        <div className="p-5 border-b border-[#E2E6EA] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1F2937] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#557AA3]" />
              Giao Dịch Đặt Vé Vừa Ghi Nhận
            </h2>
            <p className="text-xs text-[#667085] mt-0.5">10 giao dịch gần nhất từ cổng thanh toán</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EA] bg-[#F1F3F5] text-[#667085] text-xs font-semibold">
                <th className="py-3 px-5">Mã giao dịch</th>
                <th className="py-3 px-5">Khách hàng</th>
                <th className="py-3 px-5">Phương thức</th>
                <th className="py-3 px-5 text-right">Số tiền</th>
                <th className="py-3 px-5 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E5EA] text-xs">
              {transactions.map((tx) => (
                <tr key={tx.transaction_code} className="hover:bg-[#F0F2F5] transition-colors">
                  <td className="py-3.5 px-5 font-bold text-[#172033]">
                    {tx.transaction_code}
                  </td>
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-[#172033] text-sm">{tx.customer_name}</p>
                    <p className="text-[#667085] text-xs mt-0.5">{tx.customer_phone}</p>
                  </td>
                  <td className="py-3.5 px-5 uppercase">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#F0F2F5] border border-[#E1E5EA] text-[#172033] font-semibold text-xs">
                      {tx.payment_method}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 font-bold text-[#F56A2A] text-right text-sm">
                    {tx.amount.toLocaleString("vi-VN")}đ
                  </td>
                  <td className="py-3.5 px-5 text-center">
                    <InternalStatusBadge
                      status={tx.status === "Success" ? "success" : tx.status === "Pending" ? "warning" : "danger"}
                      label={tx.status === "Success" ? "Thành công" : tx.status === "Pending" ? "Đang xử lý" : "Thất bại"}
                      dot
                    />
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td className="py-12 px-4 text-center text-[#98A2B3]" colSpan={5}>
                    Chưa có giao dịch nào được ghi nhận.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </InternalPanel>
    </div>
  );
};

export default AdminDashboard;
