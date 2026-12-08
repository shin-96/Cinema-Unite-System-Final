import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Ban,
  CheckCircle,
  Shield,
  Trophy,
  Calendar,
  Phone,
  Mail,
  Loader2,
  RefreshCw,
  Trash,
  AlertTriangle,
  Sparkles,
  Building2,
  Coins,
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
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { API_ENDPOINTS } from "@/lib/api";
import { cn } from "@/lib/utils";

// Interface matching backend response
interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  dob: string | null;
  role_id: number;
  role_name: string;
  rank_name: string | null;
  status: string;
  current_points: number;
  created_at: string;
  avatar?: string | null;
  cinema_id?: number | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

const getDefaultFormData = () => ({
  email: "",
  full_name: "",
  phone: "",
  dob: "",
  role_id: 2, // Member default
  cinema_id: "",
});

const normalizePhone = (phone: string) => phone.replace(/\D/g, "").trim();
const isValidVietnamPhone = (phone: string) => /^0\d{9,10}$/.test(phone);

const AdminUsers: React.FC = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deleteTargetUser, setDeleteTargetUser] = useState<User | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // API State
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  });
  const [tierCounts, setTierCounts] = useState<Record<string, number>>({
    Bronze: 0,
    Silver: 0,
    Gold: 0,
    Platinum: 0,
  });
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({
    active: 0,
    banned: 0,
  });
  const [roles, setRoles] = useState<Array<{ id: number; name: string }>>([]);
  const [cinemas, setCinemas] = useState<
    Array<{
      id: number;
      name: string;
      manager_id?: number | null;
      manager_name?: string | null;
    }>
  >([]);

  // Fetch users from API
  const fetchUsers = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast({
          title: "Lỗi xác thực",
          description: "Vui lòng đăng nhập lại",
          variant: "destructive",
        });
        return;
      }

      const queryParams = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });

      if (searchQuery) {
        queryParams.append("search", searchQuery);
      }
      if (filterRole !== "all") queryParams.append("role_id", filterRole);
      if (filterStatus !== "all") queryParams.append("status", filterStatus);

      const apiUrl = `${API_ENDPOINTS.USERS}?${queryParams.toString()}`;

      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        setUsers(data.data.users || []);
        if (data.data.pagination) {
          setPagination(data.data.pagination);
        }
        if (data.data.tier_counts) {
          setTierCounts(data.data.tier_counts);
        }
        if (data.data.status_counts) {
          setStatusCounts(data.data.status_counts);
        }
      } else {
        throw new Error(data.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error("❌ Error fetching users:", error);
      toast({
        title: "Lỗi tải dữ liệu",
        description: "Không thể tải danh sách người dùng",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    filterRole,
    filterStatus,
    searchQuery,
    toast,
  ]);

  // Fetch roles for dropdown
  const fetchRoles = React.useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const rolesUrl = `${API_ENDPOINTS.USERS.replace("/users", "/roles")}`;

      const response = await fetch(rolesUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        setRoles(
          (data.data.roles || []).filter(
            (r: { id: number; name: string }) =>
              r.name.toLowerCase() !== "guest",
          ),
        );
      }
    } catch (error) {
      console.error("❌ Error fetching roles:", error);
    }
  }, []);

  // Fetch cinemas for dropdown
  const fetchCinemas = React.useCallback(async () => {
    try {
      const response = await fetch(API_ENDPOINTS.CINEMAS);
      const data = await response.json();
      if (data.success) {
        setCinemas(data.data.cinemas || []);
      }
    } catch (error) {
      console.error("❌ Error fetching cinemas:", error);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchCinemas();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (!isLoading) {
        fetchUsers();
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, filterRole, filterStatus, pagination.page]);

  const [formData, setFormData] = useState(getDefaultFormData);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      if (!rawUser) return;

      const parsedUser = JSON.parse(rawUser);
      if (parsedUser?.id) {
        setCurrentUserId(Number(parsedUser.id));
      }
    } catch (error) {
      console.warn("⚠️ Không thể đọc current user", error);
    }
  }, []);

  const resetFormData = () => {
    setFormData(getDefaultFormData());
  };

  const handleOpenCreateDialog = () => {
    setSelectedUser(null);
    setIsEditDialogOpen(false);
    resetFormData();
    setIsCreateDialogOpen(true);
  };

  const isSelfUser = (user: User) =>
    currentUserId !== null && Number(user.id) === Number(currentUserId);

  const isUserDialogOpen =
    isEditDialogOpen || isCreateDialogOpen || isDeleteDialogOpen;

  const totalUsers = pagination.total;
  const activeUsers = statusCounts.active || 0;
  const bannedUsers = statusCounts.banned || 0;

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setFormData({
      email: user.email,
      full_name: user.full_name,
      phone: user.phone || "",
      dob: user.dob || "",
      role_id: user.role_id,
      cinema_id: user.cinema_id ? user.cinema_id.toString() : "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    const trimmedFullName = formData.full_name.trim();
    const normalizedPhone = normalizePhone(formData.phone);
    const selectedRoleName = roles
      .find((role) => role.id === formData.role_id)
      ?.name?.toLowerCase();
    const requiresCinema =
      selectedRoleName === "staff" || selectedRoleName === "manager";

    if (!trimmedFullName) {
      toast({
        title: "Thiếu thông tin",
        description: "Họ và tên không được để trống",
        variant: "destructive",
      });
      return;
    }

    if (requiresCinema && !formData.cinema_id) {
      toast({
        title: "Chưa chọn rạp",
        description: "Nhân viên và quản lý phải được phân công vào một rạp.",
        variant: "destructive",
      });
      return;
    }

    if (normalizedPhone && !isValidVietnamPhone(normalizedPhone)) {
      toast({
        title: "Số điện thoại không hợp lệ",
        description: "Số điện thoại Việt Nam phải bắt đầu bằng 0 và có 10-11 số",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_ENDPOINTS.USERS}/${selectedUser.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            full_name: trimmedFullName,
            phone: normalizedPhone,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Cập nhật thành công",
          description: `Đã cập nhật thông tin người dùng ${trimmedFullName}`,
        });

        setIsEditDialogOpen(false);
        setSelectedUser(null);
        setFormData((prev) => ({
          ...prev,
          full_name: trimmedFullName,
          phone: normalizedPhone,
        }));
        fetchUsers();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        title: "Lỗi cập nhật",
        description:
          error instanceof Error
            ? error.message
            : "Không thể cập nhật người dùng",
        variant: "destructive",
      });
    }
  };

  const handleCreateUser = async () => {
    const trimmedFullName = formData.full_name.trim();
    const normalizedPhone = normalizePhone(formData.phone);

    const selectedRoleName = roles
      .find((r) => r.id === formData.role_id)
      ?.name?.toLowerCase();
    const isStaffOrManager =
      selectedRoleName === "staff" || selectedRoleName === "manager";

    if (
      !formData.email ||
      !trimmedFullName ||
      !formData.dob ||
      (isStaffOrManager && !formData.cinema_id)
    ) {
      toast({
        title: "Lỗi",
        description:
          "Vui lòng điền đầy đủ thông tin bắt buộc (bao gồm ngày sinh), và chọn rạp nếu là nhân viên.",
        variant: "destructive",
      });
      return;
    }

    if (!isValidVietnamPhone(normalizedPhone)) {
      toast({
        title: "Số điện thoại không hợp lệ",
        description: "Số điện thoại Việt Nam phải bắt đầu bằng 0 và có 10-11 số",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(API_ENDPOINTS.USERS, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          full_name: trimmedFullName,
          phone: normalizedPhone,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Tạo thành công",
          description: `Đã tạo tài khoản cho ${trimmedFullName}`,
        });

        setIsCreateDialogOpen(false);
        resetFormData();
        fetchUsers();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        title: "Lỗi tạo người dùng",
        description:
          error instanceof Error
            ? error.message
            : "Không thể tạo người dùng mới",
        variant: "destructive",
      });
    }
  };

  const handleToggleStatus = async (user: User) => {
    if (isSelfUser(user)) {
      toast({
        title: "Không thể thao tác",
        description: "Admin không thể tự khóa/mở khóa tài khoản của chính mình",
        variant: "destructive",
      });
      return;
    }

    const newStatus = user.status === "Active" ? "Banned" : "Active";

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_ENDPOINTS.USERS}/${user.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: newStatus === "Banned" ? "Đã khóa tài khoản" : "Đã mở khóa",
          description: `${user.full_name} - ${user.email}`,
        });
        fetchUsers();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description:
          error instanceof Error
            ? error.message
            : "Không thể thay đổi trạng thái",
        variant: "destructive",
      });
    }
  };

  const handleOpenDeleteDialog = (user: User) => {
    if (isSelfUser(user)) {
      toast({
        title: "Không thể thao tác",
        description: "Admin không thể xóa tài khoản của chính mình",
        variant: "destructive",
      });
      return;
    }

    setDeleteTargetUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTargetUser) return;

    try {
      setIsDeletingUser(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_ENDPOINTS.USERS}/${deleteTargetUser.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        const action = data.data?.action;
        toast({
          title: action === "locked" ? "Đã khóa tài khoản" : "Đã xóa tài khoản",
          description:
            data.data?.message ||
            `Đã xử lý tài khoản ${deleteTargetUser.full_name}`,
        });
        setIsDeleteDialogOpen(false);
        setDeleteTargetUser(null);
        fetchUsers();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast({
        title: "Lỗi xóa",
        description:
          error instanceof Error ? error.message : "Không thể xóa người dùng",
        variant: "destructive",
      });
    } finally {
      setIsDeletingUser(false);
    }
  };

  const getRoleBadge = (role_name: string) => {
    const configs: Record<string, { badge: string; icon: React.ReactNode }> = {
      Admin: {
        badge: "bg-rose-500/15 text-rose-400 border-rose-500/30",
        icon: <Shield className="w-3 h-3 text-rose-400" />,
      },
      Manager: {
        badge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
        icon: <Shield className="w-3 h-3 text-purple-400" />,
      },
      Staff: {
        badge: "bg-blue-500/15 text-blue-300 border-blue-500/30",
        icon: <Users className="w-3 h-3 text-blue-400" />,
      },
      Member: {
        badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
        icon: <Users className="w-3 h-3 text-emerald-400" />,
      },
      Guest: {
        badge: "bg-white/5 text-white/40 border-white/10",
        icon: <Users className="w-3 h-3 text-white/40" />,
      },
    };
    const config = configs[role_name] || configs.Guest;
    return (
      <Badge className={cn("text-xs font-semibold px-2 py-0.5 border gap-1", config.badge)}>
        {config.icon}
        {role_name}
      </Badge>
    );
  };

  const getMembershipBadge = (rank_name: string | null) => {
    if (!rank_name) return <span className="text-white/30 text-xs font-mono">-</span>;

    const configs: Record<string, { badge: string; text: string }> = {
      Platinum: {
        badge: "bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border-purple-500/40 text-purple-300",
        text: "Platinum",
      },
      Gold: {
        badge: "bg-amber-500/15 border-amber-500/40 text-amber-300",
        text: "Gold",
      },
      Silver: {
        badge: "bg-slate-400/15 border-slate-400/30 text-slate-300",
        text: "Silver",
      },
      Bronze: {
        badge: "bg-orange-700/15 border-orange-700/30 text-orange-400",
        text: "Bronze",
      },
    };
    const config = configs[rank_name] || {
      badge: "bg-white/5 border-white/10 text-white/60",
      text: rank_name,
    };

    return (
      <Badge className={cn("text-xs font-semibold px-2 py-0.5 border gap-1 font-mono", config.badge)}>
        <Trophy className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  return (
    <div className="p-6 space-y-6 text-[#1F2937] min-h-screen">
      {/* Header */}
      <InternalPageHeader
        badgeText="Hệ Thống Phân Quyền & Tài Khoản"
        badgeIcon={<Users className="w-3 h-3 text-[#FF9B3F]" />}
        title="Quản Lý Danh Sách Người Dùng"
        subtitle="Tra cứu tài khoản, phân cấp vai trò (Admin, Manager, Staff, Member) và giám sát hạng tích điểm"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => fetchUsers()}
              disabled={isLoading}
              className="border-[#22324A] bg-[#132033] hover:bg-[#18283F] text-[#F4F7FB] rounded-xl h-11 px-4 text-xs font-semibold gap-2"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin text-[#FF9B3F]")} />
              Làm mới
            </Button>
            <Button
              onClick={handleOpenCreateDialog}
              className="bg-[#FF9B3F] hover:bg-[#ff8f26] text-[#09111C] font-bold rounded-xl h-11 px-5 text-xs shadow-lg shadow-[#FF9B3F]/20 gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Thêm Người Dùng
            </Button>
          </div>
        }
      />

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InternalStatCard
          label="Tổng tài khoản"
          value={totalUsers}
          subtext="Toàn bộ hệ thống"
          icon={<Users className="w-6 h-6 text-[#5EA1FF]" />}
          iconBg="bg-[#5EA1FF]/10"
          iconBorder="border-[#5EA1FF]/30"
        />
        <InternalStatCard
          label="Đang hoạt động"
          value={activeUsers}
          subtext="Active accounts"
          icon={<CheckCircle className="w-6 h-6 text-[#3DDC97]" />}
          iconBg="bg-[#3DDC97]/10"
          iconBorder="border-[#3DDC97]/30"
        />
        <InternalStatCard
          label="Tài khoản bị khóa"
          value={bannedUsers}
          subtext="Banned / Restricted"
          icon={<Ban className="w-6 h-6 text-[#FF6B81]" />}
          iconBg="bg-[#FF6B81]/10"
          iconBorder="border-[#FF6B81]/30"
        />
        <Card className="bg-white border border-[#E2E6EA] rounded-2xl shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="internal-metric-label text-[#667085]">Hạng hội viên</p>
              <div className="w-9 h-9 rounded-xl bg-[#FF9B3F]/10 border border-[#FF9B3F]/30 flex items-center justify-center text-[#FF9B3F]">
                <Trophy className="w-4 h-4" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs mt-3">
              <div className="flex items-center justify-between bg-[#F8F9FA] border border-[#E2E6EA] px-2.5 py-1.5 rounded-lg">
                <span className="text-[#F56A2A] font-semibold text-xs">Bronze</span>
                <span className="font-mono font-bold text-[#1F2937]">{tierCounts.Bronze}</span>
              </div>
              <div className="flex items-center justify-between bg-[#F8F9FA] border border-[#E2E6EA] px-2.5 py-1.5 rounded-lg">
                <span className="text-[#667085] font-semibold text-xs">Silver</span>
                <span className="font-mono font-bold text-[#1F2937]">{tierCounts.Silver}</span>
              </div>
              <div className="flex items-center justify-between bg-[#F8F9FA] border border-[#E2E6EA] px-2.5 py-1.5 rounded-lg">
                <span className="text-amber-600 font-semibold text-xs">Gold</span>
                <span className="font-mono font-bold text-[#1F2937]">{tierCounts.Gold}</span>
              </div>
              <div className="flex items-center justify-between bg-[#F8F9FA] border border-[#E2E6EA] px-2.5 py-1.5 rounded-lg">
                <span className="text-purple-600 font-semibold text-xs">Plat</span>
                <span className="font-mono font-bold text-[#1F2937]">{tierCounts.Platinum}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter Toolbar */}
      <Card className="bg-[#101A2B] border border-[#22324A] rounded-2xl shadow-xl">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7F8CA3]" />
              <Input
                placeholder="Tìm theo họ tên, email, số điện thoại..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                name="user-search"
                autoComplete="off"
                disabled={isUserDialogOpen}
                className="pl-11 bg-[#0F1929] border-[#263750] text-[#F4F7FB] placeholder:text-[#7F8CA3] rounded-xl h-12 text-sm focus:border-[#FF9B3F]"
              />
            </div>

            <Select
              value={filterRole}
              onValueChange={setFilterRole}
              disabled={isUserDialogOpen}
            >
              <SelectTrigger className="w-full md:w-[200px] bg-[#0F1929] border-[#263750] text-[#F4F7FB] rounded-xl h-12 text-sm">
                <Filter className="w-4 h-4 mr-2 text-[#FF9B3F]" />
                <SelectValue placeholder="Tất cả vai trò" />
              </SelectTrigger>
              <SelectContent className="bg-[#0D1624] border-[#22324A] text-[#F4F7FB]">
                <SelectItem value="all">Tất cả vai trò</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id.toString()}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filterStatus}
              onValueChange={setFilterStatus}
              disabled={isUserDialogOpen}
            >
              <SelectTrigger className="w-full md:w-[200px] bg-[#0F1929] border-[#263750] text-[#F4F7FB] rounded-xl h-12 text-sm">
                <Filter className="w-4 h-4 mr-2 text-[#5EA1FF]" />
                <SelectValue placeholder="Tất cả trạng thái" />
              </SelectTrigger>
              <SelectContent className="bg-[#0D1624] border-[#22324A] text-[#F4F7FB]">
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="Active">Active (Hoạt động)</SelectItem>
                <SelectItem value="Banned">Banned (Khóa)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Ledger Table */}
      <Card className="bg-[#101A2B] border border-[#22324A] rounded-2xl shadow-2xl overflow-hidden">
        <CardHeader className="p-5 border-b border-[#22324A] bg-[#0D1624]/70 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="internal-section-title text-[#F4F7FB]">Danh Mục Người Dùng</CardTitle>
            <p className="text-xs text-[#A9B4C7] mt-0.5">Hồ sơ hội viên & phân quyền nhân sự toàn hệ thống</p>
          </div>
          <Badge className="bg-[#132033] border-[#22324A] text-[#A9B4C7] font-mono text-xs px-3 py-1">
            Tổng: {pagination.total} tài khoản
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#A9B4C7] gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-[#FF9B3F]" />
              <span className="text-xs">Đang tải danh sách người dùng...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-16 text-[#7F8CA3] text-sm">
              Không tìm thấy người dùng nào khớp bộ lọc.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-[#22324A] bg-[#0D1624] hover:bg-transparent">
                    <TableHead className="internal-table-header text-[#A9B4C7] pl-6">Người Dùng</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Liên Hệ</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Độ Tuổi</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Vai Trò</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Hạng Hội Viên</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Điểm Thưởng</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Trạng Thái</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7]">Ngày Tạo</TableHead>
                    <TableHead className="internal-table-header text-[#A9B4C7] text-right pr-6">Thao Tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} className="border-b border-[#22324A]/60 hover:bg-[#18283F]/50 transition-colors">
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 border border-[#30425F]">
                            <AvatarImage src={user.avatar || undefined} />
                            <AvatarFallback className="bg-[#FF9B3F]/20 text-[#FF9B3F] font-bold text-sm">
                              {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="internal-cell-primary text-[#F4F7FB] hover:text-[#FF9B3F] transition-colors">
                              {user.full_name}
                            </p>
                            <span className="internal-cell-secondary text-[#7F8CA3] font-mono">UID #{user.id}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 text-[#F4F7FB]">
                            <Mail className="w-3.5 h-3.5 text-[#7F8CA3]" />
                            <span>{user.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[#A9B4C7] font-mono">
                            <Phone className="w-3.5 h-3.5 text-[#7F8CA3]" />
                            <span>{user.phone || "-"}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        {user.dob ? (
                          <div className="flex items-center gap-1.5 text-xs text-[#A9B4C7]">
                            <Calendar className="w-3.5 h-3.5 text-[#7F8CA3]" />
                            <span>{calculateAge(user.dob)} tuổi</span>
                          </div>
                        ) : (
                          <span className="text-[#7F8CA3] font-mono text-xs">-</span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {getRoleBadge(user.role_name)}
                          {user.cinema_id && (
                            <span className="text-[11px] text-[#A9B4C7] font-mono flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-[#FF9B3F]" />
                              Rạp #{user.cinema_id}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>{getMembershipBadge(user.rank_name)}</TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#FFB45B]">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{user.current_points?.toLocaleString("vi-VN") || 0}</span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <InternalBadge
                          type={user.status === "Active" ? "active" : "inactive"}
                          label={user.status === "Active" ? "Active" : "Banned"}
                        />
                      </TableCell>

                      <TableCell className="internal-cell-secondary text-[#A9B4C7] font-mono">
                        {new Date(user.created_at).toLocaleDateString("vi-VN")}
                      </TableCell>

                      <TableCell className="text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-[#A9B4C7] hover:text-[#F4F7FB] hover:bg-[#132033] border border-transparent hover:border-[#22324A] rounded-xl">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[#0D1624] border-[#22324A] text-[#F4F7FB] rounded-xl shadow-xl">
                            <DropdownMenuLabel className="text-xs text-[#A9B4C7]">Thao tác tài khoản</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-[#22324A]" />
                            <DropdownMenuItem
                              onClick={() => handleEditUser(user)}
                              className="focus:bg-[#18283F] focus:text-[#F4F7FB] text-xs cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5 mr-2 text-amber-400" />
                              Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleStatus(user)}
                              disabled={isSelfUser(user)}
                              className="focus:bg-[#18283F] focus:text-[#F4F7FB] text-xs cursor-pointer"
                            >
                              {user.status === "Active" ? (
                                <>
                                  <Ban className="w-3.5 h-3.5 mr-2 text-[#FF6B81]" />
                                  Khóa tài khoản
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 mr-2 text-[#3DDC97]" />
                                  Mở khóa tài khoản
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(user)}
                              disabled={isSelfUser(user)}
                              className="focus:bg-rose-500/20 text-[#FF6B81] text-xs cursor-pointer"
                            >
                              <Trash className="w-3.5 h-3.5 mr-2" />
                              Xóa tài khoản
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.total_pages > 1 && (
        <div className="flex items-center justify-between text-xs text-white/50 px-2">
          <div>
            Hiển thị {(pagination.page - 1) * pagination.limit + 1} -{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
            trong {pagination.total} người dùng
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page === 1 || isLoading}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs h-8"
            >
              Trước
            </Button>
            <span className="font-mono text-white/80">
              {pagination.page} / {pagination.total_pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page === pagination.total_pages || isLoading}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs h-8"
            >
              Sau
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setDeleteTargetUser(null);
        }}
      >
        <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-md rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#1F2937]">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Xác Nhận Xử Lý Tài Khoản
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              {deleteTargetUser
                ? `Bạn sắp xử lý tài khoản ${deleteTargetUser.full_name} (${deleteTargetUser.email}).`
                : "Bạn sắp xử lý tài khoản này."}
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-[#E2E6EA] bg-[#F8F9FA] p-3 text-xs leading-relaxed text-[#667085]">
            Nếu tài khoản chưa có giao dịch/đặt vé, hệ thống sẽ xóa vĩnh viễn. Nếu tài khoản đã phát sinh giao dịch, hệ thống sẽ tự động chuyển sang khóa tài khoản để bảo toàn số liệu kế toán.
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeleteTargetUser(null);
              }}
              disabled={isDeletingUser}
              className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl text-xs"
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDeleteUser}
              disabled={isDeletingUser}
              className="rounded-xl text-xs font-bold"
            >
              {isDeletingUser ? "Đang xử lý..." : "Xác nhận xử lý"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-md rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Edit className="w-5 h-5 text-amber-500" />
              Chỉnh Sửa Thông Tin Người Dùng
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              Cập nhật tài khoản {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Họ và Tên *</Label>
              <Input
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Số Điện Thoại</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                maxLength={11}
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Ngày Sinh</Label>
              <Input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                max={new Date().toISOString().split("T")[0]}
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Vai Trò Hệ Thống</Label>
              <Select
                value={formData.role_id.toString()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    role_id: parseInt(value),
                    cinema_id: "",
                  })
                }
              >
                <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                  {roles
                    .filter((role) => role.name.toLowerCase() !== "guest")
                    .map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        {role.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {(roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "staff" ||
              roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "manager") && (
              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Chi nhánh Rạp *</Label>
                <Select
                  value={formData.cinema_id.toString()}
                  onValueChange={(value) =>
                    setFormData({ ...formData, cinema_id: value })
                  }
                >
                  <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                    <SelectValue placeholder="Chọn rạp..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                    {cinemas.map((cinema) => {
                      const isManagerRole =
                        roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "manager";
                      const isAlreadyAssigned = !!(
                        isManagerRole &&
                        cinema.manager_id &&
                        cinema.manager_id !== selectedUser?.id
                      );

                      return (
                        <SelectItem
                          key={cinema.id}
                          value={cinema.id.toString()}
                          disabled={isAlreadyAssigned}
                        >
                          {cinema.name}
                          {isAlreadyAssigned ? ` (Đã gán quản lý khác)` : ""}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setSelectedUser(null);
              }}
              className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl"
            >
              Hủy
            </Button>
            <Button onClick={handleUpdateUser} className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl">
              Cập Nhật Hồ Sơ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog
        open={isCreateDialogOpen}
        onOpenChange={(open) => {
          setIsCreateDialogOpen(open);
          if (open) {
            setSelectedUser(null);
            resetFormData();
          }
        }}
      >
        <DialogContent className="bg-white border border-[#E2E6EA] text-[#1F2937] max-w-md rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#FF6A1A]" />
              Thêm Người Dùng Mới
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              Khởi tạo tài khoản người dùng hoặc nhân sự nội bộ
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Email đăng nhập *</Label>
              <Input
                type="email"
                placeholder="user@galaxy.vn"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Họ và Tên *</Label>
              <Input
                placeholder="Nguyễn Văn A"
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Số Điện Thoại</Label>
              <Input
                placeholder="0901234567"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                maxLength={11}
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Ngày Sinh (dùng làm pass mặc định ddmmyyyy) *</Label>
              <Input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                max={new Date().toISOString().split("T")[0]}
                autoComplete="off"
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#667085]">Vai Trò Hệ Thống</Label>
              <Select
                value={formData.role_id.toString()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    role_id: parseInt(value),
                    cinema_id: "",
                  })
                }
              >
                <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                  {roles
                    .filter((role) => role.name.toLowerCase() !== "guest")
                    .map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        {role.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {(roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "staff" ||
              roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "manager") && (
              <div className="space-y-1.5">
                <Label className="text-xs text-[#667085]">Chi nhánh Rạp *</Label>
                <Select
                  value={formData.cinema_id.toString()}
                  onValueChange={(value) =>
                    setFormData({ ...formData, cinema_id: value })
                  }
                >
                  <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl">
                    <SelectValue placeholder="Chọn rạp..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-[#E2E6EA] text-[#1F2937]">
                    {cinemas.map((cinema) => {
                      const isManagerRole =
                        roles.find((r) => r.id === formData.role_id)?.name?.toLowerCase() === "manager";
                      const isAlreadyAssigned = !!(
                        isManagerRole && cinema.manager_id
                      );

                      return (
                        <SelectItem
                          key={cinema.id}
                          value={cinema.id.toString()}
                          disabled={isAlreadyAssigned}
                        >
                          {cinema.name}
                          {isAlreadyAssigned ? ` (Đã gán quản lý khác)` : ""}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
              className="border-[#E2E6EA] bg-white hover:bg-[#F8F9FA] text-[#1F2937] rounded-xl"
            >
              Hủy
            </Button>
            <Button onClick={handleCreateUser} className="bg-[#FF6A1A] hover:bg-[#e5590f] text-white font-bold rounded-xl">
              Tạo Tài Khoản
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
