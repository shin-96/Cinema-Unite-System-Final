import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Image as ImageIcon, Plus, Trash2, Edit, Upload, GripVertical, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiCall, getImageUrl } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api";

interface Poster {
  id: number;
  title: string | null;
  image_url: string;
  target_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export const AdminHeroBanner: React.FC = () => {
  const { toast } = useToast();
  const [posters, setPosters] = useState<Poster[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingPoster, setEditingPoster] = useState<Poster | null>(null);
  
  // Form states
  const [title, setTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPosters();
  }, []);

  const fetchPosters = async () => {
    try {
      setLoading(true);
      const res = await apiCall<{ success: boolean; data: { posters: Poster[] } }>(API_ENDPOINTS.POSTERS);
      if (res.success && res.data?.posters) {
        setPosters(res.data.posters);
      }
    } catch (error) {
      toast({
        title: "Lỗi tải dữ liệu",
        description: "Không thể lấy danh sách banner",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast({ title: "Lỗi", description: "Vui lòng chọn file hình ảnh hợp lệ", variant: "destructive" });
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const openAddModal = () => {
    setEditingPoster(null);
    setTitle("");
    setTargetUrl("");
    setIsActive(true);
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowModal(true);
  };

  const openEditModal = (poster: Poster) => {
    setEditingPoster(poster);
    setTitle(poster.title || "");
    setTargetUrl(poster.target_url || "");
    setIsActive(poster.is_active);
    setFile(null);
    setPreviewUrl(poster.image_url);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowModal(true);
  };

  const savePoster = async () => {
    if (!editingPoster && !file) {
      toast({ title: "Lỗi", description: "Vui lòng tải lên một ảnh", variant: "destructive" });
      return;
    }

    try {
      setActionLoading(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("target_url", targetUrl);
      formData.append("is_active", isActive ? "1" : "0");
      if (file) {
        formData.append("poster_image", file);
      }

      let res;
      if (editingPoster) {
        formData.append("display_order", editingPoster.display_order.toString());
        // For PUT with FormData, we need to POST and spoof or use specific backend handling
        // We registered POST to /api/posters/:id to handle multipart/form-data for updates
        res = await apiCall<{ success: boolean }>(`${API_ENDPOINTS.POSTERS}/${editingPoster.id}`, {
          method: "POST", // using POST due to PHP multipart handling
          body: formData,
          // Do not stringify formData, apiCall handles it if we adjust or fetch handles FormData natively
        });
      } else {
        const nextOrder = posters.length > 0 ? Math.max(...posters.map(p => p.display_order)) + 1 : 1;
        formData.append("display_order", nextOrder.toString());
        res = await apiCall<{ success: boolean }>(API_ENDPOINTS.POSTERS, {
          method: "POST",
          body: formData,
        });
      }

      if (res.success) {
        toast({ title: "Thành công", description: editingPoster ? "Đã cập nhật banner" : "Đã thêm banner mới" });
        setShowModal(false);
        fetchPosters();
      }
    } catch (error: any) {
      toast({ title: "Lỗi", description: error.message || "Đã xảy ra lỗi khi lưu", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const toggleStatus = async (poster: Poster, checked: boolean) => {
    try {
      const res = await apiCall<{ success: boolean }>(`${API_ENDPOINTS.POSTERS}/${poster.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_active: checked }),
      });
      if (res.success) {
        setPosters(posters.map(p => p.id === poster.id ? { ...p, is_active: checked } : p));
      }
    } catch (error) {
       toast({ title: "Lỗi", description: "Không thể thay đổi trạng thái", variant: "destructive" });
    }
  };

  const deletePoster = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa banner này?")) return;
    try {
      setActionLoading(true);
      const res = await apiCall<{ success: boolean }>(`${API_ENDPOINTS.POSTERS}/${id}`, {
        method: "DELETE",
      });
      if (res.success) {
        toast({ title: "Thành công", description: "Đã xóa banner" });
        fetchPosters();
      }
    } catch (error: any) {
      toast({ title: "Lỗi", description: error.message || "Không thể xóa banner", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Card className="bg-[#080E1A]/90 border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-xl">
      <CardHeader className="border-b border-white/5 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                Quản Lý Banner Trang Chủ
              </CardTitle>
              <CardDescription className="text-xs text-slate-400 mt-0.5">
                Upload và sắp xếp các ảnh Slider điện ảnh xuất hiện ở trang chủ
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={openAddModal}
            className="shrink-0 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold shadow-lg shadow-orange-500/25"
          >
            <Plus className="w-4 h-4 mr-2" /> Thêm Banner Mới
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
          </div>
        ) : posters.length === 0 ? (
          <div className="text-center p-8 text-slate-400 bg-[#05070B]/50 border border-white/5 rounded-xl">
            Chưa có banner nào. Hãy thêm banner đầu tiên!
          </div>
        ) : (
          <div className="space-y-3">
            {posters.map((poster, idx) => (
              <div
                key={poster.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 border border-white/10 rounded-xl bg-[#05070B]/80 hover:bg-[#0B1324] hover:border-orange-500/30 transition-all duration-200 relative overflow-hidden group"
              >
                <div className="w-7 h-7 flex items-center justify-center bg-white/5 border border-white/10 rounded-full text-xs font-bold text-orange-400 shrink-0">
                  {idx + 1}
                </div>
                <div className="h-20 w-44 shrink-0 bg-[#020408] rounded-lg overflow-hidden border border-white/10 hidden sm:block">
                  <img
                    src={getImageUrl(poster.image_url)}
                    alt="Banner"
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                      !poster.is_active && "opacity-40 grayscale"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4
                    className={`font-semibold text-sm truncate ${
                      poster.is_active ? "text-white" : "text-slate-500"
                    }`}
                  >
                    {poster.title || "Banner không có tiêu đề"}
                  </h4>
                  <a
                    href={poster.target_url || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-orange-400 hover:text-orange-300 hover:underline truncate block mt-0.5"
                  >
                    {poster.target_url || "Không gắn liên kết ngoài"}
                  </a>
                </div>
                <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5 justify-between sm:justify-end">
                  <div className="flex items-center gap-2">
                    <Label
                      className="text-xs text-slate-400 cursor-pointer"
                      htmlFor={`switch-${poster.id}`}
                    >
                      {poster.is_active ? "Đang bật" : "Đang tắt"}
                    </Label>
                    <Switch
                      id={`switch-${poster.id}`}
                      checked={poster.is_active}
                      onCheckedChange={(c) => toggleStatus(poster, c)}
                    />
                  </div>
                  <div className="w-px h-6 bg-white/10 hidden sm:block" />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditModal(poster)}
                    disabled={actionLoading}
                    className="hover:bg-white/10 text-slate-300 hover:text-orange-400"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deletePoster(poster.id)}
                    disabled={actionLoading}
                    className="hover:bg-rose-500/10 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="bg-[#080E1A] border border-white/15 text-white shadow-2xl backdrop-blur-2xl sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-white">
              {editingPoster ? "Chỉnh Sửa Banner" : "Thêm Banner Mới"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-3">
            {/* Image Upload Area */}
            <div className="grid gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Hình ảnh Banner (Tỷ lệ 21:9) *
              </Label>
              <div
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors relative bg-[#05070B]/80 ${
                  previewUrl
                    ? "border-orange-500/50"
                    : "border-white/15 hover:border-orange-500/40"
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                {previewUrl ? (
                  <div className="relative w-full aspect-[21/9] rounded-lg overflow-hidden border border-white/10 shadow-lg">
                    <img
                      src={
                        previewUrl.startsWith("blob:")
                          ? previewUrl
                          : getImageUrl(previewUrl)
                      }
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <Upload className="w-8 h-8 text-orange-400 mb-2" />
                      <span className="text-white font-medium text-xs">
                        Bấm để thay đổi ảnh khác
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="py-6 flex flex-col items-center justify-center">
                    <div className="w-12 h-12 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-center justify-center mb-3 text-orange-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-sm text-slate-200">
                      Nhấn để chọn file ảnh banner
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-[260px]">
                      Khuyến nghị ảnh tỷ lệ 21:9 chất lượng cao (1920x820)
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Tên / Tiêu đề Banner
              </Label>
              <Input
                placeholder="Ví dụ: Bom tấn hè 2026..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-[#05070B]/90 border-white/10 text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/40"
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Đường dẫn liên kết khi click
              </Label>
              <Input
                placeholder="https://... hoặc /movie/12"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="bg-[#05070B]/90 border-white/10 text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/40"
              />
              <p className="text-xs text-slate-500">
                Khách hàng click vào banner sẽ được chuyển hướng đến URL này
              </p>
            </div>

            <div className="flex items-center gap-3 mt-1 p-3 rounded-xl bg-white/5 border border-white/10">
              <Switch
                id="active-switch"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label
                htmlFor="active-switch"
                className="text-xs font-medium text-slate-300 cursor-pointer"
              >
                Kích hoạt hiển thị banner này ngay sau khi lưu
              </Label>
            </div>
          </div>
          <DialogFooter className="border-t border-white/10 pt-4 mt-2">
            <Button
              variant="outline"
              onClick={() => setShowModal(false)}
              disabled={actionLoading}
              className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
            >
              Hủy
            </Button>
            <Button
              onClick={savePoster}
              disabled={actionLoading}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold shadow-lg shadow-orange-500/25"
            >
              {actionLoading && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Lưu Banner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
