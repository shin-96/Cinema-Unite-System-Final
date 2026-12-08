import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LucideIcon, ChevronLeft, ChevronRight } from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: string | number;
}

export interface InternalSidebarProps {
  brandName?: string;
  brandSubtitle?: string;
  brandIcon?: React.ReactNode;
  brandLink?: string;
  items: NavItem[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  className?: string;
  footer?: React.ReactNode;
  variant?: "dark" | "light";
}

export const InternalSidebar: React.FC<InternalSidebarProps> = ({
  brandName = "GALAXY OPERATIONS",
  brandSubtitle = "Control Terminal",
  brandIcon,
  brandLink = "/",
  items,
  collapsed,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  className,
  footer,
  variant = "dark",
}) => {
  const location = useLocation();
  const isLight = variant === "light";

  const isItemActive = (item: NavItem) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return (
      location.pathname === item.path ||
      (item.path !== "/" && location.pathname.startsWith(item.path + "/"))
    );
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "flex flex-col transition-all duration-200 z-40 shrink-0 select-none bg-[#FCFCFD] border-r border-[#E2E6EA] text-[#1F2937]",
          // Desktop fixed sidebar
          "hidden lg:flex lg:sticky lg:top-0 lg:h-screen",
          collapsed ? "lg:w-[72px]" : "lg:w-[220px]",
          // Mobile drawer
          mobileOpen &&
            "fixed inset-y-0 left-0 flex w-[260px] shadow-2xl z-50 lg:shadow-none",
          className
        )}
      >
        {/* Brand header */}
        <div
          className="h-16 flex items-center justify-between px-3.5 shrink-0 border-b border-[#E2E6EA]"
        >
          {!collapsed ? (
            <Link
              to={brandLink}
              className="flex items-center gap-2.5 min-w-0 group"
              onClick={onCloseMobile}
            >
              {brandIcon}
              <div className="min-w-0">
                <span
                  className={cn(
                    "font-bold text-[15px] truncate block leading-tight",
                    isLight ? "text-[#172033]" : "text-[#F6F8FC] tracking-wider uppercase"
                  )}
                >
                  {brandName}
                </span>
                <span
                  className={cn(
                    "text-[12px] truncate block leading-tight mt-0.5",
                    isLight ? "text-[#667085] font-normal" : "text-[#FF9A45] font-mono tracking-wider uppercase"
                  )}
                >
                  {brandSubtitle}
                </span>
              </div>
            </Link>
          ) : (
            <Link
              to={brandLink}
              className="mx-auto flex items-center justify-center"
              title={brandName}
            >
              {brandIcon}
            </Link>
          )}

          {/* Desktop collapse button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn(
              "hidden lg:flex w-7 h-7 rounded-[8px] items-center justify-center transition-colors shrink-0 border",
              isLight
                ? "bg-white border-[#E1E5EA] text-[#667085] hover:text-[#172033] hover:bg-[#F0F2F5]"
                : "bg-[#152238] border-[#2B3C56] text-[#B2BED0] hover:text-[#F6F8FC] hover:bg-[#20324E]"
            )}
            title={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5 stroke-[2]" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </button>
        </div>

        {/* Navigation items list */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 scrollbar-none">
          {items.map((item) => {
            const active = isItemActive(item);
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[10px] text-[14px] transition-all duration-150 relative group cursor-pointer",
                  collapsed ? "h-11 justify-center px-0" : "h-11 px-3",
                  active
                    ? "bg-[#FFF1E8] text-[#C9501C] font-semibold border border-[#F56A2A]/25"
                    : "text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] border border-transparent font-medium"
                )}
              >
                <Icon
                  className={cn(
                    "w-[18px] h-[18px] stroke-[1.8] shrink-0 transition-colors",
                    active ? "text-[#F56A2A]" : "text-[#667085] group-hover:text-[#1F2937]"
                  )}
                />

                {!collapsed && (
                  <span className="truncate flex-1 text-[14px] leading-normal">
                    {item.label}
                  </span>
                )}
                {active && !collapsed && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#F56A2A]" />
                )}
                {active && collapsed && (
                  <span className="absolute -left-1.5 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#F56A2A]" />
                )}

                {!collapsed && item.badge !== undefined && (
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0",
                      isLight
                        ? active
                          ? "bg-[#F97335] text-white"
                          : "bg-[#F1EEE9] text-[#667085]"
                        : active
                        ? "bg-[#FF9A45]/20 text-[#FF9A45] font-mono"
                        : "bg-[#1A2941] text-[#8795AA] font-mono"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer info/actions */}
        {footer && (
          <div
            className={cn(
              "p-3 border-t shrink-0",
              isLight
                ? "border-[#E3DED7] bg-transparent text-[#667085]"
                : "border-[#2B3C56] bg-[#152238]/40"
            )}
          >
            {footer}
          </div>
        )}
      </aside>
    </>
  );
};

export default InternalSidebar;
