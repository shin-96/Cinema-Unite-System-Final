import React, { useState, useEffect, useCallback } from "react";
import {
  Building2,
  Save,
  Loader2,
  MapPin,
  Phone,
  Navigation,
  Layers,
} from "lucide-react";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import LocationPickerMap from "@/components/cinema/LocationPickerMap";
import {
  InternalPageHeader,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface CinemaDetail {
  id: number;
  name: string;
  address: string;
  street: string | null;
  district: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  hotline: string | null;
  status: string;
  hall_count: number;
}

const ManagerCinema: React.FC = () => {
  const { toast } = useToast();
  const [cinema, setCinema] = useState<CinemaDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    street: "",
    district: "",
    city: "",
    hotline: "",
    lat: null as number | null,
    lng: null as number | null,
  });

  const fetchCinema = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiCall<{
        success: boolean;
        data: { cinema: CinemaDetail };
      }>(API_ENDPOINTS.MANAGER_CINEMA_INFO);
      if (res.success && res.data?.cinema) {
        const c = res.data.cinema;
        setCinema(c);
        setFormData({
          name: c.name || "",
          address: c.address || "",
          street: c.street || "",
          district: c.district || "",
          city: c.city || "",
          hotline: c.hotline || "",
          lat: c.lat ? Number(c.lat) : null,
          lng: c.lng ? Number(c.lng) : null,
        });
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi",
        description:
          error instanceof Error
            ? error.message
            : "Không thể tải thông tin rạp",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCinema();
  }, [fetchCinema]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Tên rạp không được để trống",
        variant: "destructive",
      });
      return;
    }
    if (!formData.address.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Địa chỉ không được để trống",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        street: formData.street.trim() || null,
        district: formData.district.trim() || null,
        city: formData.city.trim() || null,
        hotline: formData.hotline.trim() || null,
        lat: formData.lat,
        lng: formData.lng,
      };

      const res = await apiCall<{
        success: boolean;
        data: { cinema: CinemaDetail };
      }>(API_ENDPOINTS.MANAGER_CINEMA_UPDATE, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (res.success && res.data?.cinema) {
        setCinema(res.data.cinema);
      }

      toast({
        title: "✅ Thành công",
        description: "Thông tin rạp đã được cập nhật hoàn tất",
      });
    } catch (error: unknown) {
      toast({
        title: "❌ Lỗi",
        description:
          error instanceof Error
            ? error.message
            : "Không thể cập nhật thông tin rạp",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const addressForSearch =
    [formData.street, formData.district, formData.city]
      .filter(Boolean)
      .join(", ") || formData.address;

  if (loading) {
    return (
      <div className="flex justify-center items-center py-36">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF9A45]" />
      </div>
    );
  }

  if (!cinema) {
    return (
      <div className="p-12 text-center text-[#8795AA] max-w-md mx-auto my-12 rounded-2xl border border-[#2B3C56] bg-[#101B2D]">
        <Building2 className="w-12 h-12 mx-auto mb-3 text-[#2B3C56]" />
        <h3 className="text-base font-semibold text-[#F6F8FC] mb-1">
          Chưa phân rạp quản lý
        </h3>
        <p className="text-xs text-[#8795AA]">
          Không tìm thấy thông tin rạp được gán cho tài khoản của bạn.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#F6F8FC]">
      {/* Header */}
      <InternalPageHeader
        badge="HỒ SƠ CƠ SỞ"
        title="Thông Tin Chi Nhánh Rạp"
        subtitle="Điều chỉnh địa chỉ hiển thị, đường dây nóng và tọa độ bản đồ định vị của cơ sở"
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <InternalStatusBadge
              status={cinema.status === "active" ? "active" : "inactive"}
              label={cinema.status === "active" ? "Đang hoạt động" : cinema.status}
            />
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#152238] border border-[#2B3C56] text-[#B2BED0] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#FF9A45]" />
              {cinema.hall_count} phòng chiếu
            </span>
          </div>
        }
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Info Form (5 cols) */}
        <InternalPanel className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#2B3C56]">
            <div className="w-8 h-8 rounded-xl bg-[#FF9A45]/15 border border-[#FF9A45]/30 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-[#FF9A45]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#F6F8FC]">Hồ Sơ Chi Nhánh</h3>
              <p className="text-xs text-[#8795AA] font-mono">
                Thông tin đại diện xuất hiện trên web khách hàng
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                Tên chi nhánh rạp <span className="text-[#FF9A45]">*</span>
              </label>
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Galaxy Cinema Nguyễn Du"
                className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                Địa chỉ đầy đủ <span className="text-[#FF9A45]">*</span>
              </label>
              <input
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="116 Nguyễn Du, Phường Bến Thành, Quận 1, TP.HCM"
                className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                Đường / Số nhà
              </label>
              <input
                value={formData.street}
                onChange={(e) =>
                  setFormData({ ...formData, street: e.target.value })
                }
                placeholder="116 Nguyễn Du"
                className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                  Quận / Huyện
                </label>
                <input
                  value={formData.district}
                  onChange={(e) =>
                    setFormData({ ...formData, district: e.target.value })
                  }
                  placeholder="Quận 1"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                  Thành phố / Tỉnh
                </label>
                <input
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  placeholder="TP. Hồ Chí Minh"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#FF9A45]" /> Hotline CSKH
              </label>
              <input
                value={formData.hotline}
                onChange={(e) =>
                  setFormData({ ...formData, hotline: e.target.value })
                }
                placeholder="1900 2224"
                className="w-full h-10 px-3.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] font-mono"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#FF9A45] to-[#FFB15F] text-[#0B1220] font-black text-xs hover:opacity-95 disabled:opacity-50 transition-all shadow-md shadow-[#FF9A45]/20 flex items-center justify-center gap-2 mt-4 active:scale-95"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? "Đang lưu thay đổi..." : "Lưu Thông Tin Chi Nhánh"}</span>
            </button>
          </div>
        </InternalPanel>

        {/* Right: Map Integration (7 cols) */}
        <InternalPanel className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-[#2B3C56] mb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#64A5FF]/15 border border-[#64A5FF]/30 flex items-center justify-center">
                  <Navigation className="w-4 h-4 text-[#64A5FF]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F6F8FC]">Vị Trí Tọa Độ Bản Đồ</h3>
                  <p className="text-xs text-[#8795AA] font-mono">
                    Được khách hàng sử dụng để chỉ đường và định vị rạp gần nhất
                  </p>
                </div>
              </div>

              {formData.lat && formData.lng && (
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#152238] border border-[#2B3C56] text-[#FF9A45]">
                  {formData.lat.toFixed(5)}, {formData.lng.toFixed(5)}
                </span>
              )}
            </div>

            <div className="rounded-xl overflow-hidden border border-[#2B3C56] bg-[#0B1220]">
              <LocationPickerMap
                lat={formData.lat}
                lng={formData.lng}
                onChange={(lat, lng) => setFormData({ ...formData, lat, lng })}
                className="h-[400px] w-full"
                addressToSearch={addressForSearch}
              />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#111D30] border border-[#2B3C56] text-xs text-[#8795AA] flex items-center justify-between font-mono text-[11px]">
            <span>💡 Nhấp vào vị trí bất kỳ trên bản đồ để ghim tọa độ chính xác.</span>
            <span className="text-[#8795AA]">OpenStreetMap Engine</span>
          </div>
        </InternalPanel>
      </div>
    </div>
  );
};

export default ManagerCinema;
