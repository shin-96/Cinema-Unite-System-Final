import React, { useState, useEffect } from "react";
import {
  Coffee,
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Image as ImageIcon,
  TrendingUp,
  Package,
  DollarSign,
  Loader2,
  Upload,
  X,
  FileUp,
  Download,
  Popcorn,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from "lucide-react";
import * as XLSX from "xlsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { VndPriceInput } from "@/components/VndPriceInput";
import { ConcessionImage } from "@/components/ConcessionImage";

interface Concession {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  inventory_quantity?: number | null;
  created_at?: string;
}

interface Cinema {
  id: number;
  name: string;
}

// Dialogs and select menus render outside the dashboard theme.
const CONCESSION_LIGHT_THEME_CLASS_NAME =
  "[--background:#FFFFFF] [--foreground:#1F2937] [--muted-foreground:#667085] [--accent:#FFF1E8] [--accent-foreground:#9A3412] [--ring:#F56A2A]";
const CONCESSION_CONTROL_CLASS_NAME =
  "bg-white border-[#D0D5DD] text-[#1F2937] placeholder:text-[#667085] focus-visible:border-[#F56A2A] focus-visible:ring-[#F56A2A]/20 focus-visible:ring-offset-0 disabled:bg-[#F3F4F6] disabled:text-[#667085]";
const CONCESSION_SELECT_CONTENT_CLASS_NAME =
  `${CONCESSION_LIGHT_THEME_CLASS_NAME} bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl shadow-lg`;
const CONCESSION_SELECT_ITEM_CLASS_NAME =
  "cursor-pointer text-[#1F2937] focus:bg-[#FFF1E8] focus:text-[#9A3412] data-[state=checked]:bg-[#FFF1E8] data-[state=checked]:text-[#9A3412]";

const AdminConcessions: React.FC = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<Concession | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [concessions, setConcessions] = useState<Concession[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [selectedCinemaId, setSelectedCinemaId] = useState<string>("all");
  
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [inventoryQuantity, setInventoryQuantity] = useState<number>(0);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<Concession | null>(null);

  // Fetch cinemas
  useEffect(() => {
    fetchCinemas();
  }, []);

  const fetchCinemas = async () => {
    try {
      const response = await apiCall<{ success: boolean; data: { cinemas: Cinema[] } }>(API_ENDPOINTS.CINEMAS);
      if (response.success && response.data && response.data.cinemas) {
        setCinemas(response.data.cinemas);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách rạp:", error);
    }
  };

  // Fetch concessions from API
  useEffect(() => {
    fetchConcessions();
  }, [selectedCinemaId]);

  const fetchConcessions = async () => {
    try {
      setLoading(true);
      const url = selectedCinemaId !== "all" 
        ? `${API_ENDPOINTS.CONCESSIONS}?cinema_id=${selectedCinemaId}`
        : API_ENDPOINTS.CONCESSIONS;
        
      const response = await apiCall<{
        success: boolean;
        data: Concession[];
      }>(url, {
        method: "GET",
      });
      if (response.success && response.data) {
        setConcessions(response.data);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách bắp nước";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    name: "",
    category: "combo" as string,
    price: 0,
    is_available: true,
    image_url: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      category: "combo",
      price: 0,
      is_available: true,
      image_url: "",
    });
    setImageFile(null);
  };

  const handleImageFileChange = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Lỗi",
        description: "Chỉ chấp nhận file ảnh JPG, PNG, GIF hoặc WebP",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Lỗi",
        description: "Kích thước file không được vượt quá 5MB",
        variant: "destructive",
      });
      return;
    }

    setImageFile(file);
  };

  const uploadConcessionImage = async (
    file: File,
    concessionId: number,
  ): Promise<string | null> => {
    try {
      setUploadingImage(true);
      const uploadData = new FormData();
      uploadData.append("image", file);

      const response = await fetch(
        API_ENDPOINTS.CONCESSION_UPLOAD_IMAGE(concessionId),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: uploadData,
        },
      );

      const result = await response.json();
      if (result.success && result.data?.image_url) {
        return result.data.image_url;
      }

      throw new Error(result.message || "Upload ảnh thất bại");
    } catch (error) {
      toast({
        title: "Lỗi upload ảnh",
        description:
          error instanceof Error ? error.message : "Không thể upload ảnh",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadConcessionImageFromUrl = async (
    imageUrl: string,
    concessionId: number,
  ): Promise<string | null> => {
    try {
      setUploadingImage(true);

      const response = await fetch(
        API_ENDPOINTS.CONCESSION_UPLOAD_IMAGE_FROM_URL(concessionId),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ image_url: imageUrl }),
        },
      );

      const result = await response.json();
      if (result.success && result.data?.image_url) {
        return result.data.image_url;
      }

      throw new Error(result.message || "Upload ảnh từ URL thất bại");
    } catch (error) {
      toast({
        title: "Lỗi upload URL",
        description:
          error instanceof Error
            ? error.message
            : "Không thể upload ảnh từ URL",
        variant: "destructive",
      });
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const isHttpUrl = (value: string): boolean =>
    /^https?:\/\//i.test(value.trim());
  // Statistics
  const totalItems = concessions.length;
  const availableItems = concessions.filter((c) => c.is_available).length;

  // Filter
  const filteredConcessions = concessions.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesCategory =
      filterCategory === "all" ||
      item.category?.toLowerCase() === filterCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const handleEditInventory = (item: Concession) => {
    setSelectedInventoryItem(item);
    setInventoryQuantity(item.inventory_quantity ?? 0);
    setIsInventoryDialogOpen(true);
  };

  const handleUpdateInventory = async () => {
    if (!selectedInventoryItem || selectedCinemaId === "all") return;
    try {
      setLoading(true);
      await apiCall(API_ENDPOINTS.ADMIN_CONCESSION_INVENTORY(selectedInventoryItem.id), {
        method: "POST",
        body: JSON.stringify({
          cinema_id: parseInt(selectedCinemaId),
          quantity: inventoryQuantity,
        }),
      });
      toast({
        title: "Thành công",
        description: `Đã cập nhật tồn kho cho ${selectedInventoryItem.name}`,
      });
      setIsInventoryDialogOpen(false);
      fetchConcessions();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể cập nhật tồn kho";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditItem = (item: Concession) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      category: item.category || "combo",
      price: item.price,
      is_available: item.is_available,
      image_url: item.image_url || "",
    });
    setImageFile(null);
    setIsEditDialogOpen(true);
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;

    try {
      setLoading(true);

      // Upload image (file only)
      if (imageFile) {
        await uploadConcessionImage(imageFile, selectedItem.id);
      }

      await apiCall(API_ENDPOINTS.CONCESSIONS + `/${selectedItem.id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });

      toast({
        title: "Cập nhật thành công",
        description: `Đã cập nhật ${formData.name}`,
      });

      setIsEditDialogOpen(false);
      setSelectedItem(null);
      setImageFile(null);
      fetchConcessions(); // Reload data
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể cập nhật sản phẩm";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItem = async () => {
    if (!formData.name || !formData.price) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      });
      return;
    }

    const shouldUploadUrl = formData.image_url && isHttpUrl(formData.image_url);

    try {
      setLoading(true);
      const createResponse = await apiCall<{
        success: boolean;
        data?: { id?: number };
      }>(API_ENDPOINTS.CONCESSIONS, {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const createdConcessionId = Number(createResponse?.data?.id || 0);
      if (imageFile && createdConcessionId > 0) {
        const uploadedImageUrl = await uploadConcessionImage(
          imageFile,
          createdConcessionId,
        );

        if (uploadedImageUrl) {
          await apiCall(API_ENDPOINTS.CONCESSIONS + `/${createdConcessionId}`, {
            method: "PUT",
            body: JSON.stringify({ image_url: uploadedImageUrl }),
          });
        }
      } else if (shouldUploadUrl && createdConcessionId > 0) {
        await uploadConcessionImageFromUrl(
          formData.image_url,
          createdConcessionId,
        );
      }

      toast({
        title: "Tạo thành công",
        description: `Đã thêm ${formData.name}`,
      });

      setIsCreateDialogOpen(false);
      resetForm();
      fetchConcessions(); // Reload data
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể tạo sản phẩm";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (item: Concession) => {
    try {
      setLoading(true);
      await apiCall(API_ENDPOINTS.CONCESSIONS + `/${item.id}`, {
        method: "DELETE",
      });

      toast({
        title: "Đã xóa",
        description: `Đã xóa ${item.name}`,
      });

      fetchConcessions(); // Reload data
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Không thể xóa sản phẩm";
      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadge = (category: string | null) => {
    const configs: Record<
      string,
      { bg: string; text: string; border: string; label: string }
    > = {
      combo: {
        bg: "bg-[#F3E8FF]",
        text: "text-[#7E22CE]",
        border: "border-[#E9D5FF]",
        label: "Combo Ưu Đãi",
      },
      popcorn: {
        bg: "bg-[#FFFBEB]",
        text: "text-[#92400E]",
        border: "border-[#FDE68A]",
        label: "Bắp Rang",
      },
      drink: {
        bg: "bg-[#ECFEFF]",
        text: "text-[#0E7490]",
        border: "border-[#A5F3FC]",
        label: "Thức Uống",
      },
      snack: {
        bg: "bg-[#FFF1E8]",
        text: "text-[#C9501C]",
        border: "border-[#FFD6BE]",
        label: "Snack & Ăn Vặt",
      },
    };
    const config = configs[category?.toLowerCase() || "combo"] || {
      bg: "bg-slate-500/15",
      text: "text-slate-300",
      border: "border-slate-500/30",
      label: category || "Khác",
    };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-md border ${config.bg} ${config.text} ${config.border}`}
      >
        {config.label}
      </span>
    );
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as Record<
        string,
        string | number
      >[];

      const mappedData = jsonData.map(
        (row: Record<string, string | number>) => ({
          name: row["Tên sản phẩm"] || "",
          price: row["Giá (VNĐ)"] || 0,
          category:
            row["Danh mục (Combo/Drink/Snack)"] === "Combo"
              ? "combo"
              : row["Danh mục (Combo/Drink/Snack)"] === "Drink"
                ? "drink"
                : "snack",
          image_url: row["Link Ảnh sản phẩm (URL)"] || "",
        }),
      );

      const response = await apiCall<{
        success: boolean;
        data: { message: string; success_count: number; errors: string[] };
      }>(`${API_ENDPOINTS.CONCESSIONS}/import`, {
        method: "POST",
        body: JSON.stringify(mappedData),
      });

      if (response.success) {
        toast({
          title: "Import thành công",
          description:
            response.data?.message ||
            `Đã import thành công ${response.data?.success_count || 0} bắp nước`,
        });
        if (response.data?.errors && response.data.errors.length > 0) {
          console.warn("Import warning:", response.data.errors);
          toast({
            title: "Có lỗi khi import một số dòng",
            description: "Xem chi tiết lỗi trong Console",
            variant: "destructive",
          });
        }
        await fetchConcessions();
      }
    } catch (error: unknown) {
      toast({
        title: "Lỗi import",
        description:
          error instanceof Error ? error.message : "Không thể đọc file excel",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const selectedCinemaName =
    selectedCinemaId === "all"
      ? "Tất cả các rạp"
      : cinemas.find((c) => c.id.toString() === selectedCinemaId)?.name ||
        "Rạp đã chọn";

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1600px] mx-auto text-[#172033]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-600 border border-orange-500/20">
              <Popcorn className="w-3.5 h-3.5" /> GALAXY CONCESSIONS OS
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />{" "}
              Live Inventory
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#172033] flex items-center gap-3">
            Quản Lý Bắp Nước & Combo
          </h1>
          <p className="text-sm text-[#667085] mt-1">
            Quản lý danh mục F&B, định giá niêm yết và tồn kho thời gian thực
            theo từng cụm rạp
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <Button
            variant="outline"
            className="bg-white border-[#E2E6EA] hover:border-[#D2D8DE] hover:bg-[#F8F9FA] text-[#172033] transition-all font-medium"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          >
            {importing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin text-orange-500" />
            ) : (
              <FileUp className="w-4 h-4 mr-2 text-orange-500" />
            )}
            Nhập Excel
          </Button>

          <Button
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold shadow-lg shadow-orange-500/25 transition-all"
            onClick={() => {
              resetForm();
              setIsCreateDialogOpen(true);
            }}
            disabled={loading}
          >
            <Plus className="w-4 h-4 mr-2" />
            Thêm Sản Phẩm Mới
          </Button>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white border border-[#E2E6EA] rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6 relative overflow-hidden group hover:border-orange-500/40 transition-all">
          <div className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475467]">
              Tổng Mặt Hàng F&B
            </span>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-600 border border-orange-500/20">
              <Popcorn className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-[#172033]">
              {totalItems}
            </div>
            <p className="text-xs text-[#667085] mt-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-orange-500" />
              Đầy đủ combo, bắp ngọt, nước ngọt & snack
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E2E6EA] rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475467]">
              Sẵn Sàng Phục Vụ
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-[#348B6A]">
              {availableItems}
              <span className="text-sm font-normal text-[#667085] ml-2">
                / {totalItems} mặt hàng
              </span>
            </div>
            <p className="text-xs text-[#667085] mt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {totalItems > 0
                ? Math.round((availableItems / totalItems) * 100)
                : 0}
              % danh mục đang mở bán trực tuyến
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E2E6EA] rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-6 relative overflow-hidden group hover:border-blue-500/40 transition-all sm:col-span-2 lg:col-span-1">
          <div className="flex flex-row items-center justify-between pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475467]">
              Cụm Rạp Kiểm Kê
            </span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold tracking-tight text-[#172033] truncate">
              {selectedCinemaName}
            </div>
            <p className="text-xs text-[#667085] mt-1 flex items-center gap-1.5">
              {selectedCinemaId === "all"
                ? "Chọn rạp bên dưới để điều chỉnh tồn kho chi tiết"
                : "Đang hiển thị dữ liệu kho thực tế tại rạp này"}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="bg-white border-[#E2E6EA] rounded-2xl p-2">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-[280px]">
              <Select
                value={selectedCinemaId}
                onValueChange={setSelectedCinemaId}
              >
                <SelectTrigger aria-label="Chọn rạp quản lý" className={CONCESSION_CONTROL_CLASS_NAME}>
                  <SelectValue placeholder="Chọn rạp để xem/nhập kho" />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="all">
                    Tất cả rạp (Quản lý chung)
                  </SelectItem>
                  {cinemas.map((c) => (
                    <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Tìm kiếm bắp rang, nước ngọt, combo theo tên..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${CONCESSION_CONTROL_CLASS_NAME} pl-10`}
              />
            </div>

            <div className="w-full md:w-[200px]">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className={CONCESSION_CONTROL_CLASS_NAME}>
                  <SelectValue placeholder="Danh mục" />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="all">Tất cả danh mục</SelectItem>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="combo">Combo Ưu Đãi</SelectItem>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="popcorn">Bắp Rang</SelectItem>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="drink">Thức Uống</SelectItem>
                  <SelectItem className={CONCESSION_SELECT_ITEM_CLASS_NAME} value="snack">Snack & Ăn Vặt</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      {filteredConcessions.length === 0 ? (
        <div className="text-center py-16 bg-[#080E1A]/50 border border-white/5 rounded-2xl">
          <Popcorn className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">
            Không tìm thấy sản phẩm nào
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc danh mục
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredConcessions.map((item) => (
            <Card
              key={item.id}
              className="group relative bg-white border border-[#E2E6EA] hover:border-orange-300 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] bg-[#FFF8EF] overflow-hidden">
                <ConcessionImage
                  item={item}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute top-3 right-3 z-10">
                  {getCategoryBadge(item.category)}
                </div>

                {!item.is_available && (
                  <div className="absolute inset-0 bg-[#05070B]/80 backdrop-blur-xs flex items-center justify-center z-20">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase tracking-wider">
                      Tạm Hết Hàng
                    </span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="min-h-12 font-bold text-base leading-6 text-[#1F2937] group-hover:text-[#C9501C] transition-colors line-clamp-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#667085] capitalize mt-0.5">
                    Phân loại: {item.category || "Tiêu chuẩn"}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <div className="text-2xl font-bold text-[#C9501C]">
                      {Number(item.price).toLocaleString("vi-VN")}đ
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        item.is_available
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.is_available ? "bg-emerald-400" : "bg-rose-400"
                        }`}
                      />
                      {item.is_available ? "Đang bán" : "Hết hàng"}
                    </span>
                  </div>

                  {selectedCinemaId !== "all" && (
                    <div className="flex justify-between items-center text-xs bg-white/5 border border-white/5 rounded-xl px-3 py-2 mt-3">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-cyan-400" />
                        Tồn kho rạp:
                      </span>
                      <span className="font-bold text-white">
                        {item.inventory_quantity !== null &&
                        item.inventory_quantity !== undefined
                          ? item.inventory_quantity
                          : 0}{" "}
                        phần
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1 bg-white/5 hover:bg-orange-500/10 border-white/10 hover:border-orange-500/30 text-slate-200 hover:text-orange-400 transition-colors text-sm font-medium"
                    onClick={() => handleEditItem(item)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-1.5" />
                    Chỉnh Sửa
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="bg-white/5 hover:bg-white/10 border-white/10 text-slate-300"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="bg-[#080E1A] border-white/15 text-white shadow-xl min-w-[170px]"
                    >
                      <DropdownMenuLabel className="text-xs uppercase tracking-wider text-slate-400">
                        Thao tác
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-white/10" />
                      {selectedCinemaId !== "all" && (
                        <DropdownMenuItem
                          onClick={() => handleEditInventory(item)}
                          className="text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                        >
                          <Package className="w-4 h-4 mr-2" />
                          <span className="font-medium">Cập nhật tồn kho</span>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => handleEditItem(item)}
                        className="hover:bg-white/10 cursor-pointer"
                      >
                        <Edit className="w-4 h-4 mr-2 text-slate-400" />
                        Chỉnh sửa
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteItem(item)}
                        className="text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Xóa sản phẩm
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className={`${CONCESSION_LIGHT_THEME_CLASS_NAME} bg-white border border-[#E2E6EA] text-[#1F2937] shadow-2xl max-w-md max-h-[90vh] overflow-y-auto`}
          overlayClassName="bg-[#101828]/40 backdrop-blur-[2px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Edit className="w-5 h-5 text-[#F56A2A]" />
              Chỉnh Sửa Sản Phẩm
            </DialogTitle>
            <DialogDescription className="text-[#667085] text-xs">
              Cập nhật thông tin thực đơn và trạng thái bán hàng
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="edit-name"
                className="text-xs font-semibold text-[#344054]"
              >
                Tên Sản Phẩm *
              </Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={CONCESSION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-category"
                className="text-xs font-semibold text-[#344054]"
              >
                Danh Mục
              </Label>
              <Select
                value={formData.category.toLowerCase()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    category: value,
                  })
                }
              >
                <SelectTrigger
                  id="edit-category"
                  className={CONCESSION_CONTROL_CLASS_NAME}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="combo" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Combo Ưu Đãi</SelectItem>
                  <SelectItem value="popcorn" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Bắp Rang</SelectItem>
                  <SelectItem value="drink" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Thức Uống</SelectItem>
                  <SelectItem value="snack" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Snack & Ăn Vặt</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-price"
                className="text-xs font-semibold text-[#344054]"
              >
                Giá Niêm Yết (VNĐ) *
              </Label>
              <VndPriceInput
                id="edit-price"
                value={Number(formData.price)}
                onValueChange={(price) => setFormData({ ...formData, price })}
                className={CONCESSION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-[#344054]">
                Hình Ảnh Hiện Tại
              </Label>
              {selectedItem && !imageFile && (
                <div className="relative w-fit rounded-xl overflow-hidden border border-[#E2E6EA]">
                  <ConcessionImage
                    item={formData}
                    className="h-24 w-32 object-contain bg-[#FFF8EF]"
                  />
                </div>
              )}
              {imageFile && (
                <div className="flex items-center gap-2 p-2.5 bg-[#F9FAFB] border border-[#E2E6EA] rounded-xl">
                  <Upload className="w-4 h-4 text-[#C9501C]" />
                  <span className="text-xs text-[#344054] truncate">
                    {imageFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="ml-auto text-rose-600 hover:text-rose-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-image_file"
                className="text-xs font-semibold text-[#344054]"
              >
                Hoặc Tải File Ảnh Mới
              </Label>
              <Input
                id="edit-image_file"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={(e) =>
                  handleImageFileChange(e.target.files?.[0] || null)
                }
                disabled={loading || uploadingImage}
                className={`${CONCESSION_CONTROL_CLASS_NAME} file:bg-[#FFF1E8] file:border-0 file:rounded-md file:text-[#9A3412] file:text-xs file:font-semibold`}
              />
              <p className="text-xs text-[#667085]">
                Hỗ trợ định dạng JPG, PNG, WebP (Tối đa 5MB)
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-is_available"
                className="text-xs font-semibold text-[#344054]"
              >
                Trạng Thái Phục Vụ
              </Label>
              <Select
                value={formData.is_available ? "true" : "false"}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    is_available: value === "true",
                  })
                }
              >
                <SelectTrigger
                  id="edit-is_available"
                  className={CONCESSION_CONTROL_CLASS_NAME}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="true" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Còn hàng (Đang mở bán)</SelectItem>
                  <SelectItem value="false" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Hết hàng (Tạm ngưng)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="border-t border-[#E2E6EA] pt-4 mt-2">
            <Button
              variant="outline"
              className="bg-white border-[#D0D5DD] hover:bg-[#F3F4F6] text-[#344054] hover:text-[#1F2937]"
              onClick={() => {
                setIsEditDialogOpen(false);
                setImageFile(null);
              }}
            >
              Hủy
            </Button>
            <Button
              onClick={handleUpdateItem}
              disabled={uploadingImage}
              className="bg-[#F56A2A] hover:bg-[#E55A1F] text-white font-semibold shadow-sm"
            >
              {uploadingImage && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Lưu Thay Đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={`${CONCESSION_LIGHT_THEME_CLASS_NAME} bg-white border border-[#E2E6EA] text-[#1F2937] shadow-2xl max-w-md max-h-[90vh] overflow-y-auto`}
          overlayClassName="bg-[#101828]/40 backdrop-blur-[2px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1F2937] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#F56A2A]" />
              Thêm Sản Phẩm F&B Mới
            </DialogTitle>
            <DialogDescription className="text-[#667085] text-xs">
              Tạo mới sản phẩm đồ ăn, thức uống hoặc combo cho hệ thống Galaxy
              Cinema
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="create-name"
                className="text-xs font-semibold text-[#344054]"
              >
                Tên Sản Phẩm *
              </Label>
              <Input
                id="create-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Ví dụ: Combo Sweet Couple 2026..."
                className={CONCESSION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="create-category"
                className="text-xs font-semibold text-[#344054]"
              >
                Danh Mục
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    category: value,
                  })
                }
              >
                <SelectTrigger
                  id="create-category"
                  className={CONCESSION_CONTROL_CLASS_NAME}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="combo" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Combo Ưu Đãi</SelectItem>
                  <SelectItem value="popcorn" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Bắp Rang</SelectItem>
                  <SelectItem value="drink" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Thức Uống</SelectItem>
                  <SelectItem value="snack" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Snack & Ăn Vặt</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="create-price"
                className="text-xs font-semibold text-[#344054]"
              >
                Giá Niêm Yết (VNĐ) *
              </Label>
              <VndPriceInput
                id="create-price"
                value={Number(formData.price)}
                onValueChange={(price) => setFormData({ ...formData, price })}
                className={CONCESSION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="create-image_url"
                className="text-xs font-semibold text-[#344054]"
              >
                Đường Dẫn URL Hình Ảnh
              </Label>
              <Input
                id="create-image_url"
                value={formData.image_url}
                onChange={(e) =>
                  setFormData({ ...formData, image_url: e.target.value })
                }
                placeholder="https://images.unsplash.com/..."
                className={CONCESSION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-[#344054]">
                Preview Hình Ảnh
              </Label>
              {(formData.image_url || formData.name.trim()) && !imageFile && (
                <div className="relative w-fit rounded-xl overflow-hidden border border-[#E2E6EA]">
                  <ConcessionImage
                    item={formData}
                    className="h-24 w-32 object-contain bg-[#FFF8EF]"
                  />
                  {formData.image_url && (
                    <button
                      type="button"
                      aria-label="Xóa ảnh tùy chỉnh"
                      onClick={() => setFormData({ ...formData, image_url: "" })}
                      className="absolute top-1 right-1 bg-rose-500 text-white rounded-full p-1 hover:bg-rose-600 transition-colors shadow-lg"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
              {imageFile && (
                <div className="flex items-center gap-2 p-2.5 bg-[#F9FAFB] border border-[#E2E6EA] rounded-xl">
                  <Upload className="w-4 h-4 text-[#C9501C]" />
                  <span className="text-xs text-[#344054] truncate">
                    {imageFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="ml-auto text-rose-600 hover:text-rose-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="create-image_file"
                className="text-xs font-semibold text-[#344054]"
              >
                Hoặc Tải File Ảnh Lên
              </Label>
              <Input
                id="create-image_file"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={(e) =>
                  handleImageFileChange(e.target.files?.[0] || null)
                }
                disabled={loading || uploadingImage}
                className={`${CONCESSION_CONTROL_CLASS_NAME} file:bg-[#FFF1E8] file:border-0 file:rounded-md file:text-[#9A3412] file:text-xs file:font-semibold`}
              />
              <p className="text-xs text-[#667085]">
                Hỗ trợ định dạng JPG, PNG, WebP (Tối đa 5MB)
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="create-is_available"
                className="text-xs font-semibold text-[#344054]"
              >
                Trạng Thái Phục Vụ
              </Label>
              <Select
                value={formData.is_available ? "true" : "false"}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    is_available: value === "true",
                  })
                }
              >
                <SelectTrigger
                  id="create-is_available"
                  className={CONCESSION_CONTROL_CLASS_NAME}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={CONCESSION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="true" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Còn hàng (Đang mở bán)</SelectItem>
                  <SelectItem value="false" className={CONCESSION_SELECT_ITEM_CLASS_NAME}>Hết hàng (Tạm ngưng)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="border-t border-[#E2E6EA] pt-4 mt-2">
            <Button
              variant="outline"
              className="bg-white border-[#D0D5DD] hover:bg-[#F3F4F6] text-[#344054] hover:text-[#1F2937]"
              onClick={() => {
                setIsCreateDialogOpen(false);
                resetForm();
              }}
            >
              Hủy
            </Button>
            <Button
              onClick={handleCreateItem}
              disabled={uploadingImage}
              className="bg-[#F56A2A] hover:bg-[#E55A1F] text-white font-semibold shadow-sm"
            >
              {uploadingImage && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Tạo Sản Phẩm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Inventory Update Dialog */}
      <Dialog
        open={isInventoryDialogOpen}
        onOpenChange={setIsInventoryDialogOpen}
      >
        <DialogContent className="bg-[#080E1A] border border-white/15 text-white shadow-2xl backdrop-blur-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-cyan-400" />
              Cập Nhật Tồn Kho Rạp
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Thiết lập số lượng tồn kho cho{" "}
              <span className="text-orange-400 font-bold">
                {selectedInventoryItem?.name}
              </span>{" "}
              tại <span className="text-white">{selectedCinemaName}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label
                htmlFor="inventory-quantity"
                className="text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Số Lượng Tồn Kho Thực Tế
              </Label>
              <Input
                id="inventory-quantity"
                type="number"
                min="0"
                value={inventoryQuantity}
                onChange={(e) =>
                  setInventoryQuantity(parseInt(e.target.value) || 0)
                }
                className="bg-[#05070B]/90 border-white/10 text-white placeholder:text-slate-500 focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/40 text-lg font-bold"
              />
            </div>
          </div>
          <DialogFooter className="border-t border-white/10 pt-4 mt-2">
            <Button
              variant="outline"
              className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
              onClick={() => setIsInventoryDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              onClick={handleUpdateInventory}
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold shadow-lg shadow-cyan-500/25"
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Lưu Thay Đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminConcessions;
