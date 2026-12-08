import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  QrCode,
  ShoppingCart,
  History,
  ReceiptText,
  Building2,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/contexts/AppContext";
import { TicketService } from "@/services/ticket.service";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { TicketScanHistoryItem } from "@/types/api";
import {
  InternalPageHeader,
  InternalMetricCard,
  InternalPanel,
  InternalStatusBadge,
  InternalIconBox,
} from "@/components/internal";

interface PosPaymentItem {
  id: number;
  booking_code: string;
  final_price: number;
  movie_title: string;
  created_at: string;
  payment_status?: string;
  booking_status?: string;
}

const formatVND = (val: number) =>
  `${Math.round(val || 0).toLocaleString("vi-VN")}đ`;

export const StaffOverview: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recentScans, setRecentScans] = useState<TicketScanHistoryItem[]>([]);
  const [recentPayments, setRecentPayments] = useState<PosPaymentItem[]>([]);
  const [todayScanCount, setTodayScanCount] = useState<number>(0);
  const [todayPaymentTotal, setTodayPaymentTotal] = useState<number>(0);
  const [todayPaymentCount, setTodayPaymentCount] = useState<number>(0);

  const loadShiftData = async () => {
    try {
      setLoading(true);
      const todayStr = new Date().toISOString().slice(0, 10);

      // Fetch scan history
      const scanRes = await TicketService.getScanHistory(50, 0);
      const scanItems = scanRes.data?.items || [];
      setRecentScans(scanItems.slice(0, 5));

      const todayScans = scanItems.filter(
        (s) => s.scanned_at && s.scanned_at.startsWith(todayStr)
      );
      setTodayScanCount(todayScans.length > 0 ? todayScans.length : scanItems.length);

      // Fetch POS payment history
      const payRes = await apiCall<{
        success: boolean;
        data?: { items?: PosPaymentItem[] };
        items?: PosPaymentItem[];
      }>(`${API_ENDPOINTS.POS_BOOKING_HISTORY}?page=1&limit=50`);

      const payItems = payRes.data?.items || payRes.items || [];
      setRecentPayments(payItems.slice(0, 5));

      const todayPays = payItems.filter(
        (p) => p.created_at && p.created_at.startsWith(todayStr)
      );
      const activePays = todayPays.length > 0 ? todayPays : payItems;
      setTodayPaymentCount(activePays.length);
      const totalRev = activePays.reduce(
        (acc, cur) => acc + (Number(cur.final_price) || 0),
        0
      );
      setTodayPaymentTotal(totalRev);
    } catch {
      // silent fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadShiftData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <InternalPageHeader
        badgeText="Ca trực nhân viên"
        badgeIcon={<ShieldCheck className="w-3.5 h-3.5 text-[#F97335]" />}
        title="Tổng quan vận hành ca trực"
        subtitle={`Rạp trực: ${user?.cinema_name || "Cụm rạp Galaxy"} • Nhân viên: ${user?.name || user?.email || "Nhân viên"}`}
        actions={
          <button
            type="button"
            onClick={loadShiftData}
            disabled={loading}
            className="h-10 px-4 rounded-[10px] bg-white border border-[#E1E5EA] text-[#172033] hover:bg-[#F0F2F5] text-[14px] font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#F56A2A]" : "text-[#667085]"}`} />
            <span>Làm mới ca</span>
          </button>
        }
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalMetricCard
          label="LƯỢT SOÁT VÉ CA TRỰC"
          value={todayScanCount}
          icon={QrCode}
          iconColor="green"
          subtext="Ghi nhận qua cổng kiểm soát"
        />

        <InternalMetricCard
          label="ĐƠN POS ĐÃ TẠO"
          value={todayPaymentCount}
          icon={ShoppingCart}
          iconColor="orange"
          subtext="Đơn vé & combo tại quầy"
        />

        <InternalMetricCard
          label="DOANH SỐ QUẦY CA TRỰC"
          value={formatVND(todayPaymentTotal)}
          icon={ReceiptText}
          iconColor="blue"
          subtext="Tiền mặt & QR đã chốt"
        />

        <InternalMetricCard
          label="CỤM RẠP ĐANG TRỰC"
          value={user?.cinema_name || "Galaxy Cinema"}
          icon={Building2}
          iconColor="yellow"
          subtext={`Tài khoản: ${user?.email || "Nhân viên"}`}
        />
      </div>

      {/* Quick Action Station */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/staff/scanner"
          className="p-5 rounded-[14px] bg-white border border-[#E1E5EA] hover:border-[#CCD3DC] hover:bg-[#F0F2F5] transition-all flex items-center justify-between group shadow-sm"
        >
          <div className="flex items-center gap-4">
            <InternalIconBox icon={QrCode} color="green" size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold text-[#172033] group-hover:text-[#F56A2A] transition-colors">
                  Quét vé cổng vào
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF6F1] text-[#348B6A] border border-[#348B6A]/20">
                  SẴN SÀNG
                </span>
              </div>
              <p className="text-[13px] text-[#667085] mt-0.5">
                Mở camera quét QR hoặc nhập mã vé soát cổng
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#98A2B3] group-hover:text-[#F56A2A] group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/staff/pos"
          className="p-5 rounded-[14px] bg-white border border-[#E1E5EA] hover:border-[#CCD3DC] hover:bg-[#F0F2F5] transition-all flex items-center justify-between group shadow-sm"
        >
          <div className="flex items-center gap-4">
            <InternalIconBox icon={ShoppingCart} color="orange" size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold text-[#172033] group-hover:text-[#F56A2A] transition-colors">
                  Bán vé & combo (POS)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF0E8] text-[#F56A2A] border border-[#F56A2A]/20">
                  HOẠT ĐỘNG
                </span>
              </div>
              <p className="text-[13px] text-[#667085] mt-0.5">
                Chọn suất, sơ đồ ghế thời gian thực, bắp nước và in bill
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-[#98A2B3] group-hover:text-[#F56A2A] group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Two columns: Recent Scans & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Scans */}
        <InternalPanel>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E3DED7]">
            <div className="flex items-center gap-2.5">
              <InternalIconBox icon={History} color="blue" size="sm" />
              <div>
                <h3 className="text-[16px] font-bold text-[#1F2937]">
                  Lịch sử soát vé gần đây
                </h3>
                <p className="text-[12px] text-[#667085]">
                  5 lượt quét mã vé mới nhất
                </p>
              </div>
            </div>
            <Link
              to="/staff/scan-history"
              className="text-[13px] font-semibold text-[#F97335] hover:text-[#EA580C] flex items-center gap-1"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <p className="text-center py-8 text-[#98A2B3] text-[14px]">
              Chưa có lượt quét nào trong ca hiện tại.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentScans.map((scan) => {
                const isValid =
                  (scan.scan_result || "").toLowerCase().includes("hợp lệ") ||
                  (scan.scan_result || "").toLowerCase().includes("valid") ||
                  (scan.scan_result || "").toLowerCase().includes("thành công");

                return (
                  <div
                    key={scan.id}
                    className="p-3 rounded-[10px] bg-[#F8F7F4] border border-[#E3DED7] flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isValid ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2F9D72] shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#D95464] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1F2937] truncate">
                          {scan.movie_title || scan.booking_code || scan.ticket_code_input}
                        </p>
                        <p className="text-[#667085] text-[11px] font-mono truncate">
                          Mã: {scan.ticket_code_input} • {scan.scanned_at ? new Date(scan.scanned_at).toLocaleTimeString("vi-VN") : "--"}
                        </p>
                      </div>
                    </div>
                    <InternalStatusBadge
                      variant={isValid ? "success" : "danger"}
                      label={isValid ? "Hợp lệ" : "Từ chối"}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </InternalPanel>

        {/* Recent POS Orders */}
        <InternalPanel>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E3DED7]">
            <div className="flex items-center gap-2.5">
              <InternalIconBox icon={ReceiptText} color="orange" size="sm" />
              <div>
                <h3 className="text-[16px] font-bold text-[#1F2937]">
                  Giao dịch quầy POS gần đây
                </h3>
                <p className="text-[12px] text-[#667085]">
                  5 đơn thanh toán tại quầy gần nhất
                </p>
              </div>
            </div>
            <Link
              to="/staff/payment-history"
              className="text-[13px] font-semibold text-[#F97335] hover:text-[#EA580C] flex items-center gap-1"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <p className="text-center py-8 text-[#98A2B3] text-[14px]">
              Chưa có giao dịch quầy nào trong ca hiện tại.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="p-3 rounded-[10px] bg-[#F8F7F4] border border-[#E3DED7] flex items-center justify-between gap-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1F2937] truncate">
                      {pay.movie_title || "Đơn hàng quầy"}
                    </p>
                    <p className="text-[#667085] text-[11px] font-mono truncate">
                      {pay.booking_code} • {pay.created_at ? new Date(pay.created_at).toLocaleTimeString("vi-VN") : "--"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-[#F97335] font-mono">
                      {formatVND(pay.final_price)}
                    </p>
                    <InternalStatusBadge variant="success" label="Đã thu" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </InternalPanel>
      </div>
    </div>
  );
};

export default StaffOverview;
