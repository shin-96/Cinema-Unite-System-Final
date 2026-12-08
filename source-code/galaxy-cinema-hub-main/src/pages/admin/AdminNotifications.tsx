import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Send,
  Search,
  Filter,
  Users,
  Clock,
  Trash2,
  Loader2,
  UserRound,
  UserCog,
  Shield,
  Globe,
  CheckCircle2,
  Megaphone,
  Eye,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  NotificationCampaign,
  NotificationService,
} from "@/services/notification.service";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

// Portaled menus and dialogs need explicit colors outside the admin theme.
const NOTIFICATION_CONTROL_CLASS_NAME =
  "bg-white border-[#D0D5DD] text-[#1F2937] placeholder:text-[#667085] rounded-xl [color-scheme:light] focus:border-[#F56A2A] focus:ring-[#F56A2A]/20 focus:ring-offset-0 focus-visible:ring-[#F56A2A]/20 focus-visible:ring-offset-0";
const NOTIFICATION_SELECT_CONTENT_CLASS_NAME =
  "bg-white border-[#D0D5DD] text-[#1F2937] rounded-xl shadow-lg [color-scheme:light]";
const NOTIFICATION_SELECT_ITEM_CLASS_NAME =
  "cursor-pointer text-[#1F2937] focus:bg-[#FFF1E8] focus:text-[#9A3412] data-[state=checked]:bg-[#FFF1E8] data-[state=checked]:text-[#9A3412]";

type FilterType = "all" | "BOOKING" | "PROMOTION" | "SYSTEM";

const AdminNotifications: React.FC = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [notifications, setNotifications] = useState<NotificationCampaign[]>(
    [],
  );
  const [stats, setStats] = useState({
    total_notifications: 0,
    sent_notifications: 0,
    total_recipients: 0,
    total_reads: 0,
  });

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "SYSTEM" as "BOOKING" | "PROMOTION" | "SYSTEM",
    targetAudience: "ALL" as "ALL" | "GUEST" | "USER" | "STAFF" | "ADMIN",
    sendMode: "immediate" as "immediate" | "scheduled",
    scheduledAt: "",
  });

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await NotificationService.getAdminNotifications({
        type: filterType !== "all" ? filterType : undefined,
        search: searchQuery.trim() || undefined,
      });

      if (res.success) {
        setNotifications(res.data.items || []);
        if (res.data.stats) {
          setStats({
            total_notifications: res.data.stats.total_notifications ?? 0,
            sent_notifications: res.data.stats.sent_notifications ?? 0,
            total_recipients: res.data.stats.total_recipients ?? 0,
            total_reads: res.data.stats.total_reads ?? 0,
          });
        }
      }
    } catch {
      toast({
        title: "Lỗi tải thông báo",
        description: "Không thể lấy danh sách thông báo từ máy chủ",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [filterType, searchQuery, toast]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const readRate = useMemo(() => {
    if (!stats.total_recipients || stats.total_recipients <= 0) return 0;
    return Math.min(100, (stats.total_reads / stats.total_recipients) * 100);
  }, [stats]);

  const handleCreateNotification = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Vui lòng điền tiêu đề và nội dung thông báo",
        variant: "destructive",
      });
      return;
    }

    if (formData.sendMode === "scheduled" && !formData.scheduledAt) {
      toast({
        title: "Thiếu thời gian lên lịch",
        description: "Vui lòng chọn thời điểm phát sóng thông báo",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      const res = await NotificationService.createAdminNotification({
        title: formData.title.trim(),
        message: formData.message.trim(),
        type: formData.type,
        target_audience: formData.targetAudience,
        send_immediately: formData.sendMode === "immediate",
        scheduled_at:
          formData.sendMode === "scheduled" ? formData.scheduledAt : undefined,
      });

      if (res.success) {
        toast({
          title: "Thành công",
          description:
            formData.sendMode === "scheduled"
              ? "Đã lên lịch chiến dịch thông báo"
              : "Đã phát sóng thông báo thành công",
        });

        setIsCreateDialogOpen(false);
        setFormData({
          title: "",
          message: "",
          type: "SYSTEM",
          targetAudience: "ALL",
          sendMode: "immediate",
          scheduledAt: "",
        });

        await loadNotifications();
      }
    } catch (error) {
      toast({
        title: "Lỗi tạo thông báo",
        description:
          error instanceof Error ? error.message : "Đã có lỗi xảy ra",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotif = async (notif: NotificationCampaign) => {
    try {
      await NotificationService.deleteAdminNotification(Number(notif.id));
      toast({
        title: "Đã xóa",
        description: `Đã xóa thông báo "${notif.title}"`,
      });
      await loadNotifications();
    } catch (error) {
      toast({
        title: "Xóa thất bại",
        description:
          error instanceof Error ? error.message : "Đã có lỗi xảy ra",
        variant: "destructive",
      });
    }
  };

  const getTypeBadge = (type: string) => {
    const configs: Record<
      string,
      { bg: string; text: string; border: string; icon: React.ReactNode; label: string }
    > = {
      BOOKING: {
        bg: "bg-cyan-500/15",
        text: "text-cyan-300",
        border: "border-cyan-500/30",
        icon: <Bell className="w-3 h-3" />,
        label: "Đặt Vé",
      },
      PROMOTION: {
        bg: "bg-orange-500/15",
        text: "text-orange-300",
        border: "border-orange-500/30",
        icon: <Megaphone className="w-3 h-3" />,
        label: "Ưu Đãi",
      },
      SYSTEM: {
        bg: "bg-purple-500/15",
        text: "text-purple-300",
        border: "border-purple-500/30",
        icon: <Radio className="w-3 h-3" />,
        label: "Hệ Thống",
      },
    };
    const config = configs[type] || configs.SYSTEM;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}
      >
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getAudienceBadge = (audience: string) => {
    const configs: Record<
      string,
      { bg: string; text: string; border: string; icon: React.ReactNode; label: string }
    > = {
      ALL: {
        bg: "bg-indigo-500/15",
        text: "text-indigo-300",
        border: "border-indigo-500/30",
        icon: <Globe className="w-3 h-3" />,
        label: "Tất Cả Khán Giả",
      },
      GUEST: {
        bg: "bg-slate-500/15",
        text: "text-slate-300",
        border: "border-slate-500/30",
        icon: <UserRound className="w-3 h-3" />,
        label: "Khách Vãng Lai",
      },
      USER: {
        bg: "bg-blue-500/15",
        text: "text-blue-300",
        border: "border-blue-500/30",
        icon: <UserRound className="w-3 h-3" />,
        label: "Thành Viên Đã Đăng Ký",
      },
      STAFF: {
        bg: "bg-amber-500/15",
        text: "text-amber-300",
        border: "border-amber-500/30",
        icon: <UserCog className="w-3 h-3" />,
        label: "Nhân Viên Vận Hành",
      },
      ADMIN: {
        bg: "bg-rose-500/15",
        text: "text-rose-300",
        border: "border-rose-500/30",
        icon: <Shield className="w-3 h-3" />,
        label: "Quản Trị Viên",
      },
    };
    const config = configs[audience] || configs.ALL;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}
      >
        {config.icon}
        {config.label}
      </span>
    );
  };

  const handleSearch = async () => {
    await loadNotifications();
  };

  const getStatusBadge = (status: string) => {
    const normalized = (status || "SENT").toUpperCase();
    if (normalized === "SCHEDULED") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
          <Clock className="w-3 h-3" />
          Đã hẹn lịch
        </span>
      );
    }

    if (normalized === "CANCELLED") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30">
          <Clock className="w-3 h-3" />
          Đã hủy
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <CheckCircle2 className="w-3 h-3" />
        Đã phát sóng
      </span>
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto text-ops-text-primary">
      {/* Header */}
      <InternalPageHeader
        badge="Kênh Thông Báo Toàn Hệ Thống"
        title="Quản Lý & Phát Sóng Thông Báo"
        description="Soạn thảo thông báo đẩy, lên lịch chiến dịch ưu đãi và giám sát tỷ lệ đọc thời gian thực"
        actions={
          <button
            onClick={() => setIsCreateDialogOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F56A2A] hover:bg-[#E05316] text-white font-semibold text-xs transition-all shadow-sm cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Tạo & Phát Thông Báo Mới</span>
          </button>
        }
      />

      {/* Stats Bento Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InternalStatCard
          label="Tổng Chiến Dịch"
          value={stats.total_notifications}
          subtext="Toàn bộ thông báo trong lịch sử"
          icon={Bell}
          accent="brand"
        />
        <InternalStatCard
          label="Đã Phát Sóng"
          value={stats.sent_notifications ?? stats.total_notifications}
          subtext="Thông báo đã chuyển đến thiết bị"
          icon={CheckCircle2}
          accent="success"
        />
        <InternalStatCard
          label="Lượt Tiếp Nhận"
          value={stats.total_recipients.toLocaleString("vi-VN")}
          subtext="Tổng lượt gửi thành công"
          icon={Users}
          accent="info"
        />
        <InternalStatCard
          label="Tỷ Lệ Mở Đọc (CTR)"
          value={`${readRate.toFixed(1)}%`}
          subtext={`${stats.total_reads.toLocaleString("vi-VN")} lượt mở đọc nội dung`}
          icon={Eye}
          accent="warning"
        />
      </div>

      {/* Filters Bar */}
      <InternalPanel>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ops-text-muted" />
            <Input
              placeholder="Tìm kiếm theo tiêu đề hoặc nội dung thông báo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10 h-10 bg-ops-surface-dark border-ops-border-subtle text-ops-text-primary placeholder:text-ops-text-muted focus:border-ops-accent-orange"
            />
          </div>

          <Button
            variant="outline"
            onClick={handleSearch}
            disabled={loading}
            className="h-10 bg-ops-surface hover:bg-ops-surface-hover border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary text-xs font-semibold"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin text-ops-accent-orange" />
            ) : (
              <Search className="w-4 h-4 mr-2 text-ops-accent-orange" />
            )}
            Tìm Kiếm
          </Button>

          <div className="w-full md:w-[220px]">
            <Select
              value={filterType}
              onValueChange={(value) => setFilterType(value as FilterType)}
            >
              <SelectTrigger className={`h-10 text-xs ${NOTIFICATION_CONTROL_CLASS_NAME}`}>
                <Filter className="w-3.5 h-3.5 mr-2 text-ops-accent-orange" />
                <SelectValue placeholder="Phân loại" />
              </SelectTrigger>
              <SelectContent className={NOTIFICATION_SELECT_CONTENT_CLASS_NAME}>
                <SelectItem value="all" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Tất cả thể loại</SelectItem>
                <SelectItem value="BOOKING" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Đặt vé (Booking)</SelectItem>
                <SelectItem value="PROMOTION" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Khuyến mãi (Promotion)</SelectItem>
                <SelectItem value="SYSTEM" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Hệ thống (System)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </InternalPanel>

      {/* Notifications Table */}
      <InternalPanel flush>
        <div className="p-4 border-b border-ops-border-subtle flex items-center justify-between">
          <h2 className="text-base font-bold text-ops-text-primary flex items-center gap-2">
            <Radio className="w-4 h-4 text-ops-accent-orange" />
            Lịch Sử Chiến Dịch Thông Báo
          </h2>
          <span className="text-xs px-2.5 py-1 rounded-full bg-ops-surface-dark text-ops-text-muted border border-ops-border-subtle font-mono">
            {notifications.length} bản ghi
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-ops-border-subtle bg-ops-surface-card/60 hover:bg-transparent">
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold py-3.5 pl-5 min-w-[240px]">
                  Nội Dung Thông Báo
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Thể Loại
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Đối Tượng
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Tiếp Nhận
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold min-w-[160px]">
                  Tỷ Lệ Đọc
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Thời Gian Phát
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold">
                  Trạng Thái
                </TableHead>
                <TableHead className="text-xs uppercase font-mono tracking-wider text-ops-text-muted font-bold text-right pr-5">
                  Thao Tác
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notifications.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center text-ops-text-muted py-16"
                  >
                    <Bell className="w-10 h-10 mx-auto text-ops-border-strong opacity-40 mb-2" />
                    Không tìm thấy chiến dịch thông báo nào
                  </TableCell>
                </TableRow>
              ) : (
                notifications.map((notif) => {
                  const pct = Math.round(
                    ((notif.read_count || 0) /
                      Math.max(1, notif.recipient_count || 1)) *
                      100,
                  );
                  return (
                    <TableRow
                      key={notif.id}
                      className="border-b border-ops-border-subtle hover:bg-ops-surface-hover/50 transition-colors"
                    >
                      <TableCell className="pl-5 py-3.5">
                        <div>
                          <p className="font-bold text-ops-text-primary text-sm">
                            {notif.title}
                          </p>
                          <p className="text-xs text-ops-text-muted mt-0.5 line-clamp-1 max-w-[340px]">
                            {notif.message}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(notif.type)}</TableCell>
                      <TableCell>
                        {getAudienceBadge(notif.target_audience)}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-semibold text-ops-text-primary">
                          {Number(notif.recipient_count || 0).toLocaleString("vi-VN")}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-ops-text-muted">
                              {notif.read_count || 0} / {notif.recipient_count || 0}
                            </span>
                            <span className="font-bold text-ops-accent-orange">
                              {pct}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-ops-surface-dark overflow-hidden border border-ops-border-subtle">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-mono text-ops-text-muted">
                          {notif.created_at
                            ? new Date(notif.created_at).toLocaleDateString(
                                "vi-VN",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                            : "-"}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(notif.status)}</TableCell>
                      <TableCell className="text-right pr-5">
                        <button
                          onClick={() => handleDeleteNotif(notif)}
                          className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 inline-flex items-center justify-center transition-all cursor-pointer"
                          title="Xóa thông báo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </InternalPanel>

      {/* ── Create Notification Modal ── */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent overlayClassName="bg-slate-900/30 backdrop-blur-sm" className="bg-white border border-[#E2E6EA] text-[#1F2937] w-[calc(100%-2rem)] sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl [color-scheme:light] [&>button]:text-[#667085] [&>button]:focus:ring-[#F56A2A]/30">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#172033] flex items-center gap-2">
              <Send className="w-5 h-5 text-[#F56A2A]" />
              Soạn Thảo Thông Báo Phát Sóng Mới
            </DialogTitle>
            <DialogDescription className="text-sm text-[#667085]">
              Gửi thông báo đẩy đến khán giả hoặc nhân viên toàn hệ thống
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="notif-title"
                className="text-sm font-medium text-[#344054]"
              >
                Tiêu Đề Thông Báo *
              </Label>
              <Input
                id="notif-title"
                placeholder="VD: [Ưu Đãi] Giảm 50% vé xem phim thứ 4 hàng tuần..."
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className={NOTIFICATION_CONTROL_CLASS_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="notif-message"
                className="text-sm font-medium text-[#344054]"
              >
                Nội Dung Chi Tiết *
              </Label>
              <Textarea
                id="notif-message"
                placeholder="Nhập nội dung đầy đủ của thông báo gửi đến thiết bị người dùng..."
                rows={4}
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                className={`resize-none ${NOTIFICATION_CONTROL_CLASS_NAME}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="create-type"
                  className="text-sm font-medium text-[#344054]"
                >
                  Thể Loại
                </Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      type: value as "BOOKING" | "PROMOTION" | "SYSTEM",
                    })
                  }
                >
                  <SelectTrigger
                    id="create-type"
                    className={NOTIFICATION_CONTROL_CLASS_NAME}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={NOTIFICATION_SELECT_CONTENT_CLASS_NAME}>
                    <SelectItem value="SYSTEM" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Hệ thống (System)</SelectItem>
                    <SelectItem value="PROMOTION" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Ưu đãi (Promotion)</SelectItem>
                    <SelectItem value="BOOKING" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Đặt vé (Booking)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="create-audience"
                  className="text-sm font-medium text-[#344054]"
                >
                  Đối Tượng Nhận
                </Label>
                <Select
                  value={formData.targetAudience}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      targetAudience: value as
                        | "ALL"
                        | "GUEST"
                        | "USER"
                        | "STAFF"
                        | "ADMIN",
                    })
                  }
                >
                  <SelectTrigger
                    id="create-audience"
                    className={NOTIFICATION_CONTROL_CLASS_NAME}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={NOTIFICATION_SELECT_CONTENT_CLASS_NAME}>
                    <SelectItem value="ALL" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Tất cả khán giả</SelectItem>
                    <SelectItem value="GUEST" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Khách chưa đăng nhập</SelectItem>
                    <SelectItem value="USER" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Thành viên đã có tài khoản</SelectItem>
                    <SelectItem value="STAFF" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Nhân viên rạp</SelectItem>
                    <SelectItem value="ADMIN" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Ban quản trị</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="send-mode"
                className="text-sm font-medium text-[#344054]"
              >
                Thời Điểm Phát Sóng
              </Label>
              <Select
                value={formData.sendMode}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    sendMode: value as "immediate" | "scheduled",
                  })
                }
              >
                <SelectTrigger
                  id="send-mode"
                  className={NOTIFICATION_CONTROL_CLASS_NAME}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={NOTIFICATION_SELECT_CONTENT_CLASS_NAME}>
                  <SelectItem value="immediate" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Phát sóng ngay lập tức</SelectItem>
                  <SelectItem value="scheduled" className={NOTIFICATION_SELECT_ITEM_CLASS_NAME}>Lên lịch hẹn giờ gửi</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.sendMode === "scheduled" && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="schedule-time"
                  className="text-sm font-medium text-[#344054]"
                >
                  Thời Gian Hẹn Giờ Phát *
                </Label>
                <Input
                  id="schedule-time"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) =>
                    setFormData({ ...formData, scheduledAt: e.target.value })
                  }
                  className={NOTIFICATION_CONTROL_CLASS_NAME}
                />
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-[#E2E6EA] pt-4 mt-2 gap-2">
            <Button
              variant="outline"
              className="bg-white hover:bg-[#F8F9FA] border-[#D0D5DD] text-[#344054] hover:text-[#172033] text-sm rounded-xl"
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              onClick={handleCreateNotification}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-white font-semibold text-sm rounded-xl shadow-lg shadow-orange-500/25"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              {formData.sendMode === "scheduled"
                ? "Lên Lịch Hẹn Giờ"
                : "Phát Sóng Ngay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminNotifications;
