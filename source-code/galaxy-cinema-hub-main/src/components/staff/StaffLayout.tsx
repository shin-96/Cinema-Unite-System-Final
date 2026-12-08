import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  QrCode,
  ShoppingCart,
  History,
  ReceiptText,
  Clock,
  MapPin,
  Shield,
  LogOut,
  Home,
  CircleAlert,
} from "lucide-react";
import { useAuth } from "@/contexts/AppContext";
import { InternalThemeContext } from "@/components/internal/InternalThemeContext";
import NotificationDropdown from "@/components/NotificationDropdown";
import { cn } from "@/lib/utils";
import RoleLogo from "@/components/common/RoleLogo";

const StaffLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, isLoggingOut } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("vi-VN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isLoggingOut) return;
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    if (
      user &&
      user.role !== "staff" &&
      user.role !== "manager" &&
      user.role !== "admin"
    ) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoggingOut, user, navigate]);

  if (isLoggingOut) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const navTabs = [
    { label: "Tổng quan", path: "/staff", icon: LayoutDashboard, exact: true },
    { label: "Quét vé", path: "/staff/scanner", icon: QrCode },
    { label: "Bán vé", path: "/staff/pos", icon: ShoppingCart },
    { label: "Báo ghế hỏng", path: "/staff/seat-incidents", icon: CircleAlert },
    { label: "Lịch sử quét", path: "/staff/scan-history", icon: History },
    {
      label: "Lịch sử thanh toán",
      path: "/staff/payment-history",
      icon: ReceiptText,
    },
  ];

  return (
    <InternalThemeContext.Provider value="light">
      <div className="min-h-screen bg-[#F6F7F9] text-[#1F2937] flex flex-col antialiased internal-dashboard selection:bg-[#FFF1E8] selection:text-[#C9501C]">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E2E6EA] sticky top-0 z-30 shadow-xs">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Left Brand + Cinema Identity */}
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/staff" className="flex items-center gap-2.5 shrink-0 group">
                <div className="w-9 h-9 rounded-[10px] bg-white border border-[#E2E6EA] p-0.5 flex items-center justify-center shrink-0 group-hover:border-[#F56A2A]/40 transition-colors shadow-2xs">
                  <RoleLogo role="staff" className="w-full h-full object-contain" alt="Galaxy Cinema Staff" />
                </div>
                <div className="hidden sm:block">
                  <span className="font-bold text-sm tracking-tight text-[#1F2937] block leading-tight">
                    Galaxy Cinema
                  </span>
                  <span className="text-[11px] text-[#667085] block leading-tight">
                    Cổng Vận Hành Nhân Viên
                  </span>
                </div>
              </Link>

              <div className="h-5 w-px bg-[#E2E6EA] hidden sm:block mx-1" />

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F1F3F5] text-[#1F2937] text-xs font-medium truncate max-w-[200px] sm:max-w-xs">
                <MapPin className="w-3.5 h-3.5 text-[#F56A2A] shrink-0" />
                <span className="truncate">{user.cinema_name || "Cụm rạp Galaxy"}</span>
              </div>
            </div>

            {/* Right Meta Actions & Profile */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Live Clock */}
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F1F3F5] text-xs text-[#667085]">
                <Clock className="w-3.5 h-3.5 text-[#F56A2A]" />
                <span className="font-mono font-medium text-[#1F2937]">{currentTime || "--:--:--"}</span>
              </div>

              {/* Notifications */}
              <NotificationDropdown />

              {/* Customer Portal Link */}
              <Link
                to="/"
                className="hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-[10px] bg-white border border-[#E2E6EA] text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] text-xs font-medium transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-[#F56A2A]" />
                <span>Cổng khách hàng</span>
              </Link>

              {/* Staff Profile Capsule */}
              <div className="flex items-center gap-2 pl-2 border-l border-[#E2E6EA]">
                <div className="w-8 h-8 rounded-full bg-[#FFF1E8] border border-[#F56A2A]/20 flex items-center justify-center text-[#F56A2A] text-xs font-bold shrink-0">
                  {user.name?.charAt(0) || "NV"}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#1F2937] leading-tight truncate max-w-[120px]">
                    {user.name || user.email}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#348B6A]">
                    <Shield className="w-2.5 h-2.5" />
                    Nhân viên
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <button
                type="button"
                onClick={logout}
                title="Đăng xuất"
                className="h-9 w-9 rounded-[10px] bg-white hover:bg-[#FCEDEF] border border-[#E2E6EA] hover:border-[#C95461]/30 text-[#667085] hover:text-[#C95461] flex items-center justify-center transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sub Navigation Bar */}
          <div className="border-t border-[#E2E6EA] bg-[#FCFCFD]">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
              <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1.5 no-scrollbar">
                {navTabs.map((tab) => {
                  const isActive = tab.exact
                    ? location.pathname === tab.path
                    : location.pathname.startsWith(tab.path);
                  const Icon = tab.icon;

                  return (
                    <Link
                      key={tab.path}
                      to={tab.path}
                      className={cn(
                        "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 whitespace-nowrap",
                        isActive
                          ? "bg-[#FFF1E8] text-[#C9501C] font-semibold border border-[#F56A2A]/20"
                          : "text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5]"
                      )}
                    >
                      <Icon className={cn("w-3.5 h-3.5", isActive ? "text-[#F56A2A]" : "text-[#667085]")} />
                      <span>{tab.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full min-w-0 mx-auto">
          <Outlet />
        </main>
      </div>
    </InternalThemeContext.Provider>
  );
};

export default StaffLayout;
