import React, { useEffect, useState, useCallback } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Film,
  Users,
  Armchair,
  BarChart3,
  Calendar,
  Building2,
  Package,
  MessageSquare,
  Receipt,
} from "lucide-react";
import { useAuth } from "@/contexts/AppContext";
import { apiCall, API_ENDPOINTS } from "@/lib/api";
import {
  InternalShell,
  InternalSidebar,
  InternalTopbar,
  NavItem,
} from "@/components/internal";
import RoleLogo from "@/components/common/RoleLogo";

interface CinemaInfo {
  id: number;
  name: string;
  address: string;
  hall_count: number;
}

const ManagerLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, isLoggingOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cinemaInfo, setCinemaInfo] = useState<CinemaInfo | null>(null);

  // Auth guard
  useEffect(() => {
    if (isLoggingOut) return;
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }
    if (user && user.role !== "manager" && user.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoggingOut, user, navigate]);

  // Load cinema info for header
  const loadCinema = useCallback(async () => {
    try {
      const res = await apiCall<{
        success: boolean;
        data: { cinema: CinemaInfo };
      }>(API_ENDPOINTS.MANAGER_CINEMA_INFO);
      if (res.success) setCinemaInfo(res.data.cinema);
    } catch {
      // silent fail
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) void loadCinema();
  }, [isAuthenticated, user, loadCinema]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (isLoggingOut) return null;
  if (!isAuthenticated || !user) return null;

  const navItems: NavItem[] = [
    {
      label: "Tổng Quan",
      path: "/manager",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Cập Nhật Rạp",
      path: "/manager/cinema",
      icon: Building2,
    },
    {
      label: "Quản Lý Phim",
      path: "/manager/movies",
      icon: Film,
    },
    {
      label: "Lịch Chiếu Phim",
      path: "/manager/showtimes",
      icon: Calendar,
    },
    {
      label: "Sơ Đồ Chỗ Ngồi",
      path: "/manager/seats",
      icon: Armchair,
    },
    {
      label: "Đội Ngũ Nhân Viên",
      path: "/manager/staff",
      icon: Users,
    },
    {
      label: "Bắp Nước & Combo",
      path: "/manager/concessions",
      icon: Package,
    },
    {
      label: "Đánh Giá Khách Hàng",
      path: "/manager/reviews",
      icon: MessageSquare,
    },
    {
      label: "Nhật Ký Giao Dịch",
      path: "/manager/transactions",
      icon: Receipt,
    },
    {
      label: "Báo Cáo & Thống Kê",
      path: "/manager/reports",
      icon: BarChart3,
    },
  ];

  return (
    <InternalShell
      variant="light"
      sidebar={
        <InternalSidebar
          variant="light"
          brandName="Galaxy Cinema"
          brandSubtitle={cinemaInfo?.name || user?.cinema_name || "Quản lý rạp"}
          brandIcon={
            <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E2E6EA] p-0.5 flex items-center justify-center shrink-0 shadow-2xs">
              <RoleLogo role="manager" className="w-full h-full object-contain" alt="Galaxy Cinema Manager" />
            </div>
          }
          brandLink="/manager"
          items={navItems}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          footer={
            !collapsed ? (
              <div className="text-xs text-[#667085] leading-tight">
                <span className="text-[#348B6A] font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#348B6A] animate-pulse" />
                  {cinemaInfo?.hall_count ? `${cinemaInfo.hall_count} phòng chiếu` : "Hoạt động"}
                </span>
                <p className="truncate mt-0.5 text-[#172033] font-medium">
                  {cinemaInfo?.name || user?.cinema_name || "Galaxy Cinema"}
                </p>
              </div>
            ) : null
          }
        />
      }
      topbar={
        <InternalTopbar
          variant="light"
          role="manager"
          roleName="Quản lý rạp"
          roleBadgeColor="orange"
          cinemaName={cinemaInfo?.name || user?.cinema_name || "Cụm Rạp Galaxy"}
          userName={user.name || user.email}
          userEmail={user.email}
          onLogout={logout}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
      }
    >
      <Outlet />
    </InternalShell>
  );
};

export default ManagerLayout;
