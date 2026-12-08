import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
  Phone,
  Building2,
  UserCheck,
  Armchair,
  Layers,
  Sparkles,
  Compass,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import LocationPickerMap from "@/components/cinema/LocationPickerMap";
import { cn } from "@/lib/utils";

interface Cinema {
  id: string;
  name: string;
  address: string;
  street: string;
  district: string;
  city: string;
  lat: number | null;
  lng: number | null;
  hotline: string;
  totalRooms: number;
  totalSeats: number;
  features: string[];
  status: "active" | "maintenance" | "closed";
  manager: string;
  manager_id: number | null;
}

interface ManagerUser {
  id: number;
  email: string;
  full_name: string;
}

interface BackendCinema {
  id: number;
  name: string;
  address: string;
  street?: string;
  district?: string;
  city?: string;
  lat?: number;
  lng?: number;
  hotline?: string;
  status?: string;
  manager_name?: string;
  manager_id?: number | null;
  total_halls?: number;
  total_seats?: number;
  halls?: { id: number; name: string; total_seats: number }[];
}

const VIETNAM_CITIES = [
  "Thành phố Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
];

const HCM_DISTRICTS = [
  "Quận 1",
  "Quận 3",
  "Quận 4",
  "Quận 5",
  "Quận 6",
  "Quận 7",
  "Quận 8",
  "Quận 10",
  "Quận 11",
  "Quận 12",
  "Quận Bình Tân",
  "Quận Bình Thạnh",
  "Quận Gò Vấp",
  "Quận Phú Nhuận",
  "Quận Tân Bình",
  "Quận Tân Phú",
  "Thành phố Thủ Đức",
  "Huyện Bình Chánh",
  "Huyện Cần Giờ",
  "Huyện Củ Chi",
  "Huyện Hóc Môn",
  "Huyện Nhà Bè",
];

const HN_DISTRICTS = [
  "Quận Ba Đình",
  "Quận Bắc Từ Liêm",
  "Quận Cầu Giấy",
  "Quận Đống Đa",
  "Quận Hà Đông",
  "Quận Hai Bà Trưng",
  "Quận Hoàn Kiếm",
  "Quận Hoàng Mai",
  "Quận Long Biên",
  "Quận Nam Từ Liêm",
  "Quận Tây Hồ",
  "Quận Thanh Xuân",
  "Thị xã Sơn Tây",
  "Huyện Ba Vì",
  "Huyện Chương Mỹ",
  "Huyện Đan Phượng",
  "Huyện Đông Anh",
  "Huyện Gia Lâm",
  "Huyện Hoài Đức",
  "Huyện Mê Linh",
  "Huyện Mỹ Đức",
  "Huyện Phú Xuyên",
  "Huyện Phúc Thọ",
  "Huyện Quốc Oai",
  "Huyện Sóc Sơn",
  "Huyện Thạch Thất",
  "Huyện Thanh Oai",
  "Huyện Thanh Trì",
  "Huyện Thường Tín",
  "Huyện Ứng Hòa",
];

const DN_DISTRICTS = [
  "Quận Cẩm Lệ",
  "Quận Hải Châu",
  "Quận Liên Chiểu",
  "Quận Ngũ Hành Sơn",
  "Quận Sơn Trà",
  "Quận Thanh Khê",
  "Huyện Hòa Vang",
  "Huyện Hoàng Sa",
];

const HP_DISTRICTS = [
  "Quận Đồ Sơn",
  "Quận Dương Kinh",
  "Quận Hải An",
  "Quận Hồng Bàng",
  "Quận Kiến An",
  "Quận Lê Chân",
  "Quận Ngô Quyền",
  "Huyện An Dương",
  "Huyện An Lão",
  "Huyện Bạch Long Vĩ",
  "Huyện Cát Hải",
  "Huyện Kiến Thụy",
  "Huyện Thủy Nguyên",
  "Huyện Tiên Lãng",
  "Huyện Vĩnh Bảo",
];

const CT_DISTRICTS = [
  "Quận Bình Thủy",
  "Quận Cái Răng",
  "Quận Ninh Kiều",
  "Quận Ô Môn",
  "Quận Thốt Nốt",
  "Huyện Cờ Đỏ",
  "Huyện Phong Điền",
  "Huyện Thới Lai",
  "Huyện Vĩnh Thạnh",
];

const getDistrictsForCity = (city: string) => {
  switch (city) {
    case "Hà Nội":
      return HN_DISTRICTS;
    case "Đà Nẵng":
      return DN_DISTRICTS;
    case "Hải Phòng":
      return HP_DISTRICTS;
    case "Cần Thơ":
      return CT_DISTRICTS;
    case "Thành phố Hồ Chí Minh":
    default:
      return HCM_DISTRICTS;
  }
};

const AdminCinemas: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCinema, setSelectedCinema] = useState<Cinema | null>(null);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCategory, setSearchCategory] = useState<
    "name" | "address" | "manager"
  >("name");
  const [managers, setManagers] = useState<ManagerUser[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);

  // Hall Management State
  const [isHallsDialogOpen, setIsHallsDialogOpen] = useState(false);
  const [halls, setHalls] = useState<BackendCinema["halls"]>([]);

  const fetchManagers = async () => {
    setLoadingManagers(true);
    try {
      const res = await apiCall<{
        success: boolean;
        data: {
          users: {
            id: number;
            email: string;
            full_name: string;
            role_name?: string;
          }[];
        };
      }>(`${API_ENDPOINTS.USERS}?limit=100&role_id=4`);
      const list = (res.data?.users || []).map((u) => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name || u.email,
      }));
      setManagers(list);
    } catch {
      // silent
    } finally {
      setLoadingManagers(false);
    }
  };

  const fetchCinemas = async () => {
    try {
      setLoading(true);
      const response = await apiCall<{
        success: boolean;
        data: { cinemas: BackendCinema[] };
      }>(API_ENDPOINTS.CINEMAS);
      const backendCinemas = response.data?.cinemas || [];
      const mapped: Cinema[] = backendCinemas.map((c) => ({
        id: String(c.id),
        name: c.name,
        address: c.address,
        street: c.street || "",
        district: c.district || "",
        city: c.city || "",
        lat: c.lat ? Number(c.lat) : null,
        lng: c.lng ? Number(c.lng) : null,
        hotline: c.hotline || "1900 2224",
        totalRooms: Number(c.total_halls || c.halls?.length || 0),
        totalSeats: Number(
          c.total_seats ||
            c.halls?.reduce((sum, h) => sum + h.total_seats, 0) ||
            0,
        ),
        features: c.halls?.map((h) => h.name) || [],
        status: (c.status as "active" | "maintenance" | "closed") || "active",
        manager: c.manager_name || "Chưa gán",
        manager_id: c.manager_id || null,
      }));
      setCinemas(mapped);
    } catch (error) {
      console.error("Failed to fetch cinemas:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách rạp",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCinemas();
    fetchManagers();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    street: "",
    district: "",
    city: "Thành phố Hồ Chí Minh",
    hotline: "",
    manager_id: "" as string,
    lat: null as number | null,
    lng: null as number | null,
  });

  const filteredCinemas = cinemas.filter((cinema) => {
    const value = searchQuery.toLowerCase();
    switch (searchCategory) {
      case "address":
        return cinema.address.toLowerCase().includes(value);
      case "manager":
        return cinema.manager.toLowerCase().includes(value);
      default:
        return cinema.name.toLowerCase().includes(value);
    }
  });

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Lỗi",
        description: "Tên rạp không được để trống",
        variant: "destructive",
      });
      return false;
    }
    if (!formData.street.trim() || !formData.district || !formData.city) {
      toast({
        title: "Lỗi",
        description:
          "Vui lòng nhập đầy đủ địa chỉ (Tên đường, Quận, Thành phố)",
        variant: "destructive",
      });
      return false;
    }
    if (formData.hotline && !/^[0-9\s]+$/.test(formData.hotline)) {
      toast({
        title: "Lỗi",
        description: "Hotline chỉ được chứa số và khoảng trắng",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleAdd = async () => {
    if (!validateForm()) return;

    try {
      const fullAddress = `${formData.street}, ${formData.district}, ${formData.city}`;
      await apiCall(API_ENDPOINTS.CINEMAS, {
        method: "POST",
        body: JSON.stringify({
          name: formData.name,
          address: fullAddress,
          street: formData.street,
          district: formData.district,
          city: formData.city,
          hotline: formData.hotline,
          lat: formData.lat,
          lng: formData.lng,
          manager_id:
            formData.manager_id && formData.manager_id !== "none"
              ? Number(formData.manager_id)
              : null,
        }),
      });
      toast({
        title: "Thêm rạp thành công",
        description: `Đã thêm rạp ${formData.name}`,
      });
      setIsAddDialogOpen(false);
      setFormData({
        name: "",
        street: "",
        district: "",
        city: "Thành phố Hồ Chí Minh",
        hotline: "",
        manager_id: "",
        lat: null,
        lng: null,
      });
      await fetchCinemas();
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể thêm rạp",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (cinema: Cinema) => {
    setSelectedCinema(cinema);
    setFormData({
      name: cinema.name,
      street: cinema.street,
      district: cinema.district,
      city: cinema.city || "Thành phố Hồ Chí Minh",
      hotline: cinema.hotline,
      manager_id: cinema.manager_id ? String(cinema.manager_id) : "",
      lat: cinema.lat,
      lng: cinema.lng,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (selectedCinema) {
      if (!validateForm()) return;

      try {
        const fullAddress = `${formData.street}, ${formData.district}, ${formData.city}`;
        await apiCall(`${API_ENDPOINTS.CINEMAS}/${selectedCinema.id}`, {
          method: "PUT",
          body: JSON.stringify({
            name: formData.name,
            address: fullAddress,
            street: formData.street,
            district: formData.district,
            city: formData.city,
            hotline: formData.hotline,
            lat: formData.lat,
            lng: formData.lng,
            manager_id:
              formData.manager_id && formData.manager_id !== "none"
                ? Number(formData.manager_id)
                : null,
          }),
        });
        toast({
          title: "Cập nhật thành công",
          description: `Đã cập nhật rạp ${formData.name}`,
        });
        setIsEditDialogOpen(false);
        setFormData({
          name: "",
          street: "",
          district: "",
          city: "Thành phố Hồ Chí Minh",
          hotline: "",
          manager_id: "",
          lat: null,
          lng: null,
        });
        await fetchCinemas();
      } catch {
        toast({
          title: "Lỗi",
          description: "Không thể cập nhật rạp",
          variant: "destructive",
        });
      }
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa rạp "${name}"?`)) return;
    try {
      await apiCall(`${API_ENDPOINTS.CINEMAS}/${id}`, {
        method: "DELETE",
      });
      setCinemas(cinemas.filter((c) => c.id !== id));
      toast({
        title: "Xóa rạp thành công",
        description: `Đã xóa rạp ${name}`,
      });
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể xóa rạp",
        variant: "destructive",
      });
    }
  };

  const handleManageHalls = async (cinema: Cinema) => {
    setSelectedCinema(cinema);
    try {
      const response = await apiCall<{
        data: { halls: BackendCinema["halls"] };
      }>(API_ENDPOINTS.CINEMA_HALLS(Number(cinema.id)));
      setHalls(response.data?.halls || []);
      setIsHallsDialogOpen(true);
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách phòng chiếu",
        variant: "destructive",
      });
    }
  };

  const handleCreateHall = async () => {
    const name = prompt("Nhập tên phòng chiếu (VD: Phòng 5, IMAX...):");
    if (!name || !selectedCinema) return;

    try {
      await apiCall(API_ENDPOINTS.HALLS, {
        method: "POST",
        body: JSON.stringify({ cinema_id: selectedCinema.id, name }),
      });
      handleManageHalls(selectedCinema);
      toast({ title: "Thành công", description: "Đã thêm phòng chiếu" });
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể thêm phòng",
        variant: "destructive",
      });
    }
  };

  const handleDeleteHall = async (hallId: number) => {
    if (!confirm("Bạn có chắc muốn xóa phòng chiếu này?")) return;
    try {
      await apiCall(API_ENDPOINTS.HALL_DETAIL(hallId), { method: "DELETE" });
      if (selectedCinema) handleManageHalls(selectedCinema);
      toast({ title: "Thành công", description: "Đã xóa phòng" });
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể xóa phòng. Có thể phòng đã có suất chiếu.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "active") return <InternalBadge type="active" label="Hoạt động" />;
    if (status === "maintenance") return <InternalBadge type="upcoming" label="Bảo trì" />;
    return <InternalBadge type="inactive" label="Tạm dừng" />;
  };

  const assignedManagerIds = cinemas
    .map((c) => c.manager_id)
    .filter((id): id is number => id !== null);

  return (
    <div className="p-6 space-y-6 text-[#1F2937] min-h-screen">
      {/* Header */}
      <InternalPageHeader
        badgeText="Mạng Lưới Rạp Chiếu & Cơ Sở Vật Chất"
        badgeIcon={<Building2 className="w-3.5 h-3.5 text-[#FF9B3F]" />}
        title="Quản Lý Cụm Rạp Toàn Quốc"
        subtitle="Hệ thống chi nhánh, tọa độ GPS, phân bổ quản lý trưởng và cụm phòng chiếu"
        actions={
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="gap-2 bg-[#FF9B3F] hover:bg-[#ff8f26] text-[#09111C] font-bold rounded-xl h-11 px-5 shadow-lg shadow-[#FF9B3F]/20"
          >
            <Plus className="w-4 h-4" />
            Thêm Cụm Rạp
          </Button>
        }
      />

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#FF6A1A]" />
                Thêm Cụm Rạp Mới Vào Mạng Lưới
              </DialogTitle>
              <DialogDescription className="text-xs text-[#667085]">
                Nhập địa chỉ, hotline và định vị GPS để kích hoạt cụm rạp trên bản đồ
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Tên rạp chiếu *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="VD: Galaxy Nguyễn Du, Galaxy Sala..."
                  className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-[#667085]">Tỉnh / Thành phố *</Label>
                  <Select
                    value={formData.city}
                    onValueChange={(value) =>
                      setFormData({ ...formData, city: value, district: "" })
                    }
                  >
                    <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                      <SelectValue placeholder="Chọn thành phố" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                      {VIETNAM_CITIES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-[#667085]">Quận / Huyện *</Label>
                  <Select
                    value={formData.district}
                    onValueChange={(value) =>
                      setFormData({ ...formData, district: value })
                    }
                  >
                    <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                      <SelectValue placeholder="Chọn quận/huyện" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                      {getDistrictsForCity(formData.city).map((district) => (
                        <SelectItem key={district} value={district}>
                          {district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-[#667085]">Số nhà & Tên đường *</Label>
                  <Input
                    value={formData.street}
                    onChange={(e) =>
                      setFormData({ ...formData, street: e.target.value })
                    }
                    placeholder="VD: 116 Nguyễn Du"
                    className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-[#667085]">Hotline rạp</Label>
                  <Input
                    value={formData.hotline}
                    onChange={(e) =>
                      setFormData({ ...formData, hotline: e.target.value })
                    }
                    placeholder="1900 2224"
                    className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-[#667085]">Quản lý trưởng được gán</Label>
                  <Select
                    value={formData.manager_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, manager_id: value })
                    }
                  >
                    <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                      <SelectValue
                        placeholder={
                          loadingManagers ? "Đang nạp dữ liệu..." : "Chọn quản lý rạp"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                      <SelectItem value="none">-- Chưa gán quản lý --</SelectItem>
                      {managers.map((m) => {
                        const isAssigned = assignedManagerIds.includes(m.id);
                        return (
                          <SelectItem
                            key={m.id}
                            value={String(m.id)}
                            disabled={isAssigned}
                          >
                            {m.full_name} {isAssigned && "(Đã gán rạp khác)"}
                            <span className="text-xs text-[#98A2B3] ml-1">
                              ({m.email})
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <Label className="text-xs text-[#667085] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#FF6A1A]" />
                  Tọa độ vị trí trên bản đồ GPS
                </Label>
                <div className="rounded-xl overflow-hidden border border-[#E2E6EA]">
                  <LocationPickerMap
                    lat={formData.lat}
                    lng={formData.lng}
                    onChange={(lat, lng) =>
                      setFormData((prev) => ({ ...prev, lat, lng }))
                    }
                    addressToSearch={[
                      formData.street,
                      formData.district,
                      formData.city,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
                className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl"
              >
                Hủy
              </Button>
              <Button onClick={handleAdd} className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl">
                Khởi Tạo Cụm Rạp
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng số cụm rạp"
          value={cinemas.length}
          subtext="Phủ rộng 5 thành phố lớn"
          icon={<Building2 className="w-6 h-6 text-[#FF9B3F]" />}
          iconBg="bg-[#FF9B3F]/10"
          iconBorder="border-[#FF9B3F]/30"
        />
        <InternalStatCard
          label="Đang đón khách"
          value={cinemas.filter((c) => c.status === "active").length}
          subtext="Sẵn sàng vận hành"
          icon={<MapPin className="w-6 h-6 text-[#3DDC97]" />}
          iconBg="bg-[#3DDC97]/10"
          iconBorder="border-[#3DDC97]/30"
        />
        <InternalStatCard
          label="Tổng phòng chiếu"
          value={cinemas.reduce((sum, c) => sum + c.totalRooms, 0)}
          subtext="Tiêu chuẩn Dolby & Laser"
          icon={<Layers className="w-6 h-6 text-[#5EA1FF]" />}
          iconBg="bg-[#5EA1FF]/10"
          iconBorder="border-[#5EA1FF]/30"
        />
        <InternalStatCard
          label="Tổng ghế toàn chuỗi"
          value={cinemas.reduce((sum, c) => sum + c.totalSeats, 0).toLocaleString("vi-VN")}
          subtext="Sức chứa tối đa cùng giờ"
          icon={<Armchair className="w-6 h-6 text-purple-400" />}
          iconBg="bg-purple-500/10"
          iconBorder="border-purple-500/30"
        />
      </div>

      {/* Main Ledger Table */}
      <Card className="bg-[#101A2B] border border-[#22324A] rounded-2xl shadow-2xl overflow-hidden">
        <CardHeader className="p-5 border-b border-[#22324A] bg-[#0D1624]/70">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#132033] border border-[#22324A] flex items-center justify-center text-[#FF9B3F]">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="internal-section-title text-[#F4F7FB]">Danh Mục Cụm Rạp</CardTitle>
                <p className="text-xs text-[#A9B4C7] mt-0.5">Hệ thống danh sách rạp và phân bổ quản lý chi nhánh</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <Select
                value={searchCategory}
                onValueChange={(value: "name" | "address" | "manager") =>
                  setSearchCategory(value)
                }
              >
                <SelectTrigger className="w-40 bg-[#0F1929] border-[#263750] text-[#F4F7FB] rounded-xl text-xs h-11">
                  <SelectValue placeholder="Tìm theo..." />
                </SelectTrigger>
                <SelectContent className="bg-[#0D1624] border-[#22324A] text-[#F4F7FB] text-xs">
                  <SelectItem value="name">Tên rạp</SelectItem>
                  <SelectItem value="address">Địa chỉ</SelectItem>
                  <SelectItem value="manager">Quản lý</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative w-64">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7F8CA3]" />
                <Input
                  placeholder="Tìm kiếm rạp..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-[#0F1929] border-[#263750] text-[#F4F7FB] placeholder:text-[#7F8CA3] rounded-xl text-xs h-11"
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#22324A] bg-[#0D1624] hover:bg-transparent">
                  <TableHead className="internal-table-header text-[#A9B4C7] pl-6">Tên Cụm Rạp</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7]">Địa Chỉ</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7]">Hotline</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7]">Phòng & Ghế</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7]">Trạng Thái</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7]">Quản Lý Trưởng</TableHead>
                  <TableHead className="internal-table-header text-[#A9B4C7] text-right pr-6">Thao Tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-16 text-[#A9B4C7]">
                      Đang tải danh sách rạp...
                    </TableCell>
                  </TableRow>
                ) : filteredCinemas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-16 text-[#7F8CA3]">
                      Không tìm thấy cụm rạp nào.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCinemas.map((cinema) => (
                    <TableRow key={cinema.id} className="border-b border-[#22324A]/60 hover:bg-[#18283F]/50 transition-colors">
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#132033] border border-[#22324A] flex items-center justify-center text-[#FF9B3F] shrink-0">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="internal-cell-primary text-[#F4F7FB] hover:text-[#FF9B3F] transition-colors">
                              {cinema.name}
                            </p>
                            <span className="internal-cell-secondary text-[#7F8CA3] font-mono">ID: {cinema.id}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs text-[#A9B4C7] max-w-[240px]">
                          <MapPin className="w-3.5 h-3.5 text-[#FF9B3F] shrink-0" />
                          <span className="truncate">{cinema.address}</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs font-mono text-[#F4F7FB]">
                          <Phone className="w-3.5 h-3.5 text-[#5EA1FF] shrink-0" />
                          <span>{cinema.hotline}</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-xs">
                          <span className="font-mono font-bold text-[#F4F7FB]">{cinema.totalRooms} phòng</span>
                          <span className="text-[#7F8CA3] text-[11px] block font-mono">
                            {cinema.totalSeats} ghế ngồi
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>{getStatusBadge(cinema.status)}</TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs text-[#F4F7FB]">
                          <UserCheck className="w-3.5 h-3.5 text-[#3DDC97] shrink-0" />
                          <span className="truncate">{cinema.manager}</span>
                        </div>
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <InternalTableAction
                            icon={<Layers className="w-4 h-4" />}
                            tooltip="Quản lý phòng chiếu"
                            actionType="view"
                            onClick={() => handleManageHalls(cinema)}
                          />
                          <InternalTableAction
                            icon={<Edit className="w-4 h-4" />}
                            tooltip="Chỉnh sửa rạp"
                            actionType="edit"
                            onClick={() => handleEdit(cinema)}
                          />
                          <InternalTableAction
                            icon={<Trash2 className="w-4 h-4" />}
                            tooltip="Xóa rạp"
                            actionType="delete"
                            onClick={() => handleDelete(cinema.id, cinema.name)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Cinema Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Edit className="w-5 h-5 text-amber-500" />
              Chỉnh Sửa Thông Tin Cụm Rạp
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              Cập nhật thông tin rạp {selectedCinema?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Tên rạp *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Tỉnh / Thành phố *</Label>
                <Select
                  value={formData.city}
                  onValueChange={(value) =>
                    setFormData({ ...formData, city: value, district: "" })
                  }
                >
                  <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                    <SelectValue placeholder="Chọn thành phố" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                    {VIETNAM_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Quận / Huyện *</Label>
                <Select
                  value={formData.district}
                  onValueChange={(value) =>
                    setFormData({ ...formData, district: value })
                  }
                >
                  <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                    <SelectValue placeholder="Chọn quận/huyện" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                    {getDistrictsForCity(formData.city).map((district) => (
                      <SelectItem key={district} value={district}>
                        {district}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Tên đường & Số nhà *</Label>
                <Input
                  value={formData.street}
                  onChange={(e) =>
                    setFormData({ ...formData, street: e.target.value })
                  }
                  className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Hotline</Label>
                <Input
                  value={formData.hotline}
                  onChange={(e) =>
                    setFormData({ ...formData, hotline: e.target.value })
                  }
                  className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Quản lý rạp</Label>
                <Select
                  value={formData.manager_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, manager_id: value })
                  }
                >
                  <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                    <SelectValue placeholder="Chọn quản lý rạp" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                    <SelectItem value="none">-- Chưa gán quản lý --</SelectItem>
                    {managers.map((m) => {
                      const isAssigned =
                        assignedManagerIds.includes(m.id) &&
                        m.id !== selectedCinema?.manager_id;
                      return (
                        <SelectItem
                          key={m.id}
                          value={String(m.id)}
                          disabled={isAssigned}
                        >
                          {m.full_name} {isAssigned && "(Đã gán rạp khác)"}
                          <span className="text-xs text-[#98A2B3] ml-1">
                            ({m.email})
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <Label className="text-xs text-[#667085]">Tọa độ vị trí GPS</Label>
              <div className="rounded-xl overflow-hidden border border-[#E2E6EA]">
                <LocationPickerMap
                  lat={formData.lat}
                  lng={formData.lng}
                  onChange={(lat, lng) =>
                    setFormData((prev) => ({ ...prev, lat, lng }))
                  }
                  addressToSearch={[
                    formData.street,
                    formData.district,
                    formData.city,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl"
            >
              Hủy
            </Button>
            <Button onClick={handleUpdate} className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl">
              Cập Nhật Rạp
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hall Management Dialog */}
      <Dialog open={isHallsDialogOpen} onOpenChange={setIsHallsDialogOpen}>
        <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-3xl rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-500" />
              Quản Lý Phòng Chiếu - {selectedCinema?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              Thêm phòng chiếu và chuyển đến studio ma trận ghế
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="flex justify-end">
              <Button onClick={handleCreateHall} className="gap-1.5 bg-[#FF6A1A] hover:bg-[#e5590f] text-white rounded-xl text-xs h-9 font-bold">
                <Plus className="w-3.5 h-3.5" /> Thêm Phòng
              </Button>
            </div>

            <div className="border border-[#E2E6EA] rounded-xl overflow-hidden bg-white">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-[#E2E6EA] bg-[#F1F3F5]">
                    <TableHead className="text-xs text-[#667085] pl-4 font-semibold">Tên Phòng Chiếu</TableHead>
                    <TableHead className="text-xs text-[#667085] font-semibold">Số Ghế Khả Dụng</TableHead>
                    <TableHead className="text-xs text-[#667085] font-semibold">Trạng Thái</TableHead>
                    <TableHead className="text-xs text-[#667085] text-right pr-4 font-semibold">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {halls?.map((hall) => (
                    <TableRow key={hall.id} className="border-b border-[#E2E6EA] hover:bg-[#F8F9FA]">
                      <TableCell className="font-bold text-[#1F2937] text-sm pl-4">{hall.name}</TableCell>
                      <TableCell className="font-mono text-xs text-[#667085]">{hall.total_seats} ghế</TableCell>
                      <TableCell>
                        <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/30 text-xs">
                          Sẵn sàng
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2 pr-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl text-xs h-8"
                          onClick={() => {
                            setIsHallsDialogOpen(false);
                            navigate(`/admin/seats?hallId=${hall.id}&cinemaId=${selectedCinema?.id}`);
                          }}
                        >
                          <Armchair className="w-3.5 h-3.5 mr-1 text-[#FF6A1A]" />
                          Thiết lập sơ đồ
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-[#667085] hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          onClick={() => handleDeleteHall(hall.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!halls || halls.length === 0) && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center py-8 text-[#98A2B3] text-xs"
                      >
                        Chưa có phòng chiếu nào tại cụm rạp này
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCinemas;
