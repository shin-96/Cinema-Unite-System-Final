import React, { useState, useEffect, useCallback } from "react";
import {
  Package,
  Edit,
  AlertTriangle,
  Search,
  CheckCircle,
  RefreshCw,
  Utensils,
  X,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { ConcessionImage } from "@/components/ConcessionImage";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalSearchBar,
} from "@/components/internal";

interface ConcessionWithInventory {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  inventory_quantity: number;
}

const getCategoryLabel = (cat: string | null) => {
  const map: Record<string, string> = {
    combo: "Combo Tiết Kiệm",
    popcorn: "Bắp Rang Bơ",
    drink: "Nước Giải Khát",
    snack: "Snack Ăn Kèm",
  };
  return map[cat?.toLowerCase() || ""] || cat || "Khác";
};

const getCategoryBadgeStyle = (cat: string | null) => {
  const c = cat?.toLowerCase() || "";
  if (c.includes("combo"))
    return "bg-[#64A5FF]/15 border-[#64A5FF]/30 text-[#64A5FF]";
  if (c.includes("popcorn") || c.includes("bắp"))
    return "bg-[#FF9A45]/15 border-[#FF9A45]/30 text-[#FF9A45]";
  if (c.includes("drink") || c.includes("nước"))
    return "bg-[#54D6E8]/15 border-[#54D6E8]/30 text-[#54D6E8]";
  if (c.includes("snack"))
    return "bg-[#F8C45A]/15 border-[#F8C45A]/30 text-[#F8C45A]";
  return "bg-[#152238] border-[#2B3C56] text-[#8795AA]";
};

const LOW_STOCK_THRESHOLD = 5;

const ManagerConcessions: React.FC = () => {
  const { toast } = useToast();
  const [items, setItems] = useState<ConcessionWithInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editItem, setEditItem] = useState<ConcessionWithInventory | null>(null);
  const [editQuantity, setEditQuantity] = useState<number>(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiCall<{
        success: boolean;
        data: { concessions: ConcessionWithInventory[]; cinema_id: number };
      }>(API_ENDPOINTS.MANAGER_CONCESSIONS);
      if (res.success && res.data?.concessions) {
        setItems(res.data.concessions);
      }
    } catch (err: unknown) {
      toast({
        title: "Lỗi",
        description:
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách sản phẩm",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleEditOpen = (item: ConcessionWithInventory) => {
    setEditItem(item);
    setEditQuantity(item.inventory_quantity);
    setEditDialogOpen(true);
  };

  const handleSaveInventory = async () => {
    if (!editItem) return;
    try {
      setSaving(true);
      await apiCall(API_ENDPOINTS.MANAGER_CONCESSION_INVENTORY(editItem.id), {
        method: "POST",
        body: JSON.stringify({ quantity: editQuantity }),
      });
      toast({
        title: "✅ Cập nhật thành công",
        description: `Tồn kho "${editItem.name}" đã được cập nhật: ${editQuantity} đơn vị`,
      });
      setEditDialogOpen(false);
      setEditItem(null);
      void fetchItems();
    } catch (err: unknown) {
      toast({
        title: "❌ Lỗi",
        description:
          err instanceof Error
            ? err.message
            : "Không thể cập nhật tồn kho",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const lowStockItems = items.filter(
    (i) => i.inventory_quantity > 0 && i.inventory_quantity < LOW_STOCK_THRESHOLD,
  ).length;

  const outOfStockItems = items.filter((i) => i.inventory_quantity <= 0).length;

  return (
    <div className="space-y-6 text-[#F6F8FC]">
      {/* Header */}
      <InternalPageHeader
        badge="TỒN KHO & BẮP NƯỚC"
        title="Quản Lý Tồn Kho Bắp Nước"
        subtitle="Kiểm kê và điều chỉnh số lượng tồn kho theo thời gian thực tại cụm rạp"
        actions={
          <button
            onClick={() => void fetchItems()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#152238] hover:bg-[#1A2941] text-[#B2BED0] hover:text-[#F6F8FC] border border-[#2B3C56] text-xs font-semibold transition-all shadow-sm"
          >
            <RefreshCw
              className={cn(
                "w-3.5 h-3.5 text-[#FF9A45]",
                loading && "animate-spin",
              )}
            />
            <span>Làm mới tồn kho</span>
          </button>
        }
      />

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <InternalStatCard
          label="Tổng Mặt Hàng"
          value={`${items.length} món`}
          subtext="Danh mục hoạt động"
          icon={<Package className="w-5 h-5 text-[#64A5FF]" />}
        />

        <InternalStatCard
          label="Sắp Hết Hàng"
          value={`${lowStockItems} món`}
          subtext={`Dưới ${LOW_STOCK_THRESHOLD} đơn vị`}
          icon={<AlertTriangle className="w-5 h-5 text-[#F8C45A]" />}
        />

        <InternalStatCard
          label="Hết Hàng"
          value={`${outOfStockItems} món`}
          subtext="Tự động ẩn khỏi POS"
          icon={<AlertCircle className="w-5 h-5 text-[#FF7084]" />}
        />
      </div>

      {/* Search Input */}
      <InternalSearchBar
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Tìm kiếm bắp nước, combo theo tên món..."
      />

      {/* Products Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-[#152238]/60 animate-pulse border border-[#2B3C56]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <InternalPanel className="py-20 text-center">
          <Utensils className="w-10 h-10 mx-auto mb-2 text-[#2B3C56]" />
          <h3 className="text-base font-semibold text-[#B2BED0]">
            Không tìm thấy sản phẩm nào
          </h3>
          <p className="text-xs text-[#8795AA] mt-1">
            Vui lòng thử lại với từ khóa khác.
          </p>
        </InternalPanel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isOutOfStock = item.inventory_quantity <= 0;
            const isLowStock =
              item.inventory_quantity > 0 &&
              item.inventory_quantity < LOW_STOCK_THRESHOLD;

            return (
              <div
                key={item.id}
                className={cn(
                  "rounded-2xl border bg-[#101B2D] p-4 transition-all group flex items-center gap-3.5",
                  isOutOfStock
                    ? "border-[#FF7084]/40 bg-[#FF7084]/5"
                    : isLowStock
                      ? "border-[#F8C45A]/40 bg-[#F8C45A]/5"
                      : "border-[#2B3C56] hover:border-[#3A4F6E] hover:bg-[#152238]",
                )}
              >
                {/* Product thumbnail */}
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#2B3C56] bg-[#0B1220] relative">
                  <ConcessionImage
                    item={item}
                    className="w-full h-full object-contain bg-[#FFF8EF]"
                  />
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                      <span className="text-[10px] uppercase font-mono font-bold text-[#FF7084] bg-[#FF7084]/20 px-1.5 py-0.5 rounded border border-[#FF7084]/30">
                        Hết hàng
                      </span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-mono font-semibold border",
                        getCategoryBadgeStyle(item.category),
                      )}
                    >
                      {getCategoryLabel(item.category)}
                    </span>
                  </div>

                  <h4 className="font-bold text-[#F6F8FC] truncate text-xs group-hover:text-[#FF9A45] transition-colors">
                    {item.name}
                  </h4>

                  <div className="text-xs font-mono font-bold text-[#FF9A45] mt-1">
                    {Math.round(Number(item.price)).toLocaleString("vi-VN")}đ
                  </div>

                  {/* Stock state badge */}
                  <div className="mt-2 flex items-center gap-1.5">
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#FF7084] bg-[#FF7084]/15 border border-[#FF7084]/30 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3 h-3" /> Hết hàng (0)
                      </span>
                    ) : isLowStock ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#F8C45A] bg-[#F8C45A]/15 border border-[#F8C45A]/30 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Sắp hết:{" "}
                        {item.inventory_quantity}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#45D99A] bg-[#45D99A]/15 border border-[#45D99A]/30 px-2 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Tồn kho:{" "}
                        {item.inventory_quantity}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={() => handleEditOpen(item)}
                  className="w-8 h-8 rounded-xl bg-[#152238] hover:bg-[#1A2941] text-[#B2BED0] hover:text-[#F6F8FC] border border-[#2B3C56] flex items-center justify-center shrink-0 transition-all"
                  title="Chỉnh sửa số lượng tồn kho"
                >
                  <Edit className="w-3.5 h-3.5 text-[#FF9A45]" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Inventory Dialog Modal */}
      {editDialogOpen && editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4">
          <div className="bg-[#101B2D] border border-[#2B3C56] rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#2B3C56] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#F6F8FC]">
                  Điều Chỉnh Tồn Kho
                </h3>
                <p className="text-xs text-[#8795AA] mt-0.5 truncate max-w-[220px]">
                  {editItem.name}
                </p>
              </div>
              <button
                onClick={() => setEditDialogOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] transition-colors border border-[#2B3C56]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA]">
                  Số lượng tồn hiện tại
                </label>
                <input
                  type="number"
                  min={0}
                  value={editQuantity}
                  onChange={(e) =>
                    setEditQuantity(Math.max(0, Number(e.target.value)))
                  }
                  className={cn(
                    "w-full h-10 px-3.5 rounded-xl bg-[#111D30] border text-[#F6F8FC] text-sm font-mono focus:outline-none",
                    editQuantity <= 0
                      ? "border-[#FF7084]/50 text-[#FF7084]"
                      : editQuantity < LOW_STOCK_THRESHOLD
                        ? "border-[#F8C45A]/50 text-[#F8C45A]"
                        : "border-[#2B3C56] focus:border-[#FF9A45]",
                  )}
                />

                {editQuantity < LOW_STOCK_THRESHOLD && editQuantity > 0 && (
                  <p className="text-xs text-[#F8C45A] flex items-center gap-1.5 mt-1 bg-[#F8C45A]/10 p-2 rounded-lg border border-[#F8C45A]/20 font-mono text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Cảnh báo: Tồn kho dưới mức an toàn ({LOW_STOCK_THRESHOLD} đơn vị)
                  </p>
                )}

                {editQuantity <= 0 && (
                  <p className="text-xs text-[#FF7084] flex items-center gap-1.5 mt-1 bg-[#FF7084]/10 p-2 rounded-lg border border-[#FF7084]/20 font-mono text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Mặt hàng này sẽ tự động đánh dấu HẾT HÀNG trên POS
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-[#2B3C56] pt-3 flex gap-2.5">
              <button
                onClick={() => setEditDialogOpen(false)}
                className="flex-1 h-9 rounded-xl border border-[#2B3C56] text-[#B2BED0] hover:text-[#F6F8FC] hover:bg-[#152238] text-xs font-medium transition-all"
              >
                Hủy
              </button>
              <button
                onClick={() => void handleSaveInventory()}
                disabled={saving}
                className="flex-1 h-9 rounded-xl bg-gradient-to-r from-[#FF9A45] to-[#FFB15F] text-[#0B1220] font-bold text-xs hover:opacity-95 disabled:opacity-50 transition-all shadow-md shadow-[#FF9A45]/20 flex items-center justify-center gap-1.5"
              >
                {saving ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  "Lưu tồn kho"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerConcessions;
