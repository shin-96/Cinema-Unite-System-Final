import React, { useState } from "react";
import {
  Ticket,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
} from "@/components/internal";

interface Promotion {
  id: number;
  code: string;
  title: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountAmount: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  totalDiscount: number;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "inactive";
}

// Dialogs and select menus render outside the dashboard theme through portals.
const PROMOTION_LIGHT_THEME_CLASS_NAME =
  "[--background:#FFFFFF] [--foreground:#1F2937] [--muted-foreground:#667085] [--accent:#FFF1E8] [--accent-foreground:#9A3412] [--ring:#F56A2A]";
const PROMOTION_DIALOG_CLASS_NAME =
  `${PROMOTION_LIGHT_THEME_CLASS_NAME} flex max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-2xl border border-[#E2E6EA] bg-white p-0 text-[#1F2937] shadow-2xl`;
const PROMOTION_CONTROL_CLASS_NAME =
  "h-11 min-w-0 rounded-lg border-[#D0D5DD] bg-white text-sm text-[#1F2937] placeholder:text-[#667085] focus-visible:border-[#F56A2A] focus-visible:ring-[#F56A2A]/20 focus-visible:ring-offset-0 disabled:bg-[#F3F4F6] disabled:text-[#667085] disabled:opacity-100";
const PROMOTION_SELECT_CONTENT_CLASS_NAME =
  `${PROMOTION_LIGHT_THEME_CLASS_NAME} rounded-xl border-[#E2E6EA] bg-white text-[#1F2937] shadow-lg`;
const PROMOTION_SELECT_ITEM_CLASS_NAME =
  "cursor-pointer rounded-lg py-2.5 text-sm text-[#1F2937] focus:bg-[#FFF1E8] focus:text-[#9A3412] data-[state=checked]:bg-[#FFF1E8] data-[state=checked]:text-[#9A3412]";

const AdminPromotions: React.FC = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedPromo, setSelectedPromo] = useState<Promotion | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const [promotions, setPromotions] = useState<Promotion[]>([]);

  // Load promotions from backend on mount
  React.useEffect(() => {
    const loadPromotions = async () => {
      try {
        const data: {
          data?: { promotions?: unknown[] };
          promotions?: unknown[];
        } = await apiCall(API_ENDPOINTS.PROMOTIONS);
        const promos = data?.data?.promotions || data?.promotions || [];
        if (promos && promos.length) {
          // Map backend fields -> frontend shape
          const mapped = promos.map(
            (p: {
              id: number;
              code: string;
              title?: string;
              description: string;
              discount_type: string;
              discount_amount: number | string;
              min_order_value?: number | string;
              max_discount?: number | string;
              usage_limit?: number;
              used_count?: number;
              total_discount?: number;
              start_date: string;
              end_date: string;
              [key: string]: unknown;
            }) => ({
              id: p.id,
              code: p.code,
              title: p.title || p.code,
              description: p.description,
              discountType: (p.discount_type === "PERCENT"
                ? "percentage"
                : "fixed") as "percentage" | "fixed",
              discountAmount: Number(p.discount_amount),
              minOrderValue: Number(p.min_order_value || 0),
              maxDiscount: Number(p.max_discount || 0),
              usageLimit: p.usage_limit || 0,
              usedCount: Number(p.used_count) || 0,
              totalDiscount: Number(p.total_discount) || 0,
              startDate: p.start_date,
              endDate: p.end_date,
              status: (p.end_date &&
              new Date(p.end_date + "T23:59:59") < new Date()
                ? "expired"
                : "active") as "active" | "expired" | "inactive",
            }),
          );
          setPromotions(mapped);
        }
      } catch (err) {
        console.error("Failed to load promotions", err);
      }
    };
    loadPromotions();
  }, []);

  const [formData, setFormData] = useState({
    code: "",
    title: "",
    description: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountAmount: 0,
    minOrderValue: 0,
    maxDiscount: 0,
    usageLimit: 100,
    startDate: "",
    endDate: "",
  });

  // Statistics
  const totalPromos = promotions.length;
  const activePromos = promotions.filter((p) => p.status === "active").length;
  const totalUsed = promotions.reduce((sum, p) => sum + p.usedCount, 0);
  const totalDiscount = promotions.reduce((sum, p) => sum + p.totalDiscount, 0);

  // Filter
  const filteredPromos = promotions.filter((promo) => {
    const matchesSearch =
      promo.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      promo.title.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || promo.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleEditPromo = (promo: Promotion) => {
    setSelectedPromo(promo);
    setFormData({
      code: promo.code,
      title: promo.title,
      description: promo.description,
      discountType: promo.discountType,
      discountAmount: promo.discountAmount,
      minOrderValue: promo.minOrderValue,
      maxDiscount: promo.maxDiscount || 0,
      usageLimit: promo.usageLimit,
      startDate: promo.startDate,
      endDate: promo.endDate,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdatePromo = () => {
    if (!selectedPromo) return;

    if (
      formData.startDate &&
      formData.endDate &&
      new Date(formData.endDate) < new Date(formData.startDate)
    ) {
      toast({
        title: "Lỗi",
        description: "Ngày kết thúc không được trước ngày bắt đầu",
        variant: "destructive",
      });
      return;
    }

    const updateServer = async () => {
      try {
        const payload = {
          code: formData.code,
          description: formData.description || formData.title,
          discount_amount: formData.discountAmount,
          discount_type:
            formData.discountType === "percentage" ? "PERCENT" : "FIXED",
          min_order_value: formData.minOrderValue,
          max_discount:
            formData.discountType === "fixed"
              ? null
              : formData.maxDiscount || null,
          start_date: formData.startDate,
          end_date: formData.endDate,
          is_auto_apply: false,
          usage_limit: formData.usageLimit,
        };

        await apiCall(`${API_ENDPOINTS.PROMOTIONS}/${selectedPromo.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setPromotions(
          promotions.map((p) =>
            p.id === selectedPromo.id ? { ...p, ...formData } : p,
          ),
        );

        toast({
          title: "Cập nhật thành công",
          description: `Đã cập nhật ${formData.code}`,
        });
      } catch (err) {
        console.error("Update promo failed", err);
        toast({
          title: "Lỗi",
          description: "Không thể cập nhật khuyến mãi",
          variant: "destructive",
        });
      } finally {
        setIsEditDialogOpen(false);
        setSelectedPromo(null);
      }
    };

    updateServer();
  };

  const handleCreatePromo = () => {
    if (
      !formData.code ||
      !formData.title ||
      !formData.startDate ||
      !formData.endDate
    ) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      });
      return;
    }

    if (formData.discountAmount <= 0) {
      toast({
        title: "Lỗi",
        description: "Giá trị giảm phải lớn hơn 0",
        variant: "destructive",
      });
      return;
    }

    if (
      formData.discountType === "percentage" &&
      formData.discountAmount > 100
    ) {
      toast({
        title: "Lỗi",
        description: "Giá trị giảm theo % không được vượt quá 100",
        variant: "destructive",
      });
      return;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      toast({
        title: "Lỗi",
        description: "Ngày kết thúc không được trước ngày bắt đầu",
        variant: "destructive",
      });
      return;
    }

    const createServer = async () => {
      try {
        const payload = {
          code: formData.code,
          description: formData.description || formData.title,
          discount_amount: formData.discountAmount,
          discount_type:
            formData.discountType === "percentage" ? "PERCENT" : "FIXED",
          min_order_value: formData.minOrderValue,
          max_discount:
            formData.discountType === "fixed"
              ? null
              : formData.maxDiscount || null,
          start_date: formData.startDate,
          end_date: formData.endDate,
          is_auto_apply: false,
          usage_limit: formData.usageLimit,
        };

        const data: { data?: { id?: number }; id?: number } = await apiCall(
          API_ENDPOINTS.PROMOTIONS,
          {
            method: "POST",
            body: JSON.stringify(payload),
          },
        );

        const createdId = data?.data?.id || data?.id || Date.now();
        const created: Promotion = {
          id: createdId,
          code: formData.code,
          title: formData.title || formData.code,
          description: formData.description,
          discountType: formData.discountType,
          discountAmount: formData.discountAmount,
          minOrderValue: formData.minOrderValue,
          maxDiscount: formData.maxDiscount,
          usageLimit: formData.usageLimit,
          usedCount: 0,
          totalDiscount: 0,
          startDate: formData.startDate,
          endDate: formData.endDate,
          status: "active",
        };

        setPromotions((prev) => [created, ...prev]);

        toast({
          title: "Tạo thành công",
          description: `Đã tạo mã ${formData.code}`,
        });
      } catch (err) {
        console.error("Create promo failed", err);
        toast({
          title: "Lỗi",
          description: "Không thể tạo khuyến mãi",
          variant: "destructive",
        });
      } finally {
        setIsCreateDialogOpen(false);
        setFormData({
          code: "",
          title: "",
          description: "",
          discountType: "percentage",
          discountAmount: 0,
          minOrderValue: 0,
          maxDiscount: 0,
          usageLimit: 100,
          startDate: "",
          endDate: "",
        });
      }
    };

    createServer();
  };

  const handleDeletePromo = (promo: Promotion) => {
    const doDelete = async () => {
      try {
        await apiCall(`${API_ENDPOINTS.PROMOTIONS}/${promo.id}`, {
          method: "DELETE",
        });
        setPromotions(promotions.filter((p) => p.id !== promo.id));
        toast({ title: "Đã xóa", description: `Đã xóa ${promo.code}` });
      } catch (err) {
        console.error("Delete promo failed", err);
        toast({
          title: "Lỗi",
          description: "Không thể xóa khuyến mãi",
          variant: "destructive",
        });
      }
    };

    doDelete();
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Đã sao chép",
      description: `Mã ${code} đã được sao chép`,
    });
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
      active: {
        color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]",
        icon: <CheckCircle className="w-3 h-3" />,
        label: "Hoạt động",
      },
      expired: {
        color: "bg-rose-500/10 text-rose-400 border-rose-500/30",
        icon: <XCircle className="w-3 h-3" />,
        label: "Hết hạn",
      },
      inactive: {
        color: "bg-slate-500/10 text-slate-400 border-slate-500/30",
        icon: <XCircle className="w-3 h-3" />,
        label: "Tạm dừng",
      },
    };
    const config = configs[status] || configs.inactive;
    return (
      <Badge variant="outline" className={`${config.color} flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium`}>
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto text-ops-text-primary">
      {/* Header */}
      <InternalPageHeader
        badge="Voucher Operations"
        title="Quản Lý Khuyến Mãi & Voucher"
        description="Tạo mã ưu đãi, giới hạn mức giảm giá và quản trị chiến dịch ưu đãi toàn hệ thống"
        actions={
          <button
            onClick={() => setIsCreateDialogOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-white font-semibold text-xs transition-all shadow-lg shadow-orange-500/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Khuyến Mãi</span>
          </button>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng Khuyến Mãi"
          value={totalPromos}
          subtext="Toàn bộ chiến dịch"
          icon={Ticket}
          accent="brand"
        />
        <InternalStatCard
          label="Đang Hoạt Động"
          value={activePromos}
          subtext="Voucher khả dụng"
          icon={CheckCircle}
          accent="success"
        />
        <InternalStatCard
          label="Lượt Sử Dụng"
          value={totalUsed.toLocaleString()}
          subtext="Đã áp dụng đơn hàng"
          icon={TrendingUp}
          accent="info"
        />
        <InternalStatCard
          label="Tổng Giảm Giá"
          value={`${(totalDiscount / 1000000).toFixed(1)}M đ`}
          subtext="Doanh thu chiết khấu"
          icon={DollarSign}
          accent="warning"
        />
      </div>

      {/* Filters */}
      <InternalPanel>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ops-text-muted" />
            <Input
              placeholder="Tìm theo mã hoặc tên voucher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-ops-surface-dark border-ops-border-subtle text-ops-text-primary placeholder:text-ops-text-muted rounded-xl focus:border-ops-accent-orange text-xs"
            />
          </div>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger
              aria-label="Lọc theo trạng thái khuyến mãi"
              className="h-11 w-full rounded-xl border-[#D0D5DD] bg-white text-sm text-[#344054] focus:border-[#F56A2A] focus:ring-[#F56A2A]/20 md:w-[200px]"
            >
              <Filter className="mr-2 h-3.5 w-3.5 shrink-0 text-[#F56A2A]" />
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent className={PROMOTION_SELECT_CONTENT_CLASS_NAME}>
              <SelectItem value="all" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Tất cả trạng thái</SelectItem>
              <SelectItem value="active" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Hoạt động</SelectItem>
              <SelectItem value="expired" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Hết hạn</SelectItem>
              <SelectItem value="inactive" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Tạm dừng</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </InternalPanel>

      {/* Promotions Table */}
      <InternalPanel flush>
        <div className="p-4 border-b border-ops-border-subtle flex items-center justify-between">
          <h2 className="text-base font-bold text-ops-text-primary flex items-center gap-2">
            <Ticket className="w-4 h-4 text-ops-accent-orange" />
            Danh Sách Voucher ({filteredPromos.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-ops-border-subtle bg-ops-surface-card/60 hover:bg-transparent">
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider py-3.5 pl-5">Mã KM</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Tiêu Đề & Mô Tả</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Mức Giảm</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Đơn Tối Thiểu</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Hạn Mức Sử Dụng</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Thời Hạn</TableHead>
                <TableHead className="text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider">Trạng Thái</TableHead>
                <TableHead className="text-right text-ops-text-muted font-bold text-xs uppercase font-mono tracking-wider pr-5">Thao Tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPromos.length === 0 ? (
                <TableRow className="border-b border-ops-border-subtle hover:bg-transparent">
                  <TableCell colSpan={8} className="text-center py-12 text-ops-text-muted">
                    Không tìm thấy mã khuyến mãi phù hợp
                  </TableCell>
                </TableRow>
              ) : (
                filteredPromos.map((promo) => (
                  <TableRow key={promo.id} className="border-b border-ops-border-subtle hover:bg-ops-surface-hover/50 transition-colors">
                    <TableCell className="pl-5 py-3">
                      <div className="flex items-center gap-1.5">
                        <code className="bg-ops-accent-orange/10 border border-ops-accent-orange/30 text-ops-accent-orange px-2 py-0.5 rounded-lg font-mono font-bold text-xs">
                          {promo.code}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyCode(promo.code)}
                          className="h-7 w-7 p-0 text-ops-text-muted hover:text-ops-text-primary hover:bg-ops-surface-hover rounded-lg"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs">
                        <p className="font-semibold text-ops-text-primary text-xs">{promo.title}</p>
                        <p className="text-[11px] text-ops-text-muted line-clamp-1">
                          {promo.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-ops-accent-orange text-xs font-mono">
                        {promo.discountType === "percentage"
                          ? `${promo.discountAmount}%`
                          : `${promo.discountAmount.toLocaleString("vi-VN")}đ`}
                        {promo.maxDiscount && promo.maxDiscount > 0 ? (
                          <span className="text-[10px] font-normal text-ops-text-muted block font-sans">
                            Max: {promo.maxDiscount.toLocaleString("vi-VN")}đ
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono font-medium text-ops-text-secondary">
                      {promo.minOrderValue.toLocaleString("vi-VN")}đ
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-ops-text-muted">
                            Đã dùng: <strong className="text-ops-text-primary">{promo.usedCount}</strong>
                          </span>
                          {promo.usageLimit && promo.usageLimit > 0 ? (
                            <span className="font-medium text-emerald-400">
                              Còn: {Math.max(0, promo.usageLimit - promo.usedCount)}
                            </span>
                          ) : (
                            <span className="font-medium text-blue-400">
                              Vô hạn
                            </span>
                          )}
                        </div>
                        {promo.usageLimit && promo.usageLimit > 0 ? (
                          <div className="w-full bg-ops-surface-dark rounded-full h-1.5 overflow-hidden border border-ops-border-subtle">
                            <div
                              className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(100, (promo.usedCount / promo.usageLimit) * 100)}%`,
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-full bg-ops-surface-dark rounded-full h-1.5 overflow-hidden border border-ops-border-subtle">
                            <div className="w-full bg-blue-500 h-full rounded-full" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 text-ops-text-secondary">
                          <Calendar className="w-3 h-3 text-emerald-400" />
                          {new Date(promo.startDate).toLocaleDateString("vi-VN")}
                        </div>
                        <div className="flex items-center gap-1.5 text-ops-text-muted">
                          <Calendar className="w-3 h-3 text-rose-400" />
                          {new Date(promo.endDate).toLocaleDateString("vi-VN")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(promo.status)}</TableCell>
                    <TableCell className="text-right pr-5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-ops-text-muted hover:text-ops-text-primary hover:bg-ops-surface-hover rounded-lg">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-ops-surface border-ops-border-subtle text-ops-text-primary shadow-xl">
                          <DropdownMenuLabel className="text-xs font-bold text-ops-text-muted uppercase tracking-wider">Thao tác</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-ops-border-subtle" />
                          <DropdownMenuItem
                            onClick={() => handleEditPromo(promo)}
                            className="cursor-pointer hover:bg-ops-surface-hover text-xs"
                          >
                            <Edit className="w-3.5 h-3.5 mr-2 text-blue-400" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleCopyCode(promo.code)}
                            className="cursor-pointer hover:bg-ops-surface-hover text-xs"
                          >
                            <Copy className="w-3.5 h-3.5 mr-2 text-amber-400" />
                            Sao chép mã
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeletePromo(promo)}
                            className="cursor-pointer hover:bg-rose-500/20 text-rose-400 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            Xóa khuyến mãi
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </InternalPanel>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className={PROMOTION_DIALOG_CLASS_NAME} overlayClassName="bg-[#101828]/40 backdrop-blur-[2px]">
          <DialogHeader className="shrink-0 border-b border-[#E2E6EA] p-5 pr-12 text-left sm:p-6 sm:pr-12">
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold leading-snug text-[#1F2937]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D6E4F2] bg-[#EEF4FA] text-[#557AA3]">
                <Edit className="w-4 h-4" />
              </div>
              Chỉnh Sửa Mã Khuyến Mãi
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[#667085]">
              Cập nhật thông tin voucher và giới hạn chiết khấu
            </DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
            <div className="space-y-1.5">
              <Label htmlFor="edit-code" className="text-sm font-semibold text-[#344054]">Mã Khuyến Mãi *</Label>
              <Input
                id="edit-code"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                placeholder="VD: GALAXY2026"
                className={`${PROMOTION_CONTROL_CLASS_NAME} uppercase`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-title" className="text-sm font-semibold text-[#344054]">Tiêu Đề Voucher *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="VD: Ưu đãi đón tết 2026"
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <Label htmlFor="edit-description" className="text-sm font-semibold text-[#344054]">Mô Tả Chi Tiết</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Mô tả quyền lợi và điều kiện áp dụng..."
                className={`${PROMOTION_CONTROL_CLASS_NAME} min-h-[88px] resize-y py-3`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-discountType" className="text-sm font-semibold text-[#344054]">Loại Chiết Khấu</Label>
              <Select
                value={formData.discountType}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    discountType: value as "percentage" | "fixed",
                    maxDiscount: value === "fixed" ? 0 : formData.maxDiscount,
                  })
                }
              >
                <SelectTrigger id="edit-discountType" className={PROMOTION_CONTROL_CLASS_NAME}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={PROMOTION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="percentage" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Theo phần trăm (%)</SelectItem>
                  <SelectItem value="fixed" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Số tiền cố định (đ)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-discountAmount" className="text-sm font-semibold text-[#344054]">
                Giá Trị Giảm *{" "}
                {formData.discountType === "percentage" && (
                  <span className="text-xs font-normal text-[#667085]">
                    (1 – 100%)
                  </span>
                )}
              </Label>
              <Input
                id="edit-discountAmount"
                type="number"
                min={1}
                max={formData.discountType === "percentage" ? 100 : undefined}
                value={formData.discountAmount || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountAmount: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-minOrder" className="text-sm font-semibold text-[#344054]">Đơn Tối Thiểu (đ)</Label>
              <Input
                id="edit-minOrder"
                type="number"
                min={0}
                value={formData.minOrderValue || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minOrderValue: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-maxDiscount" className="text-sm font-semibold text-[#344054]">
                Giảm Tối Đa (đ){" "}
                {formData.discountType === "fixed" && (
                  <span className="text-xs font-normal text-[#667085]">
                    (Không áp dụng)
                  </span>
                )}
              </Label>
              <Input
                id="edit-maxDiscount"
                type="number"
                min={0}
                disabled={formData.discountType === "fixed"}
                placeholder={formData.discountType === "fixed" ? "—" : ""}
                value={
                  formData.discountType === "fixed"
                    ? ""
                    : formData.maxDiscount || ""
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxDiscount: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <Label htmlFor="edit-usageLimit" className="text-sm font-semibold text-[#344054]">Giới Hạn Lượt Dùng (0 = Vô hạn)</Label>
              <Input
                id="edit-usageLimit"
                type="number"
                value={formData.usageLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    usageLimit: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-startDate" className="text-sm font-semibold text-[#344054]">Ngày Bắt Đầu *</Label>
              <Input
                id="edit-startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className={`${PROMOTION_CONTROL_CLASS_NAME} [color-scheme:light]`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-endDate" className="text-sm font-semibold text-[#344054]">Ngày Kết Thúc *</Label>
              <Input
                id="edit-endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className={`${PROMOTION_CONTROL_CLASS_NAME} [color-scheme:light]`}
              />
            </div>
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t border-[#E2E6EA] bg-[#F9FAFB] px-5 py-4 sm:space-x-0 sm:px-6">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              className="h-11 rounded-lg border-[#D0D5DD] bg-white px-5 text-[#344054] hover:bg-[#F3F4F6] hover:text-[#1F2937]"
            >
              Hủy
            </Button>
            <Button onClick={handleUpdatePromo} className="h-11 rounded-lg bg-[#F56A2A] px-5 font-semibold text-white hover:bg-[#E55A1F]">
              Cập Nhật Voucher
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className={PROMOTION_DIALOG_CLASS_NAME} overlayClassName="bg-[#101828]/40 backdrop-blur-[2px]">
          <DialogHeader className="shrink-0 border-b border-[#E2E6EA] p-5 pr-12 text-left sm:p-6 sm:pr-12">
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold leading-snug text-[#1F2937]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFD6BE] bg-[#FFF1E8] text-[#C9501C]">
                <Plus className="w-4 h-4" />
              </div>
              Tạo Mã Khuyến Mãi Mới
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[#667085]">
              Phát hành mã giảm giá mới áp dụng toàn hệ thống
            </DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
            <div className="space-y-1.5">
              <Label htmlFor="create-code" className="text-sm font-semibold text-[#344054]">Mã Khuyến Mãi *</Label>
              <Input
                id="create-code"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                placeholder="VD: GALAXYVIP2026"
                className={`${PROMOTION_CONTROL_CLASS_NAME} uppercase`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-title" className="text-sm font-semibold text-[#344054]">Tiêu Đề Voucher *</Label>
              <Input
                id="create-title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="VD: Siêu hội điện ảnh"
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <Label htmlFor="create-description" className="text-sm font-semibold text-[#344054]">Mô Tả Chi Tiết</Label>
              <Textarea
                id="create-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Mô tả quyền lợi và điều kiện áp dụng..."
                className={`${PROMOTION_CONTROL_CLASS_NAME} min-h-[88px] resize-y py-3`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-discountType" className="text-sm font-semibold text-[#344054]">Loại Chiết Khấu</Label>
              <Select
                value={formData.discountType}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    discountType: value as "percentage" | "fixed",
                    maxDiscount: value === "fixed" ? 0 : formData.maxDiscount,
                  })
                }
              >
                <SelectTrigger id="create-discountType" className={PROMOTION_CONTROL_CLASS_NAME}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={PROMOTION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="percentage" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Theo phần trăm (%)</SelectItem>
                  <SelectItem value="fixed" className={PROMOTION_SELECT_ITEM_CLASS_NAME}>Số tiền cố định (đ)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-discountAmount" className="text-sm font-semibold text-[#344054]">
                Giá Trị Giảm *{" "}
                {formData.discountType === "percentage" && (
                  <span className="text-xs font-normal text-[#667085]">
                    (1 – 100%)
                  </span>
                )}
              </Label>
              <Input
                id="create-discountAmount"
                type="number"
                min={1}
                max={formData.discountType === "percentage" ? 100 : undefined}
                value={formData.discountAmount || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountAmount: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-minOrder" className="text-sm font-semibold text-[#344054]">Đơn Tối Thiểu (đ)</Label>
              <Input
                id="create-minOrder"
                type="number"
                min={0}
                value={formData.minOrderValue || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minOrderValue: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-maxDiscount" className="text-sm font-semibold text-[#344054]">
                Giảm Tối Đa (đ){" "}
                {formData.discountType === "fixed" && (
                  <span className="text-xs font-normal text-[#667085]">
                    (Không áp dụng)
                  </span>
                )}
              </Label>
              <Input
                id="create-maxDiscount"
                type="number"
                min={0}
                disabled={formData.discountType === "fixed"}
                placeholder={formData.discountType === "fixed" ? "—" : ""}
                value={
                  formData.discountType === "fixed"
                    ? ""
                    : formData.maxDiscount || ""
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxDiscount: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <Label htmlFor="create-usageLimit" className="text-sm font-semibold text-[#344054]">Giới Hạn Lượt Dùng (0 = Vô hạn)</Label>
              <Input
                id="create-usageLimit"
                type="number"
                value={formData.usageLimit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    usageLimit: Number(e.target.value),
                  })
                }
                className={PROMOTION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-startDate" className="text-sm font-semibold text-[#344054]">Ngày Bắt Đầu *</Label>
              <Input
                id="create-startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className={`${PROMOTION_CONTROL_CLASS_NAME} [color-scheme:light]`}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="create-endDate" className="text-sm font-semibold text-[#344054]">Ngày Kết Thúc *</Label>
              <Input
                id="create-endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className={`${PROMOTION_CONTROL_CLASS_NAME} [color-scheme:light]`}
              />
            </div>
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t border-[#E2E6EA] bg-[#F9FAFB] px-5 py-4 sm:space-x-0 sm:px-6">
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              className="h-11 rounded-lg border-[#D0D5DD] bg-white px-5 text-[#344054] hover:bg-[#F3F4F6] hover:text-[#1F2937]"
            >
              Hủy
            </Button>
            <Button onClick={handleCreatePromo} className="h-11 rounded-lg bg-[#F56A2A] px-5 font-semibold text-white hover:bg-[#E55A1F]">
              Tạo Khuyến Mãi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPromotions;
