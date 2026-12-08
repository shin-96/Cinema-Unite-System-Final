import React, { useState, useEffect, useCallback } from "react";
import {
  UserPlus,
  Search,
  RefreshCw,
  Mail,
  Phone,
  ShieldCheck,
  ShieldOff,
  Edit3,
  X,
  AlertTriangle,
  User,
  ChevronLeft,
  ChevronRight,
  Upload,
  Users,
  Calendar,
} from "lucide-react";
import * as XLSX from "xlsx";
import { apiCall, API_ENDPOINTS } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
  InternalStatusBadge,
} from "@/components/internal";

interface StaffMember {
  id: number;
  email: string;
  status: "Active" | "Banned";
  created_at: string;
  full_name: string;
  phone: string;
  avatar: string | null;
  joined_cinema_at?: string;
  dob?: string | null;
  cinema_id?: number | null;
}

interface StaffFormData {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  dob?: string;
  cinema_id?: string;
}

const EMPTY_FORM: StaffFormData = {
  email: "",
  password: "",
  full_name: "",
  phone: "",
  dob: "",
  cinema_id: "",
};

const getInitials = (name: string, email: string) => {
  const src = name || email || "?";
  return src
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const avatarColors = [
  "bg-[#FF9A45]/20 text-[#FF9A45] border border-[#FF9A45]/40",
  "bg-[#64A5FF]/20 text-[#64A5FF] border border-[#64A5FF]/40",
  "bg-[#54D6E8]/20 text-[#54D6E8] border border-[#54D6E8]/40",
  "bg-[#45D99A]/20 text-[#45D99A] border border-[#45D99A]/40",
  "bg-[#FF7084]/20 text-[#FF7084] border border-[#FF7084]/40",
];
const getAvatarColor = (id: number) => avatarColors[id % avatarColors.length];

const ManagerStaff: React.FC = () => {
  const { toast } = useToast();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StaffFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [toggleConfirm, setToggleConfirm] = useState<StaffMember | null>(null);
  const [cinemas, setCinemas] = useState<Array<{ id: number; name: string }>>([]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubmitting(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array", codepage: 65001 });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        raw: false,
      });

      if (!jsonData || jsonData.length === 0) {
        throw new Error("File Excel rỗng hoặc không có dữ liệu");
      }

      const res = await apiCall<{
        success: boolean;
        data: { message: string; success_count: number; errors: string[] };
      }>(API_ENDPOINTS.MANAGER_STAFF_IMPORT, {
        method: "POST",
        body: JSON.stringify(jsonData),
      });

      if (res.data?.message) {
        toast({
          title:
            res.data?.success_count > 0 ? "✅ Import hoàn tất" : "⚠️ Cảnh báo",
          description: res.data?.message,
          duration: 5000,
        });
        if (res.data?.errors && res.data.errors.length > 0) {
          console.warn("Import lỗi một số dòng:", res.data.errors);
        }
      }
      void fetchStaff();
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err.message || "Không thể xử lý file Excel",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      e.target.value = "";
    }
  };

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      params.set("page", String(page));
      params.set("limit", "10");
      const res = await apiCall<{
        success: boolean;
        data: {
          staff: StaffMember[];
          pagination: { total: number; total_pages: number };
        };
      }>(`${API_ENDPOINTS.MANAGER_STAFF}?${params.toString()}`);
      if (res.success) {
        setStaff(res.data.staff ?? []);
        setTotal(res.data.pagination?.total ?? 0);
        setTotalPages(res.data.pagination?.total_pages ?? 1);
      }
    } catch (e: unknown) {
      toast({
        title: "Lỗi",
        description: e instanceof Error ? e.message : "Không thể tải dữ liệu",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, toast]);

  const fetchCinemas = useCallback(async () => {
    try {
      const res = await apiCall<{
        success: boolean;
        data: { cinemas: Array<{ id: number; name: string }> };
      }>(API_ENDPOINTS.CINEMAS);
      if (res.success) setCinemas(res.data.cinemas || []);
    } catch (err) {
      console.error("Lỗi lấy danh sách rạp:", err);
    }
  }, []);

  useEffect(() => {
    void fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    void fetchCinemas();
  }, [fetchCinemas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await apiCall(API_ENDPOINTS.MANAGER_STAFF_MEMBER(editingId), {
          method: "PUT",
          body: JSON.stringify(form),
        });
        toast({
          title: "✅ Thành công",
          description: "Cập nhật nhân viên thành công",
        });
      } else {
        await apiCall(API_ENDPOINTS.MANAGER_STAFF, {
          method: "POST",
          body: JSON.stringify(form),
        });
        toast({
          title: "✅ Thành công",
          description: "Tạo tài khoản nhân viên thành công",
        });
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      void fetchStaff();
    } catch (e: unknown) {
      toast({
        title: "❌ Lỗi",
        description: e instanceof Error ? e.message : "Thao tác thất bại",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (member: StaffMember) => {
    const next = member.status === "Active" ? "Banned" : "Active";
    try {
      await apiCall(API_ENDPOINTS.MANAGER_STAFF_STATUS(member.id), {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast({
        title: "✅ Đã cập nhật",
        description: `Tài khoản ${member.full_name} đã chuyển sang: ${next}`,
      });
      setToggleConfirm(null);
      void fetchStaff();
    } catch (e: unknown) {
      toast({
        title: "❌ Lỗi",
        description: e instanceof Error ? e.message : "Thao tác thất bại",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (member: StaffMember) => {
    setForm({
      email: member.email,
      password: "",
      full_name: member.full_name || "",
      phone: member.phone || "",
      dob: member.dob || "",
      cinema_id: member.cinema_id?.toString() || "",
    });
    setEditingId(member.id);
    setShowForm(true);
  };

  const activeCount = staff.filter((s) => s.status === "Active").length;
  const bannedCount = staff.filter((s) => s.status === "Banned").length;

  return (
    <div className="space-y-6 text-[#F6F8FC]">
      {/* Header */}
      <InternalPageHeader
        badge="NHÂN SỰ CHI NHÁNH"
        title="Quản Lý Nhân Viên"
        subtitle="Danh sách nhân sự, phân quyền ca trực và quản lý tài khoản rạp"
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              className="hidden"
              id="excel-upload"
              onChange={handleFileUpload}
            />
            <label
              htmlFor="excel-upload"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#2B3C56] bg-[#152238] hover:bg-[#1A2941] text-[#F6F8FC] font-semibold text-xs transition-all cursor-pointer shadow-sm"
            >
              <Upload className="w-3.5 h-3.5 text-[#45D99A]" /> Nhập Excel
            </label>
            <button
              onClick={() => {
                setShowForm(true);
                setForm(EMPTY_FORM);
                setEditingId(null);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF9A45] to-[#FFB15F] text-[#0B1220] font-black text-xs hover:opacity-95 active:scale-95 transition-all shadow-md shadow-[#FF9A45]/20"
            >
              <UserPlus className="w-3.5 h-3.5" /> Thêm Nhân Viên
            </button>
          </div>
        }
      />

      {/* KPI stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <InternalStatCard
          label="Tổng Nhân Viên"
          value={`${total} người`}
          subtext="Danh sách toàn cơ sở"
          icon={<Users className="w-5 h-5 text-[#64A5FF]" />}
        />

        <InternalStatCard
          label="Đang Hoạt Động"
          value={`${activeCount} người`}
          subtext="Sẵn sàng phân ca POS"
          icon={<ShieldCheck className="w-5 h-5 text-[#45D99A]" />}
        />

        <InternalStatCard
          label="Vô Hiệu Hóa"
          value={`${bannedCount} người`}
          subtext="Tạm dừng quyền truy cập"
          icon={<ShieldOff className="w-5 h-5 text-[#FF7084]" />}
        />
      </div>

      {/* Filters */}
      <InternalPanel className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8795AA]" />
          <input
            placeholder="Tìm theo họ tên, email, số điện thoại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45] transition-colors"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] transition-colors [&>option]:bg-[#101B2D]"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="Active">Đang hoạt động</option>
          <option value="Banned">Vô hiệu hóa</option>
        </select>

        {(search || statusFilter) && (
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("");
            }}
            className="px-3 h-9 rounded-xl text-xs text-[#8795AA] hover:text-[#FF9A45] hover:bg-[#152238] transition-colors border border-transparent hover:border-[#2B3C56]"
          >
            Đặt lại bộ lọc
          </button>
        )}

        <button
          onClick={() => void fetchStaff()}
          className="ml-auto flex items-center gap-1.5 px-3 h-9 rounded-xl bg-[#152238] hover:bg-[#1A2941] text-[#B2BED0] hover:text-[#F6F8FC] text-xs font-medium transition-all border border-[#2B3C56]"
        >
          <RefreshCw
            className={cn("w-3.5 h-3.5 text-[#FF9A45]", loading && "animate-spin")}
          />
          <span>Làm mới</span>
        </button>
      </InternalPanel>

      {/* Staff List */}
      <InternalPanel className="p-0 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[#2B3C56] bg-[#152238]/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FF9A45]/15 border border-[#FF9A45]/30 flex items-center justify-center">
              <User className="w-4 h-4 text-[#FF9A45]" />
            </div>
            <div>
              <span className="text-sm font-semibold text-[#F6F8FC]">
                Danh Sách Nhân Viên Rạp
              </span>
              {!loading && (
                <span className="ml-3 px-2 py-0.5 rounded-full bg-[#FF9A45]/15 border border-[#FF9A45]/30 text-[#FF9A45] text-xs font-mono font-medium">
                  {total} nhân sự
                </span>
              )}
            </div>
          </div>
          {loading && <RefreshCw className="w-4 h-4 animate-spin text-[#FF9A45]" />}
        </div>

        <div className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl bg-[#152238]/60 animate-pulse border border-[#2B3C56]"
                />
              ))}
            </div>
          ) : staff.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#152238] border border-[#2B3C56] flex items-center justify-center mx-auto mb-3">
                <User className="w-7 h-7 text-[#8795AA]" />
              </div>
              <h3 className="text-base font-semibold text-[#B2BED0]">
                Không tìm thấy nhân viên nào
              </h3>
              <p className="text-[#8795AA] text-xs mt-1 max-w-sm mx-auto">
                Chưa có nhân viên nào phù hợp với bộ lọc tìm kiếm hiện tại.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border transition-all gap-3.5 group",
                    member.status === "Active"
                      ? "border-[#2B3C56] bg-[#111D30] hover:bg-[#152238]"
                      : "border-[#FF7084]/30 bg-[#FF7084]/5 opacity-70 hover:opacity-100",
                  )}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Avatar Badge */}
                    <div
                      className={cn(
                        "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm font-bold text-xs",
                        getAvatarColor(member.id),
                      )}
                    >
                      {member.avatar ? (
                        <img
                          src={member.avatar}
                          alt={member.full_name}
                          className="w-full h-full rounded-xl object-cover"
                        />
                      ) : (
                        getInitials(member.full_name, member.email)
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-sm text-[#F6F8FC] group-hover:text-[#FF9A45] transition-colors">
                          {member.full_name || "Chưa thiết lập tên"}
                        </span>
                        <InternalStatusBadge
                          status={member.status === "Active" ? "active" : "inactive"}
                          label={member.status === "Active" ? "Hoạt động" : "Vô hiệu hóa"}
                        />
                      </div>

                      <div className="flex items-center gap-3.5 mt-1 flex-wrap text-xs text-[#8795AA] font-mono text-[11px]">
                        <span className="flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-[#8795AA]" />
                          <span className="text-[#B2BED0]">{member.email}</span>
                        </span>
                        {member.phone && (
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-[#8795AA]" />
                            <span className="text-[#B2BED0]">{member.phone}</span>
                          </span>
                        )}
                        {member.dob && (
                          <span className="flex items-center gap-1 text-[#8795AA]">
                            <Calendar className="w-3 h-3" />
                            {new Date(member.dob).toLocaleDateString("vi-VN")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#2B3C56]">
                    <button
                      onClick={() => handleEdit(member)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#B2BED0] hover:text-[#F6F8FC] bg-[#152238] hover:bg-[#1A2941] border border-[#2B3C56] transition-all"
                    >
                      <Edit3 className="w-3 h-3 text-[#FF9A45]" /> Sửa
                    </button>
                    <button
                      onClick={() => setToggleConfirm(member)}
                      className={cn(
                        "flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border",
                        member.status === "Active"
                          ? "text-[#F8C45A] bg-[#F8C45A]/10 hover:bg-[#F8C45A]/20 border-[#F8C45A]/25"
                          : "text-[#45D99A] bg-[#45D99A]/10 hover:bg-[#45D99A]/20 border-[#45D99A]/25",
                      )}
                    >
                      {member.status === "Active" ? (
                        <>
                          <ShieldOff className="w-3 h-3" /> Khóa
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3 h-3" /> Mở khóa
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#2B3C56] bg-[#152238]/20">
            <span className="text-xs text-[#8795AA] font-mono">
              Trang {page} / {totalPages}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] border border-[#2B3C56] disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] border border-[#2B3C56] disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </InternalPanel>

      {/* Create/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-transparent z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2B3C56] bg-[#101B2D] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-[#2B3C56] bg-[#152238]/40">
              <div>
                <h2 className="text-base font-bold text-[#F6F8FC]">
                  {editingId ? "Sửa Thông Tin Nhân Viên" : "Thêm Nhân Viên Mới"}
                </h2>
                <p className="text-xs text-[#8795AA] mt-0.5 font-mono">
                  Cập nhật hồ sơ tài khoản nhân sự Galaxy
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#152238] hover:bg-[#1A2941] text-[#8795AA] hover:text-[#F6F8FC] transition-colors border border-[#2B3C56]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="p-5 space-y-3.5"
            >
              <div>
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                  Họ và tên <span className="text-[#FF9A45]">*</span>
                </label>
                <input
                  placeholder="Nguyễn Văn A"
                  value={form.full_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, full_name: e.target.value }))
                  }
                  required
                  className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45]"
                />
              </div>

              {!editingId && (
                <div>
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                    Email công vụ <span className="text-[#FF9A45]">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="nhanvien@galaxy.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45] font-mono"
                  />
                </div>
              )}

              <div>
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                  Số điện thoại <span className="text-[#FF9A45]">*</span>
                </label>
                <input
                  placeholder="0901234567"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  required
                  className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45] font-mono"
                />
              </div>

              {editingId && (
                <>
                  <div>
                    <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                      Ngày sinh
                    </label>
                    <input
                      type="date"
                      value={form.dob || ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dob: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                      Điều chuyển sang rạp khác
                    </label>
                    <select
                      value={form.cinema_id || ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, cinema_id: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs focus:outline-none focus:border-[#FF9A45] [&>option]:bg-[#101B2D]"
                    >
                      <option value="">-- Giữ nguyên chi nhánh hiện tại --</option>
                      {cinemas.map((c) => (
                        <option key={c.id} value={c.id.toString()}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8795AA] mb-1.5 block">
                  Mật khẩu {editingId ? "(Để trống nếu giữ nguyên)" : "*"}
                </label>
                <input
                  type="password"
                  placeholder={editingId ? "••••••••" : "Tối thiểu 6 ký tự"}
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  required={!editingId}
                  minLength={editingId && !form.password ? 0 : 6}
                  className="w-full h-10 px-3 rounded-xl bg-[#111D30] border border-[#2B3C56] text-[#F6F8FC] text-xs placeholder:text-[#8795AA] focus:outline-none focus:border-[#FF9A45] font-mono"
                />
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-[#2B3C56]">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 h-9 rounded-xl border border-[#2B3C56] text-[#B2BED0] hover:text-[#F6F8FC] hover:bg-[#152238] text-xs font-medium transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 h-9 rounded-xl bg-gradient-to-r from-[#FF9A45] to-[#FFB15F] text-[#0B1220] font-black text-xs hover:opacity-95 disabled:opacity-50 transition-all shadow-md shadow-[#FF9A45]/20 flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : editingId ? (
                    "Lưu thay đổi"
                  ) : (
                    "Tạo nhân viên"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toggle Status Confirm Modal */}
      {toggleConfirm && (
        <div className="fixed inset-0 bg-transparent z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#2B3C56] bg-[#101B2D] shadow-2xl p-5 text-center animate-in fade-in zoom-in-95 duration-200">
            <div
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 border shadow-md",
                toggleConfirm.status === "Active"
                  ? "bg-[#F8C45A]/10 border-[#F8C45A]/20"
                  : "bg-[#45D99A]/10 border-[#45D99A]/20",
              )}
            >
              {toggleConfirm.status === "Active" ? (
                <ShieldOff className="w-6 h-6 text-[#F8C45A]" />
              ) : (
                <ShieldCheck className="w-6 h-6 text-[#45D99A]" />
              )}
            </div>

            <h3 className="text-base font-bold text-[#F6F8FC] mb-1">
              {toggleConfirm.status === "Active"
                ? "Vô hiệu hóa tài khoản?"
                : "Kích hoạt tài khoản?"}
            </h3>
            <p className="text-xs font-bold text-[#FF9A45] mb-2 font-mono">
              {toggleConfirm.full_name || toggleConfirm.email}
            </p>
            <p className="text-xs text-[#8795AA] mb-4">
              {toggleConfirm.status === "Active"
                ? "Nhân viên này sẽ tạm thời không thể đăng nhập vào Staff POS hoặc quét vé."
                : "Nhân viên sẽ được mở lại quyền truy cập vào cổng vận hành của rạp."}
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={() => setToggleConfirm(null)}
                className="flex-1 h-9 rounded-xl border border-[#2B3C56] text-[#B2BED0] hover:text-[#F6F8FC] hover:bg-[#152238] text-xs transition-all font-medium"
              >
                Hủy
              </button>
              <button
                onClick={() => void handleToggle(toggleConfirm)}
                className={cn(
                  "flex-1 h-9 rounded-xl text-[#0B1220] font-black text-xs transition-all shadow-md",
                  toggleConfirm.status === "Active"
                    ? "bg-[#F8C45A] hover:bg-[#F8C45A]/90"
                    : "bg-[#45D99A] hover:bg-[#45D99A]/90",
                )}
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerStaff;
