import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Film,
  CalendarDays,
  Building2,
  Armchair,
  AlertTriangle,
  Receipt,
  Users,
  Sparkles,
  Package,
  MessageSquare,
  Bell,
  KeyRound,
  ShieldCheck,
  Sliders,
  Home,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LucideIcon,
  CircleAlert,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import RoleLogo from "@/components/common/RoleLogo";

interface MenuItem {
  label: string;
  path: string;
  icon: LucideIcon;
  exact?: boolean;
}

const menuItems: MenuItem[] = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Quản lý phim", path: "/admin/movies", icon: Film },
  { label: "Người dùng", path: "/admin/users", icon: Users },
  { label: "Cụm rạp", path: "/admin/cinemas", icon: Building2 },
  { label: "Sơ đồ ghế", path: "/admin/seats", icon: Armchair },
  { label: "Sự cố ghế", path: "/admin/seat-incidents", icon: CircleAlert },
  { label: "Khuyến mãi", path: "/admin/promotions", icon: Sparkles },
  { label: "Bắp nước", path: "/admin/concessions", icon: Package },
  { label: "Lịch chiếu", path: "/admin/scheduler", icon: CalendarDays },
  { label: "Giao dịch", path: "/admin/transactions", icon: Receipt },
  { label: "Đánh giá", path: "/admin/reviews", icon: MessageSquare },
  { label: "Thông báo", path: "/admin/notifications", icon: Bell },
  { label: "Phân quyền", path: "/admin/permissions", icon: KeyRound },
  { label: "Quyền theo vai trò", path: "/admin/role-permissions", icon: ShieldCheck },
  { label: "Cấu hình", path: "/admin/settings", icon: Sliders },
];

export interface AdminIconRailProps {
  onLogout?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AdminIconRail: React.FC<AdminIconRailProps> = ({
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const location = useLocation();

  // Determine initial collapsed state:
  // 1. If user previously selected a preference in localStorage, respect it.
  // 2. If first visit:
  //    - >= 1280px: expanded (collapsed = false)
  //    - 768px - 1279px: collapsed (collapsed = true)
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("adminSidebarCollapsed");
      if (saved !== null) {
        return saved === "true";
      }
      if (window.innerWidth >= 1280) {
        return false;
      }
      if (window.innerWidth >= 768) {
        return true;
      }
    }
    return false;
  });

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("adminSidebarCollapsed", String(next));
      return next;
    });
  };

  const isItemActive = (item: MenuItem) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return (
      location.pathname === item.path ||
      (item.path !== "/admin" && location.pathname.startsWith(item.path))
    );
  };

  // Render navigation item based on collapsed state
  const renderItem = (item: MenuItem) => {
    const active = isItemActive(item);
    const Icon = item.icon;

    if (collapsed) {
      return (
        <Tooltip key={item.path} delayDuration={100}>
          <TooltipTrigger asChild>
            <Link
              to={item.path}
              aria-label={item.label}
              onClick={onCloseMobile}
              className={cn(
                "w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-150 relative cursor-pointer",
                active
                  ? "bg-[#FFF1E8] text-[#F56A2A] border border-[#F56A2A]/25 font-semibold"
                  : "text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] border border-transparent"
              )}
            >
              <Icon className="w-[18px] h-[18px] stroke-[1.8]" />
              {active && (
                <span className="absolute -left-1.5 top-2 bottom-2 w-1 rounded-r-full bg-[#F56A2A]" />
              )}
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-[#1F2937] text-white text-xs font-medium px-2.5 py-1 rounded-md shadow-md z-50">
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={onCloseMobile}
        className={cn(
          "flex items-center gap-3 px-3 h-10 rounded-[10px] text-[14px] transition-all duration-150 relative cursor-pointer font-medium",
          active
            ? "bg-[#FFF1E8] text-[#C9501C] font-semibold border border-[#F56A2A]/25"
            : "text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] border border-transparent"
        )}
      >
        <Icon
          className={cn(
            "w-[18px] h-[18px] stroke-[1.8] shrink-0 transition-colors",
            active ? "text-[#F56A2A]" : "text-[#667085]"
          )}
        />
        <span className="truncate flex-1 text-[14px] leading-tight">
          {item.label}
        </span>
        {active && (
          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#F56A2A]" />
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full w-full select-none">
      {/* Brand Header */}
      <div
        className={cn(
          "h-16 shrink-0 flex items-center border-b border-[#E2E6EA] px-3.5",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {collapsed ? (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <Link
                to="/admin"
                className="w-10 h-10 rounded-[12px] bg-white border border-[#E2E6EA] p-1 flex items-center justify-center hover:border-[#F56A2A]/40 transition-colors shadow-2xs cursor-pointer"
              >
                <RoleLogo role="admin" className="w-full h-full object-contain" alt="Galaxy Cinema Admin" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#1F2937] text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-md z-50">
              Galaxy Cinema - Quản trị hệ thống
            </TooltipContent>
          </Tooltip>
        ) : (
          <Link
            to="/admin"
            className="flex items-center gap-2.5 min-w-0 group cursor-pointer"
            onClick={onCloseMobile}
          >
            <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E2E6EA] p-0.5 flex items-center justify-center shrink-0 group-hover:border-[#F56A2A]/40 transition-colors shadow-2xs">
              <RoleLogo role="admin" className="w-full h-full object-contain" alt="Galaxy Cinema Admin" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-[15px] text-[#1F2937] truncate block leading-tight">
                Galaxy Cinema
              </span>
              <span className="text-[11px] text-[#667085] truncate block leading-tight mt-0.5">
                Quản trị hệ thống
              </span>
            </div>
          </Link>
        )}

        {/* Desktop Collapse Toggle Button */}
        <button
          type="button"
          onClick={toggleCollapse}
          className={cn(
            "hidden md:flex w-7 h-7 rounded-lg items-center justify-center transition-colors shrink-0 border border-[#E2E6EA] bg-white text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] cursor-pointer",
            collapsed && "hidden"
          )}
          title={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
          aria-label={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
        >
          <ChevronLeft className="w-3.5 h-3.5 stroke-[2]" />
        </button>
      </div>

      {/* Navigation Items (Single Continuous List - No Groups) */}
      <div
        className={cn(
          "flex-1 overflow-y-auto py-3 space-y-1 no-scrollbar",
          collapsed ? "px-2 flex flex-col items-center gap-1.5" : "px-3"
        )}
      >
        {menuItems.map(renderItem)}
      </div>

      {/* Bottom Actions: Expand Toggle (if collapsed) + Portal + Logout */}
      <div
        className={cn(
          "shrink-0 pt-2.5 pb-3 border-t border-[#E2E6EA] flex flex-col gap-1.5 bg-[#FCFCFD]",
          collapsed ? "items-center px-2" : "px-3"
        )}
      >
        {/* If collapsed, show Expand Button at bottom */}
        {collapsed && (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleCollapse}
                className="w-10 h-9 rounded-[10px] flex items-center justify-center text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] border border-[#E2E6EA] bg-white transition-colors cursor-pointer mb-1"
                aria-label="Mở rộng menu"
              >
                <ChevronRight className="w-4 h-4 stroke-[2]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#1F2937] text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-md z-50">
              Mở rộng sidebar
            </TooltipContent>
          </Tooltip>
        )}

        {/* Customer Portal Link */}
        {collapsed ? (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <Link
                to="/"
                className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
                aria-label="Cổng khách hàng"
              >
                <Home className="w-[18px] h-[18px] stroke-[1.8]" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#1F2937] text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-md z-50">
              Cổng khách hàng
            </TooltipContent>
          </Tooltip>
        ) : (
          <Link
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-3 px-3 h-10 rounded-[10px] text-[14px] font-medium text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
          >
            <Home className="w-[18px] h-[18px] stroke-[1.8] shrink-0" />
            <span className="truncate">Cổng khách hàng</span>
          </Link>
        )}

        {/* Logout Button */}
        {onLogout &&
          (collapsed ? (
            <Tooltip delayDuration={150}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center text-[#667085] hover:text-[#C95461] hover:bg-[#FCEDEF] transition-colors cursor-pointer"
                  aria-label="Đăng xuất"
                >
                  <LogOut className="w-[18px] h-[18px] stroke-[1.8]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-[#C95461] text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-md z-50">
                Đăng xuất
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-3 px-3 h-10 rounded-[10px] text-[14px] font-medium text-[#667085] hover:text-[#C95461] hover:bg-[#FCEDEF] transition-colors cursor-pointer w-full text-left"
            >
              <LogOut className="w-[18px] h-[18px] stroke-[1.8] shrink-0" />
              <span className="truncate">Đăng xuất</span>
            </button>
          ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop & Drawer (<768px) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-over Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[240px] bg-[#FCFCFD] border-r border-[#E2E6EA] shadow-2xl transition-transform duration-200 md:hidden flex flex-col",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Admin Navigation Drawer"
      >
        {sidebarContent}
      </aside>

      {/* Desktop Adaptive Sidebar (>=768px) */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 h-screen sticky top-0 bg-[#FCFCFD] border-r border-[#E2E6EA] z-40 transition-[width] duration-200",
          collapsed ? "w-[72px]" : "w-[220px]"
        )}
        aria-label="Quản trị hệ thống sidebar"
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export const AdminAdaptiveSidebar = AdminIconRail;
export default AdminIconRail;
