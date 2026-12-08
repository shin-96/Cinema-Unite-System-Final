import React from "react";
import { cn } from "@/lib/utils";
import { Menu, Clock, MapPin, Shield, LogOut, User as UserIcon } from "lucide-react";
import NotificationDropdown from "@/components/NotificationDropdown";
import RoleLogo from "@/components/common/RoleLogo";

export interface InternalTopbarProps {
  roleName: string;
  role?: "admin" | "manager" | "staff" | "customer";
  roleBadgeColor?: "orange" | "blue" | "green";
  cinemaName?: string;
  userName?: string;
  userEmail?: string;
  currentTime?: string;
  showClock?: boolean;
  onLogout?: () => void;
  onOpenMobileMenu?: () => void;
  onMenuClick?: () => void;
  rightActions?: React.ReactNode;
  variant?: "dark" | "light";
  className?: string;
}

export const InternalTopbar: React.FC<InternalTopbarProps> = ({
  roleName,
  role,
  roleBadgeColor = "orange",
  cinemaName,
  userName,
  userEmail,
  currentTime,
  showClock = true,
  onLogout,
  onOpenMobileMenu,
  onMenuClick,
  rightActions,
  variant = "dark",
  className,
}) => {
  const handleMenuClick = onOpenMobileMenu || onMenuClick;
  const isLight = variant === "light";

  const roleStyles = {
    orange: "bg-[#FFF1E8] border-[#F56A2A]/25 text-[#C9501C]",
    blue: "bg-[#EEF4FA] border-[#557AA3]/25 text-[#557AA3]",
    green: "bg-[#EAF6F1] border-[#348B6A]/25 text-[#348B6A]",
  };

  return (
    <header
      className={cn(
        "h-16 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shrink-0 shadow-xs border-b bg-white border-[#E2E6EA] text-[#1F2937]",
        className
      )}
    >
      {/* Left side: Mobile menu toggle + Contextual location & role */}
      <div className="flex items-center gap-3 min-w-0">
        {handleMenuClick && (
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={handleMenuClick}
              className="w-9 h-9 rounded-lg bg-white border border-[#E2E6EA] text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="w-4 h-4 stroke-[2]" />
            </button>
            <RoleLogo role={role || roleName} className="w-7 h-7 object-contain" />
          </div>
        )}

        {/* Role badge */}
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-normal border shrink-0",
            roleStyles[roleBadgeColor]
          )}
        >
          <RoleLogo role={role || roleName} className="w-3.5 h-3.5 object-contain" />
          {roleName}
        </span>

        {/* Cinema Branch indicator */}
        {cinemaName && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#667085] truncate font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#F56A2A] shrink-0" />
            <span className="truncate text-[#1F2937]">{cinemaName}</span>
          </div>
        )}
      </div>

      {/* Center: Live Digital Clock */}
      {currentTime && showClock && (
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg border border-[#E2E6EA] bg-[#F1F3F5] text-[12px] text-[#1F2937] font-medium"
        >
          <Clock className="w-3.5 h-3.5 text-[#F56A2A]" />
          <span className="font-semibold tracking-wide">{currentTime}</span>
        </div>
      )}

      {/* Right side: Notifications, Profile & Actions */}
      <div className="flex items-center gap-2.5">
        {rightActions}

        <NotificationDropdown />

        {/* User avatar / name */}
        {(userName || userEmail) && (
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-[#E2E6EA]">
            <div className="w-8 h-8 rounded-full border border-[#F56A2A]/20 bg-[#FFF1E8] text-[#F56A2A] font-bold text-xs flex items-center justify-center shrink-0">
              {userName ? userName.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
            </div>
            <div className="text-left min-w-0 max-w-[140px]">
              <p className="text-[13px] font-semibold truncate leading-tight text-[#1F2937]">
                {userName || "Quản trị viên"}
              </p>
              <p className="text-[11px] truncate leading-tight text-[#667085]">
                {userEmail}
              </p>
            </div>
          </div>
        )}

        {/* Logout button */}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="w-9 h-9 rounded-lg border border-[#E2E6EA] bg-white text-[#667085] hover:text-[#C95461] hover:border-[#C95461]/30 hover:bg-[#FCEDEF] flex items-center justify-center transition-colors cursor-pointer"
            title="Đăng xuất"
            aria-label="Đăng xuất"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};

export default InternalTopbar;
