import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, Film, Menu, X, Sparkles, User, LogOut, Ticket, Settings, Shield, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AppContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NotificationDropdown from "@/components/NotificationDropdown";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";
import RoleLogo from "@/components/common/RoleLogo";

const NAV_ITEMS = [
  { label: "Trang Chủ", path: "/" },
  { label: "Lịch Chiếu", path: "/schedule" },
  { label: "Phim", path: "/movies" },
  { label: "Rạp Phim", path: "/cinemas" },
  { label: "Ưu Đãi", path: "/promotions" },
  { label: "Bắp Nước", path: "/concessions" },
];

export const CinematicHeader: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setShowSearchInput(false);
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow,backdrop-filter,padding] duration-300",
          scrolled
            ? "bg-background/90 backdrop-blur-md border-b border-border shadow-sm py-3"
            : "bg-gradient-to-b from-background/90 via-background/40 to-transparent py-4"
        )}
      >
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-12">
            {/* Logo Left */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 p-1 flex items-center justify-center shadow-md transition-colors group-hover:border-primary/50">
                <RoleLogo
                  role="customer"
                  routePath={location.pathname}
                  className="w-full h-full object-contain"
                  alt="Galaxy Cinema"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-sora text-lg font-bold tracking-tight text-foreground flex items-center gap-1.5">
                  GALAXY <span className="text-primary font-light text-xs tracking-widest px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">CINEMA</span>
                </span>
                <span className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase -mt-1 hidden sm:block">
                  Trải nghiệm điện ảnh đỉnh cao
                </span>
              </div>
            </Link>

            {/* Navigation Center (Desktop) */}
            <nav className="hidden md:flex items-center gap-1 bg-surface-soft/80 p-1 rounded-full border border-border backdrop-blur-sm">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.path === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "px-4 py-1.5 rounded-full customer-nav-item transition-all duration-200",
                      isActive
                        ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface font-medium"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Section: Search / Notifications / User */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search Toggle / Input */}
              <div className="relative">
                {showSearchInput ? (
                  <form onSubmit={handleSearch} className="flex items-center">
                    <Input
                      autoFocus
                      placeholder="Tìm phim, đạo diễn..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onBlur={() => !searchQuery && setShowSearchInput(false)}
                      className="w-48 sm:w-64 h-9 pl-9 pr-8 text-xs bg-surface border-border text-foreground rounded-full focus:ring-1 focus:ring-primary shadow-sm"
                    />
                    <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
                    <button
                      type="button"
                      onClick={() => setShowSearchInput(false)}
                      className="absolute right-3 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSearchInput(true)}
                    className="w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-surface-soft"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Notification Dropdown */}
              <NotificationDropdown />

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* User Dropdown or Sign In */}
              {isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full bg-surface-soft hover:bg-surface border border-border transition-all">
                      <Avatar className="w-7 h-7 ring-1 ring-primary/40">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-primary text-white text-xs font-bold">
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium text-foreground max-w-[100px] truncate hidden sm:inline">
                        {user.name || user.email}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-card border border-border text-foreground shadow-2xl p-1.5 rounded-xl"
                  >
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-gold font-mono">
                        <Sparkles className="w-3 h-3" />
                        <span>{user.loyaltyPoints || 0} điểm</span>
                      </div>
                    </div>

                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex items-center gap-2 text-xs py-2 cursor-pointer hover:bg-surface-soft rounded-lg">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>Hồ sơ thành viên</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/bookings" className="flex items-center gap-2 text-xs py-2 cursor-pointer hover:bg-surface-soft rounded-lg">
                        <Ticket className="w-4 h-4 text-muted-foreground" />
                        <span>Vé đã đặt</span>
                      </Link>
                    </DropdownMenuItem>

                    {/* Role portals */}
                    {user.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="flex items-center gap-2 text-xs py-2 cursor-pointer text-primary hover:bg-primary/10 rounded-lg font-medium">
                          <Shield className="w-4 h-4" />
                          <span>Quản trị hệ thống</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {user.role === "manager" && (
                      <DropdownMenuItem asChild>
                        <Link to="/manager" className="flex items-center gap-2 text-xs py-2 cursor-pointer text-gold hover:bg-gold/10 rounded-lg font-medium">
                          <Settings className="w-4 h-4" />
                          <span>Quản lý rạp</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {user.role === "staff" && (
                      <DropdownMenuItem asChild>
                        <Link to="/staff" className="flex items-center gap-2 text-xs py-2 cursor-pointer text-emerald-500 hover:bg-emerald-500/10 rounded-lg font-medium">
                          <ShoppingBag className="w-4 h-4" />
                          <span>Cổng nhân viên</span>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuItem
                      onClick={logout}
                      className="flex items-center gap-2 text-xs py-2 cursor-pointer text-destructive hover:bg-destructive/10 rounded-lg"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/login">
                  <Button className="h-9 px-4 rounded-full bg-primary hover:bg-primary/90 text-white text-xs font-semibold shadow-md shadow-primary/20 transition-all">
                    Đăng nhập
                  </Button>
                </Link>
              )}

              {/* Mobile menu trigger */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden w-9 h-9 rounded-full text-foreground hover:bg-surface-soft"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-down Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border px-4 py-5 animate-slide-up">
            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.path === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "px-4 py-2.5 rounded-xl customer-nav-item transition-colors flex items-center justify-between",
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/25 font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface-soft font-medium"
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    </>
  );
};

export default CinematicHeader;
