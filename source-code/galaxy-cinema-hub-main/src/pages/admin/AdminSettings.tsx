import React, { useState, useEffect } from "react";
import {
  Save,
  Clock,
  Award,
  Loader2,
  ShieldCheck,
  Crown,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { systemConfig } from "@/data/mockData";
import { SystemConfig } from "@/types/cinema";
import { apiCall, API_ENDPOINTS } from "@/lib/api";
import { AdminHeroBanner } from "@/components/admin/AdminHeroBanner";
import {
  InternalPageHeader,
  InternalPanel,
} from "@/components/internal";

const AdminSettings: React.FC = () => {
  const { toast } = useToast();
  const [config, setConfig] = useState<SystemConfig>(systemConfig);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Membership tiers from DB (ids are needed for PUT)
  const [dbTiers, setDbTiers] = useState<any[]>([]);

  useEffect(() => {
    fetchSettings();
    fetchMemberships();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await apiCall<{ success: boolean; data: any }>(
        API_ENDPOINTS.SETTINGS,
      );
      if (res.success && res.data) {
        const dbConfig = res.data;
        const mappedConfig: Partial<SystemConfig> = {};
        if (dbConfig.curfew_u13) mappedConfig.curfewTimeU13 = dbConfig.curfew_u13.substring(0, 5);
        if (dbConfig.curfew_u16) mappedConfig.curfewTimeU16 = dbConfig.curfew_u16.substring(0, 5);
        if (dbConfig.min_vietnamese_quota) mappedConfig.minVietnameseQuota = Number(dbConfig.min_vietnamese_quota);
        if (dbConfig.seat_hold_duration) mappedConfig.seatHoldDuration = Math.max(1, Math.floor(Number(dbConfig.seat_hold_duration) / 60));
        if (dbConfig.cleanup_duration) mappedConfig.defaultCleanupDuration = Number(dbConfig.cleanup_duration);
        if (dbConfig.loyalty_points_rate) mappedConfig.loyaltyPointsRate = Number(dbConfig.loyalty_points_rate);
        setConfig(prev => ({ ...prev, ...mappedConfig }));
      }
    } catch {
      toast({ title: "Lỗi tải cấu hình", description: "Không thể lấy cấu hình mới nhất từ máy chủ", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchMemberships = async () => {
    try {
      const res = await apiCall<{ success: boolean; data: { memberships: any[] } }>(
        API_ENDPOINTS.MEMBERSHIPS,
      );
      if (res.success && res.data?.memberships) {
        const tiers = res.data.memberships;
        setDbTiers(tiers);
        // Map DB tiers → local config keys (bronze/silver/gold/platinum by order)
        const tierNames = ["bronze", "silver", "gold", "platinum"];
        const sortedTiers = [...tiers].sort((a, b) => Number(a.min_points_required) - Number(b.min_points_required));
        const mappedTiers: Record<string, { minSpent: number; discount: number }> = {};
        sortedTiers.forEach((t, i) => {
          mappedTiers[tierNames[i]] = {
            minSpent: Number(t.min_points_required),
            discount: Number(t.discount_rate),
          };
        });
        setConfig(prev => ({ ...prev, membershipTiers: { ...prev.membershipTiers, ...mappedTiers } }));
      }
    } catch (error) {
      console.error("Failed to load memberships:", error);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // 1. Save system_configs (giờ giới nghiêm, booking, loyalty rate, vietnamese quota)
      const payload = {
        curfew_u13: config.curfewTimeU13 + ":00",
        curfew_u16: config.curfewTimeU16 + ":00",
        min_vietnamese_quota: config.minVietnameseQuota,
        seat_hold_duration: config.seatHoldDuration * 60,
        cleanup_duration: config.defaultCleanupDuration,
        loyalty_points_rate: config.loyaltyPointsRate,
      };

      const settingsRes = await apiCall<{ success: boolean; message: string }>(
        API_ENDPOINTS.SETTINGS,
        { method: "PUT", body: JSON.stringify(payload) }
      );
      if (!settingsRes.success) throw new Error(settingsRes.message || "Lỗi lưu system settings");

      // 2. Save membership tiers → bảng memberships
      const tierNames = ["bronze", "silver", "gold", "platinum"];
      const sortedDbTiers = [...dbTiers].sort((a, b) => Number(a.min_points_required) - Number(b.min_points_required));
      const tiersPayload = sortedDbTiers.map((dbTier, i) => ({
        id: dbTier.id,
        min_points_required: config.membershipTiers[tierNames[i] as keyof typeof config.membershipTiers]?.minSpent ?? dbTier.min_points_required,
        discount_rate: config.membershipTiers[tierNames[i] as keyof typeof config.membershipTiers]?.discount ?? dbTier.discount_rate,
      }));

      const memberRes = await apiCall<{ success: boolean; message: string }>(
        API_ENDPOINTS.MEMBERSHIPS,
        { method: "PUT", body: JSON.stringify({ tiers: tiersPayload }) }
      );
      if (!memberRes.success) throw new Error(memberRes.message || "Lỗi lưu membership tiers");

      Object.assign(systemConfig, config);
      toast({ title: "Đã lưu cấu hình", description: "Cấu hình hệ thống và hạng thành viên đã được cập nhật thành công" });

    } catch (error: any) {
      toast({ title: "Lỗi khi lưu", description: error.message || "Không thể cập nhật cấu hình hệ thống", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = (key: string, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const updateMembershipTier = (tier: string, field: string, value: number) => {
    setConfig((prev) => ({
      ...prev,
      membershipTiers: {
        ...prev.membershipTiers,
        [tier]: {
          ...prev.membershipTiers[tier as keyof typeof prev.membershipTiers],
          [field]: value,
        },
      },
    }));
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1600px] mx-auto text-ops-text-primary">
      {/* Header */}
      <InternalPageHeader
        badge="System Config OS"
        title="Cấu Hình Hệ Thống Toàn Cục"
        description="Điều chỉnh tham số vận hành rạp, tuân thủ kiểm duyệt pháp luật, quy trình đặt vé và chính sách khách hàng thân thiết"
        actions={
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-white font-semibold text-xs transition-all shadow-lg shadow-orange-500/25 disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? "Đang lưu..." : "Lưu Thay Đổi"}</span>
          </button>
        }
      />

      <div className="grid gap-6 max-w-5xl">
        {/* Hero Banner Manager */}
        <AdminHeroBanner />

        {/* Legal Compliance Settings */}
        <InternalPanel>
          <div className="border-b border-ops-border-subtle pb-4 mb-5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ops-text-primary">
                Cấu Hình Tuân Thủ Quy Định Pháp Luật
              </h2>
              <p className="text-xs text-ops-text-muted mt-0.5">
                Kiểm soát độ tuổi khán giả, giờ giới nghiêm theo Luật Điện ảnh và hạn mức phim nội địa
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="curfewU13"
                  className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
                >
                  Giờ giới nghiêm dưới 13 tuổi (HH:mm)
                </label>
                <input
                  id="curfewU13"
                  type="time"
                  value={config.curfewTimeU13}
                  onChange={(e) =>
                    updateConfig("curfewTimeU13", e.target.value)
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary focus:border-ops-accent-orange text-sm font-semibold transition-colors [color-scheme:dark]"
                />
                <p className="text-[11px] text-ops-text-muted">
                  Khách dưới 13 tuổi không được tham dự suất chiếu kết thúc sau thời điểm này (Quy chuẩn quốc gia)
                </p>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="curfewU16"
                  className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
                >
                  Giờ giới nghiêm dưới 16 tuổi (HH:mm)
                </label>
                <input
                  id="curfewU16"
                  type="time"
                  value={config.curfewTimeU16}
                  onChange={(e) =>
                    updateConfig("curfewTimeU16", e.target.value)
                  }
                  className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary focus:border-ops-accent-orange text-sm font-semibold transition-colors [color-scheme:dark]"
                />
                <p className="text-[11px] text-ops-text-muted">
                  Khách dưới 16 tuổi không được tham dự suất chiếu kết thúc sau thời điểm này
                </p>
              </div>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-ops-border-subtle">
              <label
                htmlFor="vnQuota"
                className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
              >
                Hạn mức tỷ lệ suất chiếu Phim Việt Nam tối thiểu (%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="vnQuota"
                  type="number"
                  min="0"
                  max="100"
                  value={config.minVietnameseQuota}
                  onChange={(e) =>
                    updateConfig("minVietnameseQuota", Number(e.target.value))
                  }
                  className="w-28 h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-accent-orange focus:border-ops-accent-orange text-base font-bold font-mono transition-colors"
                />
                <span className="text-xs text-ops-text-secondary font-medium">
                  % tổng số suất chiếu toàn hệ thống
                </span>
              </div>
              <p className="text-[11px] text-ops-text-muted">
                Tỷ lệ tối thiểu các suất chiếu phim Việt Nam theo quy định của Cục Điện ảnh
              </p>
            </div>
          </div>
        </InternalPanel>

        {/* Booking Settings */}
        <InternalPanel>
          <div className="border-b border-ops-border-subtle pb-4 mb-5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ops-text-primary">
                Cấu Hình Quy Trình Đặt Vé
              </h2>
              <p className="text-xs text-ops-text-muted mt-0.5">
                Thời gian tạm giữ ghế và khoảng cách giãn cách giữa các suất chiếu
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="seatHold"
                className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
              >
                Thời gian giữ ghế tạm thời (phút)
              </label>
              <input
                id="seatHold"
                type="number"
                value={config.seatHoldDuration}
                onChange={(e) =>
                  updateConfig("seatHoldDuration", Number(e.target.value))
                }
                className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-amber-400 focus:border-ops-accent-orange text-base font-bold font-mono transition-colors"
              />
              <p className="text-[11px] text-ops-text-muted">
                Thời lượng đếm ngược giữ ghế để khách thực hiện thanh toán qua VNPay/ZaloPay
              </p>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="cleanupTime"
                className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
              >
                Thời gian dọn phòng chiếu (phút)
              </label>
              <input
                id="cleanupTime"
                type="number"
                value={config.defaultCleanupDuration}
                onChange={(e) =>
                  updateConfig(
                    "defaultCleanupDuration",
                    Number(e.target.value),
                  )
                }
                className="w-full h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-accent-teal focus:border-ops-accent-orange text-base font-bold font-mono transition-colors"
              />
              <p className="text-[11px] text-ops-text-muted">
                Khoảng nghỉ tối thiểu giữa 2 suất chiếu liên tiếp trong cùng một phòng chiếu
              </p>
            </div>
          </div>
        </InternalPanel>

        {/* Loyalty Program Settings */}
        <InternalPanel>
          <div className="border-b border-ops-border-subtle pb-4 mb-5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ops-text-primary">
                Chương Trình Khách Hàng Thân Thiết (Galaxy Membership)
              </h2>
              <p className="text-xs text-ops-text-muted mt-0.5">
                Tỷ lệ tích điểm và quyền lợi chiết khấu theo từng phân hạng
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="pointsRate"
                className="text-xs font-mono uppercase tracking-wider text-ops-text-muted"
              >
                Tỷ lệ quy đổi điểm (VNĐ = 1 điểm Star)
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="pointsRate"
                  type="number"
                  value={config.loyaltyPointsRate}
                  onChange={(e) =>
                    updateConfig("loyaltyPointsRate", Number(e.target.value))
                  }
                  className="w-36 h-10 px-3.5 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-purple-400 focus:border-ops-accent-orange text-base font-bold font-mono transition-colors"
                />
                <span className="text-xs text-ops-text-secondary font-medium">
                  VNĐ chi tiêu = 1 Star Point
                </span>
              </div>
              <p className="text-[11px] text-ops-text-muted">
                Số tiền chi tiêu thực tế để hệ thống tự động cộng 1 điểm thưởng vào ví thành viên
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-ops-border-subtle">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-ops-text-muted flex items-center gap-2">
                <Award className="w-4 h-4 text-ops-accent-orange" />
                Cấu hình phân cấp 4 hạng thành viên
              </h4>

              <div className="grid gap-4 md:grid-cols-2">
                {/* Bronze */}
                <div className="p-4 bg-ops-surface-dark border border-amber-500/25 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-amber-400 flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Hạng Đồng (Bronze)
                    </h5>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      Cơ bản
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Chi tiêu tối thiểu (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.bronze.minSpent}
                        onChange={(e) =>
                          updateMembershipTier(
                            "bronze",
                            "minSpent",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-ops-text-primary text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Giảm giá vé (%)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.bronze.discount}
                        onChange={(e) =>
                          updateMembershipTier(
                            "bronze",
                            "discount",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-amber-400 text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Silver */}
                <div className="p-4 bg-ops-surface-dark border border-slate-400/25 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-slate-300 flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                      Hạng Bạc (Silver)
                    </h5>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-400/10 text-slate-300 border border-slate-400/20">
                      Thân thiết
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Chi tiêu tối thiểu (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.silver.minSpent}
                        onChange={(e) =>
                          updateMembershipTier(
                            "silver",
                            "minSpent",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-ops-text-primary text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Giảm giá vé (%)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.silver.discount}
                        onChange={(e) =>
                          updateMembershipTier(
                            "silver",
                            "discount",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-slate-200 text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Gold */}
                <div className="p-4 bg-ops-surface-dark border border-yellow-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-yellow-400 flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                      Hạng Vàng (Gold)
                    </h5>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">
                      VIP
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Chi tiêu tối thiểu (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.gold.minSpent}
                        onChange={(e) =>
                          updateMembershipTier(
                            "gold",
                            "minSpent",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-ops-text-primary text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Giảm giá vé (%)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.gold.discount}
                        onChange={(e) =>
                          updateMembershipTier(
                            "gold",
                            "discount",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-yellow-400 text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Platinum */}
                <div className="p-4 bg-ops-surface-dark border border-purple-500/35 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-purple-300 flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                      Hạng Kim Cương (Platinum)
                    </h5>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                      VVIP Elite
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Chi tiêu tối thiểu (VNĐ)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.platinum.minSpent}
                        onChange={(e) =>
                          updateMembershipTier(
                            "platinum",
                            "minSpent",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-ops-text-primary text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-ops-text-muted uppercase">
                        Giảm giá vé (%)
                      </label>
                      <input
                        type="number"
                        value={config.membershipTiers.platinum.discount}
                        onChange={(e) =>
                          updateMembershipTier(
                            "platinum",
                            "discount",
                            Number(e.target.value),
                          )
                        }
                        className="w-full h-8 px-2.5 rounded-lg bg-ops-surface border border-ops-border-subtle text-purple-300 text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </InternalPanel>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-white font-semibold text-sm transition-all shadow-lg shadow-orange-500/25 disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? "Đang lưu cấu hình..." : "Lưu Toàn Bộ Cấu Hình"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
