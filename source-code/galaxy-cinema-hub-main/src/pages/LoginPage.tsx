import React, { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import RoleLogo from "@/components/common/RoleLogo";
import { getRoleBrand } from "@/constants/roleLogos";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetRole = searchParams.get("role") || (searchParams.get("redirect")?.includes("admin") ? "admin" : searchParams.get("redirect")?.includes("manager") ? "manager" : searchParams.get("redirect")?.includes("staff") ? "staff" : "customer");
  const brand = getRoleBrand(targetRole);

  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Load saved email from localStorage on mount
  React.useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Save or remove email based on remember me checkbox
    if (rememberMe) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    const result = await login(email, password);

    if (result.success && result.user) {
      toast({
        title: "Đăng nhập thành công!",
        description: "Chào mừng bạn đến với Galaxy Cinema",
      });

      // Redirect based on role
      if (result.user.role === "admin") {
        navigate("/admin");
      } else if (result.user.role === "manager") {
        navigate("/manager");
      } else if (result.user.role === "staff") {
        navigate("/staff");
      } else {
        navigate("/");
      }
    } else {
      toast({
        title: "Đăng nhập thất bại",
        description: "Email hoặc mật khẩu không chính xác",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-cinematic-bg text-cinematic-text selection:bg-cinematic-orange selection:text-white">
      {/* Left Panel - Cinematic Backdrop */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-cinematic-surface border-r border-white/5 flex-col justify-between p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#ff6a1a18,transparent_50%),radial-gradient(circle_at_bottom_right,#ffb45b10,transparent_50%)]" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cinematic-bg via-cinematic-surface/60 to-transparent" />

        {/* Brand Top */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 p-1.5 flex items-center justify-center shadow-lg shadow-black/20 group-hover:scale-105 transition-transform">
              <RoleLogo role={brand.role} className="w-full h-full object-contain" alt="Galaxy Cinema" />
            </div>
            <div>
              <span className="font-space font-black text-xl tracking-wider text-white block">
                GALAXY CINEMA
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-cinematic-orange">
                {brand.subtitle}
              </span>
            </div>
          </Link>
        </div>

        {/* Center Editorial Quote */}
        <div className="relative z-10 max-w-lg space-y-4 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-cinematic-orange" />
            <span>TRẢI NGHIỆM ĐIỆN ẢNH ĐỈNH CAO</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-black font-space tracking-tight text-white leading-tight">
            Mỗi thước phim là một tuyệt tác nghệ thuật.
          </h2>
          <p className="text-cinematic-muted text-base leading-relaxed">
            Hệ thống rạp chiếu phim hiện đại chuẩn quốc tế với màn hình Laser 4K sắc nét và hệ thống âm thanh vòm Dolby Atmos sống động.
          </p>
        </div>

        {/* Bottom Feature Pill */}
        <div className="relative z-10 flex items-center gap-6 pt-6 border-t border-white/10 text-xs text-cinematic-muted">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cinematic-orange" />
            <span>Bảo mật tài khoản 2 lớp</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Hệ thống vé điện tử thời gian thực</span>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ff6a1a08,transparent_70%)] pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 p-1 flex items-center justify-center shadow-lg">
                <RoleLogo role={brand.role} className="w-full h-full object-contain" alt="Galaxy Cinema" />
              </div>
              <div>
                <span className="text-2xl font-black font-space text-white tracking-wider block">
                  GALAXY CINEMA
                </span>
                <span className="text-[10px] uppercase font-mono tracking-widest text-cinematic-orange block">
                  {brand.subtitle}
                </span>
              </div>
            </Link>
          </div>

          <div className="bg-cinematic-surface/90 border border-white/10 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl space-y-6">
            <div className="text-left space-y-1">
              <h2 className="text-2xl font-black font-space text-white">
                Đăng Nhập
              </h2>
              <p className="text-sm text-cinematic-muted">
                Chào mừng bạn trở lại! Nhập thông tin để tiếp tục.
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
                <Label htmlFor="password" className="text-xs uppercase font-mono tracking-wider text-cinematic-muted">
                  Mật khẩu
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-cinematic-muted hover:text-white transition-colors">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-white/20 bg-white/5 text-cinematic-orange focus:ring-cinematic-orange/20"
                  />
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-cinematic-orange hover:text-amber-400 font-medium transition-colors"
                >
                  Quên mật khẩu?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-bold rounded-xl shadow-lg shadow-cinematic-orange/25 transition-all text-sm uppercase tracking-wider"
              >
                {isLoading ? "Đang xử lý..." : "Đăng Nhập"}
              </Button>
            </form>

            <div className="pt-4 border-t border-white/10 text-center space-y-3">
              <p className="text-xs text-cinematic-muted">
                Chưa có tài khoản?{" "}
                <Link
                  to="/register"
                  className="text-cinematic-orange hover:text-amber-400 font-semibold transition-colors"
                >
                  Đăng ký ngay
                </Link>
              </p>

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
  );
};

export default LoginPage;
