import React, { useState, useEffect } from "react";
import {
  Shield,
  CheckCircle,
  Loader2,
  Save,
  RotateCcw,
  Search,
  Info,
  ChevronDown,
  UserCheck,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { permissionsService } from "@/services/permissions";
import type { Permission, Role } from "@/types/permission";
import { cn } from "@/lib/utils";
import {
  InternalPageHeader,
  InternalStatCard,
  InternalPanel,
} from "@/components/internal";

const ROLES = [
  { id: 1, name: "Guest", color: "from-slate-600 to-slate-700", description: "Khách vãng lai chưa đăng ký" },
  { id: 2, name: "Member", color: "from-blue-600 to-indigo-600", description: "Thành viên khách hàng đã đăng ký" },
  { id: 3, name: "Staff", color: "from-emerald-600 to-teal-600", description: "Nhân viên quầy vé và soát vé" },
  { id: 4, name: "Manager", color: "from-purple-600 to-violet-600", description: "Quản lý chi nhánh cụm rạp" },
];

const MODULE_COLORS: Record<string, string> = {
  movies: "bg-purple-500",
  users: "bg-blue-500",
  bookings: "bg-emerald-500",
  tickets: "bg-orange-500",
  reports: "bg-pink-500",
  cinemas: "bg-cyan-500",
  halls: "bg-indigo-500",
  showtimes: "bg-amber-500",
  transactions: "bg-emerald-500",
  promotions: "bg-rose-500",
  concessions: "bg-violet-500",
  reviews: "bg-lime-500",
  system: "bg-red-500",
};

// Hard-restrict: mỗi role chỉ được gán những permissions phù hợp cấp bậc
const ROLE_ALLOWED_PERMISSIONS: Record<number, string[] | "all"> = {
  1: [
    "movies.view",
    "cinemas.view",
    "showtimes.view",
    "promotions.view",
    "concessions.view",
    "reviews.view",
  ],
  2: [
    "movies.view",
    "cinemas.view",
    "showtimes.view",
    "promotions.view",
    "concessions.view",
    "reviews.view",
    "users.view_own",
    "bookings.view_own",
    "bookings.create",
    "bookings.cancel",
    "transactions.view_own",
    "transactions.process",
    "reviews.create",
    "reviews.update_own",
    "reviews.delete_own",
  ],
  3: [
    "movies.view",
    "cinemas.view",
    "showtimes.view",
    "promotions.view",
    "concessions.view",
    "reviews.view",
    "users.view_own",
    "bookings.view_own",
    "bookings.create",
    "bookings.cancel",
    "bookings.view_all",
    "bookings.pos",
    "tickets.view_own",
    "tickets.view_all",
    "tickets.scan",
    "tickets.approve_entry",
    "transactions.view_own",
    "transactions.process",
    "reviews.create",
    "reviews.update_own",
    "reviews.delete_own",
  ],
  4: [
    "movies.view",
    "movies.create",
    "movies.update",
    "movies.delete",
    "movies.upload_poster",
    "movies.import",
    "cinemas.update",
    "halls.view",
    "halls.create",
    "halls.update",
    "halls.delete",
    "halls.manage_layout",
    "showtimes.view",
    "showtimes.create",
    "showtimes.update",
    "showtimes.delete",
    "showtimes.auto_generate",
    "concessions.view",
    "concessions.update",
    "reviews.view",
    "reviews.view_all",
    "reviews.create",
    "reviews.update_own",
    "reviews.delete_own",
    "users.view_own",
    "bookings.view_own",
    "bookings.view_all",
    "bookings.create",
    "bookings.cancel",
    "bookings.update",
    "bookings.refund",
    "transactions.view_own",
    "transactions.view_all",
    "transactions.process",
    "reports.dashboard",
    "reports.revenue",
    "reports.occupancy",
    "reports.export",
  ],
  5: "all",
};

const filterPermissionsByRole = (
  grouped: Record<string, Permission[]>,
  roleId: number,
): Record<string, Permission[]> => {
  const allowed = ROLE_ALLOWED_PERMISSIONS[roleId];
  if (allowed === "all") return grouped;
  if (!allowed) return {};

  const filtered: Record<string, Permission[]> = {};
  for (const [module, perms] of Object.entries(grouped)) {
    const matched = perms.filter((p) => allowed.includes(p.name));
    if (matched.length > 0) {
      filtered[module] = matched;
    }
  }
  return filtered;
};

const AdminRolePermissions: React.FC = () => {
  const { toast } = useToast();

  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(3); // Default Staff
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [groupedPermissions, setGroupedPermissions] = useState<
    Record<string, Permission[]>
  >({});
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<Set<number>>(
    new Set()
  );
  const [originalPermissionIds, setOriginalPermissionIds] = useState<Set<number>>(
    new Set()
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (roles.length > 0) {
      fetchRolePermissions(selectedRoleId);
    }
  }, [selectedRoleId, roles]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [rolesData, permsData] = await Promise.all([
        permissionsService.getRoles(),
        permissionsService.getPermissions(),
      ]);

      const filteredRoles = rolesData.filter((r) => r.id !== 5);
      setRoles(filteredRoles);
      setAllPermissions(permsData.permissions);
      setGroupedPermissions(permsData.grouped);

      const allModNames = new Set(Object.keys(permsData.grouped));
      setOpenModules(allModNames);
    } catch (error) {
      toast({
        title: "Lỗi tải dữ liệu",
        description: "Không thể lấy danh sách quyền từ máy chủ",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRolePermissions = async (roleId: number) => {
    try {
      const res = await permissionsService.getRolePermissions(roleId);
      const rolePerms = res.data?.permissions || [];
      const allowedNames = ROLE_ALLOWED_PERMISSIONS[roleId];
      const validPerms =
        allowedNames === "all"
          ? rolePerms
          : rolePerms.filter((p) => (allowedNames || []).includes(p.name));

      const ids = new Set<number>(validPerms.map((p) => p.id));
      setSelectedPermissionIds(ids);
      setOriginalPermissionIds(new Set<number>(ids));
    } catch (error) {
      toast({
        title: "Lỗi tải quyền",
        description: `Không thể lấy quyền của vai trò ${roleId}`,
        variant: "destructive",
      });
    }
  };

  const handleTogglePermission = (permissionId: number) => {
    const next = new Set(selectedPermissionIds);
    if (next.has(permissionId)) {
      next.delete(permissionId);
    } else {
      next.add(permissionId);
    }
    setSelectedPermissionIds(next);
  };

  const handleToggleModule = (module: string) => {
    const modulePerms = allowedGroupedPermissions[module] || [];
    const modulePermIds = modulePerms.map((p) => p.id);
    const allSelected = modulePermIds.every((id) => selectedPermissionIds.has(id));

    const next = new Set(selectedPermissionIds);
    if (allSelected) {
      modulePermIds.forEach((id) => next.delete(id));
    } else {
      modulePermIds.forEach((id) => next.add(id));
    }
    setSelectedPermissionIds(next);
  };

  const handleSelectAll = () => {
    const allAllowedIds = Object.values(allowedGroupedPermissions)
      .flat()
      .map((p) => p.id);
    setSelectedPermissionIds(new Set(allAllowedIds));
  };

  const handleDeselectAll = () => {
    setSelectedPermissionIds(new Set());
  };

  const toggleAccordion = (module: string) => {
    const next = new Set(openModules);
    if (next.has(module)) {
      next.delete(module);
    } else {
      next.add(module);
    }
    setOpenModules(next);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await permissionsService.updateRolePermissions(
        selectedRoleId,
        Array.from(selectedPermissionIds)
      );

      setOriginalPermissionIds(new Set(selectedPermissionIds));
      toast({
        title: "✅ Thành công",
        description: `Đã cập nhật ${selectedPermissionIds.size} quyền cho vai trò ${selectedRole?.name}`,
      });
    } catch (error) {
      toast({
        title: "❌ Lỗi khi lưu",
        description: "Không thể lưu cập nhật quyền hạn",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSelectedPermissionIds(new Set(originalPermissionIds));
  };

  const hasChanges =
    selectedPermissionIds.size !== originalPermissionIds.size ||
    Array.from(selectedPermissionIds).some((id) => !originalPermissionIds.has(id));

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  const allowedGroupedPermissions = filterPermissionsByRole(
    groupedPermissions,
    selectedRoleId
  );
  const allowedPermissions = Object.values(allowedGroupedPermissions).flat();

  const filteredModules = Object.keys(allowedGroupedPermissions).filter((module) => {
    if (!searchTerm) return true;
    const perms = allowedGroupedPermissions[module];
    return perms.some(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.display_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[500px] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-ops-accent-orange" />
        <p className="text-sm font-mono text-ops-text-muted">Đang tải ma trận phân quyền hệ thống...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto pb-24">
      {/* Header */}
      <InternalPageHeader
        badge="Security & RBAC Matrix"
        title="Phân Quyền Vai Trò (Roles & Permissions)"
        description="Thiết lập ma trận quyền hạn granular cho từng vai trò người dùng trong hệ thống"
        actions={
          hasChanges && (
            <div className="flex gap-2.5">
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary hover:bg-ops-surface-hover text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Hoàn tác
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-semibold hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-orange-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Lưu Thay Đổi</span>
              </button>
            </div>
          )
        }
      />

      {/* Role Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLES.map((role) => {
          const isSelected = selectedRoleId === role.id;
          return (
            <div
              key={role.id}
              onClick={() => setSelectedRoleId(role.id)}
              className={cn(
                "p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between group",
                isSelected
                  ? "bg-ops-accent-orange/10 border-ops-accent-orange shadow-lg shadow-orange-500/10"
                  : "bg-ops-surface border-ops-border-subtle hover:border-ops-border-strong hover:bg-ops-surface-hover"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white shadow-lg", role.color)}>
                  <Shield className="w-6 h-6" />
                </div>
                {isSelected && (
                  <span className="px-2.5 py-0.5 rounded-full bg-ops-accent-orange/20 border border-ops-accent-orange/40 text-ops-accent-orange text-xs font-mono font-bold">
                    ACTIVE
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-bold text-ops-text-primary group-hover:text-ops-accent-orange transition-colors">
                  {role.name}
                </h3>
                <p className="text-xs text-ops-text-muted mt-1 leading-relaxed">{role.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-ops-border-subtle flex items-center justify-between text-xs font-mono">
                <span className="text-ops-text-muted">Quyền áp dụng:</span>
                <span className="text-amber-400 font-bold">
                  {isSelected ? selectedPermissionIds.size : "-"} quyền
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <InternalStatCard
          label="Đã cấp phép"
          value={selectedPermissionIds.size}
          subtext={`/ ${allowedPermissions.length} quyền cho phép`}
          icon={CheckCircle}
          accent="success"
        />
        <InternalStatCard
          label="Thay đổi"
          value={Math.abs(selectedPermissionIds.size - originalPermissionIds.size)}
          subtext={hasChanges ? "Có thay đổi chưa lưu" : "Đã đồng bộ"}
          icon={Info}
          accent="warning"
        />
        <InternalStatCard
          label="Tỷ trọng cấp quyền"
          value={`${allowedPermissions.length > 0 ? Math.round((selectedPermissionIds.size / allowedPermissions.length) * 100) : 0}%`}
          subtext="Theo hạn mức vai trò"
          icon={UserCheck}
          accent="info"
        />
        <InternalStatCard
          label="Modules kích hoạt"
          value={Object.keys(allowedGroupedPermissions).filter((module) => {
            const modulePerms = allowedGroupedPermissions[module];
            return modulePerms.some((p) => selectedPermissionIds.has(p.id));
          }).length}
          subtext={`/ ${Object.keys(allowedGroupedPermissions).length} modules`}
          icon={Shield}
          accent="brand"
        />
      </div>

      {/* Filter and Bulk Actions Bar */}
      <InternalPanel>
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ops-text-muted" />
            <input
              placeholder="Tìm theo mã permission hoặc tên hiển thị..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-ops-surface-dark border border-ops-border-subtle text-ops-text-primary text-sm placeholder:text-ops-text-muted focus:outline-none focus:border-ops-accent-orange transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleSelectAll}
              className="flex-1 sm:flex-none px-3.5 h-10 rounded-xl bg-ops-surface hover:bg-ops-surface-hover text-ops-text-primary text-xs font-semibold border border-ops-border-subtle transition-all cursor-pointer"
            >
              Chọn tất cả
            </button>
            <button
              onClick={handleDeselectAll}
              className="flex-1 sm:flex-none px-3.5 h-10 rounded-xl bg-ops-surface hover:bg-ops-surface-hover text-ops-text-muted hover:text-ops-text-primary text-xs font-semibold border border-ops-border-subtle transition-all cursor-pointer"
            >
              Bỏ chọn tất cả
            </button>
          </div>
        </div>
      </InternalPanel>

      {/* Permissions Accordion Container */}
      <InternalPanel>
        <div className="flex items-center justify-between pb-4 border-b border-ops-border-subtle mb-4">
          <div>
            <h2 className="text-base font-bold text-ops-text-primary flex items-center gap-2">
              <Shield className="w-4 h-4 text-ops-accent-orange" />
              Chi Tiết Quyền Cho: <span className="text-ops-accent-orange">{selectedRole?.name}</span>
            </h2>
            <p className="text-xs text-ops-text-muted mt-0.5">
              Click vào module để mở rộng danh sách tính năng
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-ops-surface-dark border border-ops-border-subtle text-ops-text-secondary">
            {selectedPermissionIds.size} / {allowedPermissions.length} quyền
          </span>
        </div>

        <div className="space-y-3">
          {filteredModules.map((module) => {
            const modulePerms = allowedGroupedPermissions[module].filter(
              (p) =>
                !searchTerm ||
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.display_name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            const selectedInModule = modulePerms.filter((p) => selectedPermissionIds.has(p.id)).length;
            const allSelected = modulePerms.length > 0 && modulePerms.length === selectedInModule;
            const isOpen = openModules.has(module);

            return (
              <div
                key={module}
                className="rounded-xl border border-ops-border-subtle bg-ops-surface-dark overflow-hidden transition-all"
              >
                {/* Module Header Bar */}
                <div className="flex items-center justify-between p-4 bg-ops-surface/40 hover:bg-ops-surface/70 transition-colors">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() => handleToggleModule(module)}
                      className="w-4 h-4 rounded border-ops-border-subtle text-ops-accent-orange focus:ring-0 focus:ring-offset-0 bg-ops-surface-dark cursor-pointer accent-orange-500"
                    />
                    <div className={cn("w-3 h-3 rounded-full shrink-0", MODULE_COLORS[module] || "bg-slate-500")} />
                    <span className="font-bold text-sm text-ops-text-primary uppercase tracking-wide">{module}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-ops-text-muted px-2.5 py-0.5 rounded-md bg-ops-surface border border-ops-border-subtle">
                      {selectedInModule} / {modulePerms.length}
                    </span>
                    <button
                      onClick={() => toggleAccordion(module)}
                      className="p-1 text-ops-text-muted hover:text-ops-text-primary transition-colors cursor-pointer"
                    >
                      <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
                    </button>
                  </div>
                </div>

                {/* Module Permissions Grid */}
                {isOpen && (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-ops-border-subtle bg-ops-surface-dark/50">
                    {modulePerms.map((permission) => {
                      const isChecked = selectedPermissionIds.has(permission.id);
                      return (
                        <div
                          key={permission.id}
                          onClick={() => handleTogglePermission(permission.id)}
                          className={cn(
                            "flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer group",
                            isChecked
                              ? "bg-ops-accent-orange/10 border-ops-accent-orange/40 shadow-sm"
                              : "bg-ops-surface border-ops-border-subtle hover:bg-ops-surface-hover hover:border-ops-border-strong"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePermission(permission.id)}
                            className="mt-0.5 w-4 h-4 rounded border-ops-border-subtle text-ops-accent-orange focus:ring-0 bg-ops-surface-dark cursor-pointer accent-orange-500"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-xs text-ops-text-primary group-hover:text-ops-accent-orange transition-colors">
                              {permission.display_name}
                            </div>
                            <div className="text-[11px] font-mono text-ops-text-muted mt-0.5">
                              {permission.name}
                            </div>
                            {permission.description && (
                              <div className="text-[11px] text-ops-text-muted mt-1 leading-relaxed">
                                {permission.description}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </InternalPanel>

      {/* Floating Save Drawer */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className="rounded-2xl border border-ops-accent-orange/40 bg-ops-surface/95 backdrop-blur-xl p-4 shadow-2xl flex items-center gap-4 text-xs font-mono">
            <div>
              <p className="font-bold text-ops-text-primary font-sans">Chưa lưu thay đổi</p>
              <p className="text-ops-accent-orange">
                {selectedPermissionIds.size - originalPermissionIds.size > 0 ? "+" : ""}
                {selectedPermissionIds.size - originalPermissionIds.size} permissions
              </p>
            </div>
            <button
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl border border-ops-border-subtle text-ops-text-secondary hover:text-ops-text-primary hover:bg-ops-surface-hover font-sans font-semibold transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-sans font-semibold hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-orange-500/25 flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Lưu Ngay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRolePermissions;
