import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, Award } from "lucide-react";
import RoleLogo from "@/components/common/RoleLogo";

export const CinematicFooter: React.FC = () => {
  return (
    <footer className="bg-card border-t border-border text-muted-foreground pt-16 pb-12 transition-colors">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 p-1 flex items-center justify-center shadow-md">
                <RoleLogo role="customer" className="w-full h-full object-contain" alt="Galaxy Cinema" />
              </div>
              <div>
                <span className="font-sora text-lg font-bold text-foreground tracking-tight">
                  GALAXY <span className="text-primary font-light text-xs tracking-widest px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20">CINEMA</span>
                </span>
                <p className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase">Cinematic OS Ecosystem</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground max-w-sm">
              Trải nghiệm điện ảnh đỉnh cao chuẩn quốc tế với hệ thống cụm rạp hiện đại, âm thanh vòm sống động và nền tảng đặt vé trực tuyến thông minh.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Bảo mật chuẩn PCI DSS
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-gold" />
                Thành viên Galaxy VIP
              </span>
            </div>
          </div>

          {/* Column: Khám phá */}
          <div className="space-y-3">
            <h4 className="font-sora text-xs font-semibold text-foreground uppercase tracking-wider">
              Khám Phá
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/movies" className="hover:text-primary transition-colors">
                  Phim đang chiếu
                </Link>
              </li>
              <li>
                <Link to="/movies" className="hover:text-primary transition-colors">
                  Phim sắp chiếu
                </Link>
              </li>
              <li>
                <Link to="/schedule" className="hover:text-primary transition-colors">
                  Lịch chiếu toàn quốc
                </Link>
              </li>
              <li>
                <Link to="/cinemas" className="hover:text-primary transition-colors">
                  Hệ thống cụm rạp
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Dịch Vụ */}
          <div className="space-y-3">
            <h4 className="font-sora text-xs font-semibold text-foreground uppercase tracking-wider">
              Dịch Vụ
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/concessions" className="hover:text-primary transition-colors">
                  Bắp & Nước cao cấp
                </Link>
              </li>
              <li>
                <Link to="/promotions" className="hover:text-primary transition-colors">
                  Khuyến mãi & Vouchers
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary transition-colors">
                  Tích lũy điểm thưởng
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-primary transition-colors">
                  Tra cứu vé điện tử
                </Link>
              </li>
            </ul>
          </div>

          {/* Column: Hỗ trợ & Liên hệ */}
          <div className="space-y-3">
            <h4 className="font-sora text-xs font-semibold text-foreground uppercase tracking-wider">
              Tổng Đài CSKH
            </h4>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2 text-foreground font-mono">
                <Phone className="w-3.5 h-3.5 text-primary" />
                <span>1900 2224</span> (8:00 - 22:00)
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                <span>support@galaxycinema.vn</span>
              </p>
              <p className="flex items-start gap-2 pt-1 text-[11px] leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                <span>Trụ sở chính: TP. Hồ Chí Minh, Việt Nam</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-muted-foreground/80 gap-4">
          <p>© {new Date().getFullYear()} Galaxy Cinema. All rights reserved. Cinematic OS Engine.</p>
          <div className="flex items-center gap-6">
            <span>Chính sách bảo mật</span>
            <span>Điều khoản sử dụng</span>
            <span>Quy định rạp chiếu</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default CinematicFooter;
