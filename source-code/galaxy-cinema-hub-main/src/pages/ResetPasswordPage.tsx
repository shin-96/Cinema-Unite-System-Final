import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Film, ArrowLeft, Lock, Eye, EyeOff, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS } from "@/lib/api";
import RoleLogo from "@/components/common/RoleLogo";

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Get email from URL query params
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      toast({
        title: "Lỗi",
        description: "Mật khẩu xác nhận không khớp",
        variant: "destructive",
      });
      return;
    }

    // Validate password length
    if (newPassword.length < 6) {
      toast({
        title: "Lỗi",
        description: "Mật khẩu phải có ít nhất 6 ký tự",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.RESET_PASSWORD, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          code,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Thành công!",
          description: data.message || "Đặt lại mật khẩu thành công",
        });

        // Redirect to login page after 1.5 seconds
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        toast({
          title: "Lỗi",
          description: data.message || "Không thể đặt lại mật khẩu",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể kết nối đến server",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cinematic-bg text-cinematic-text selection:bg-cinematic-orange selection:text-white">
      {/* Left Panel - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-cinematic-surface border-r border-white/5 flex-col justify-between p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#ff6a1a18,transparent_50%),radial-gradient(circle_at_bottom_right,#ffb45b10,transparent_50%)]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cinematic-bg via-cinematic-surface/60 to-transparent" />

        {/* Brand Top */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 p-1.5 flex items-center justify-center shadow-lg shadow-black/20 group-hover:scale-105 transition-transform">
              <RoleLogo role="customer" className="w-full h-full object-contain" alt="Galaxy Cinema" />
            </div>
            <div>
              <span className="font-space font-black text-xl tracking-wider text-white block">
                GALAXY CINEMA
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-cinematic-orange">
                Đặt lại mật khẩu
              </span>
            </div>
          </Link>
        </div>

        {/* Center Editorial Quote */}
        <div className="relative z-10 max-w-lg space-y-4 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-cinematic-orange" />
            <span>MẬT KHẨU MỚI CHO TÀI KHOẢN CỦA BẠN</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-black font-space tracking-tight text-white leading-tight">
            Thiết lập mật khẩu an toàn và tiếp tục xem phim.
          </h2>
          <p className="text-cinematic-muted text-base leading-relaxed">
            Mật khẩu mới của bạn sẽ có hiệu lực ngay lập tức. Sau khi đổi, bạn có thể đăng nhập trên mọi thiết bị.
          </p>
        </div>

        {/* Bottom Feature Pill */}
        <div className="relative z-10 flex items-center gap-6 pt-6 border-t border-white/10 text-xs text-cinematic-muted">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cinematic-orange" />
            <span>Mã hóa bảo vệ mật khẩu chuẩn ngân hàng</span>
          </div>
        </div>
      </div>

      {/* Right Panel - Reset Password Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ff6a1a08,transparent_70%)] pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 p-1 flex items-center justify-center shadow-lg">
                <RoleLogo role="customer" className="w-full h-full object-contain" alt="Galaxy Cinema" />
              </div>
              <span className="text-2xl font-black font-space text-white tracking-wider">
                GALAXY CINEMA
              </span>
            </Link>
          </div>

          <div className="bg-cinematic-surface/90 border border-white/10 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-cinematic-orange/10 border border-cinematic-orange/20 rounded-2xl flex items-center justify-center mx-auto text-cinematic-orange shadow-lg shadow-cinematic-orange/10">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black font-space text-white">
                Đặt Lại Mật Khẩu
              </h2>
              <p className="text-sm text-cinematic-muted">
                Nhập mã xác nhận đã được gửi đến email và mật khẩu mới
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs uppercase font-mono tracking-wider text-cinematic-muted">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="h-12 bg-white/5 border-white/15 text-white placeholder:text-cinematic-muted/60 focus:border-cinematic-orange focus:ring-cinematic-orange/20 rounded-xl"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code" className="text-xs uppercase font-mono tracking-wider text-cinematic-muted">
                  Mã xác nhận (6 số)
                </Label>
                <Input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="123456"
                  className="h-12 text-center text-2xl tracking-widest font-mono font-bold bg-white/5 border-white/15 text-cinematic-orange placeholder:text-cinematic-muted/40 focus:border-cinematic-orange focus:ring-cinematic-orange/20 rounded-xl"
                  maxLength={6}
                  required
                />
                <p className="text-[11px] text-cinematic-muted">
                  Mã có hiệu lực trong 15 phút
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-xs uppercase font-mono tracking-wider text-cinematic-muted">
                  Mật khẩu mới
                </Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 bg-white/5 border-white/15 text-white placeholder:text-cinematic-muted/60 focus:border-cinematic-orange focus:ring-cinematic-orange/20 rounded-xl pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cinematic-muted hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-xs uppercase font-mono tracking-wider text-cinematic-muted">
                  Xác nhận mật khẩu mới
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 bg-white/5 border-white/15 text-white placeholder:text-cinematic-muted/60 focus:border-cinematic-orange focus:ring-cinematic-orange/20 rounded-xl pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cinematic-muted hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-bold rounded-xl shadow-lg shadow-cinematic-orange/25 transition-all text-sm uppercase tracking-wider"
              >
                {isLoading ? "Đang xử lý..." : "Đặt Lại Mật Khẩu"}
              </Button>
            </form>

            <div className="pt-4 border-t border-white/10 text-center space-y-3">
              <Link
                to="/forgot-password"
                className="inline-flex items-center gap-2 text-xs text-cinematic-muted hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Gửi lại mã xác nhận
              </Link>

              <div>
                <Link
                  to="/"
                  className="inline-block text-xs text-cinematic-muted hover:text-white transition-colors"
                >
                  ← Quay về trang chủ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
