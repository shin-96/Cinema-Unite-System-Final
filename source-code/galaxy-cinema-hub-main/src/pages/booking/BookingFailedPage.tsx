import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Home, PhoneCall, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CinematicHeader from '@/components/cinematic/CinematicHeader';
import CinematicFooter from '@/components/cinematic/CinematicFooter';

const BookingFailedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#05070B] flex flex-col justify-between text-white selection:bg-cinematic-orange selection:text-white relative overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-rose-600/10 rounded-full blur-[130px]" />
      </div>

      <CinematicHeader />

      <main className="relative z-10 flex-1 flex items-center justify-center p-4 py-16">
        <div className="text-center max-w-md w-full cinematic-glass border border-rose-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-rose-500/15 rounded-full blur-3xl" />

          {/* Error Icon */}
          <div className="w-20 h-20 mx-auto bg-rose-500/15 border border-rose-500/30 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(244,63,94,0.25)]">
            <AlertTriangle className="w-10 h-10 text-rose-400 stroke-[2.2]" />
          </div>

          {/* Message */}
          <span className="text-xs uppercase tracking-widest text-rose-400 font-bold px-3 py-1 bg-rose-500/10 rounded-full border border-rose-500/20 inline-block mb-3">
            Giao dịch không thành công
          </span>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-white mb-3">
            Thanh Toán Gián Đoạn
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Giao dịch đã bị hủy hoặc quá thời gian thanh toán theo quy định giữ chỗ. Ghế đã được tự động giải phóng để đảm bảo công bằng cho khán giả khác.
          </p>

          {/* Actions */}
          <div className="space-y-3">
            <Link to="/movies" className="block">
              <Button className="w-full h-12 bg-cinematic-orange hover:bg-cinematic-orange/90 text-white font-bold rounded-xl shadow-lg shadow-cinematic-orange/20">
                <RefreshCw className="w-4 h-4 mr-2" />
                Chọn Suất Chiếu & Đặt Lại
              </Button>
            </Link>
            <Link to="/" className="block">
              <Button
                variant="outline"
                className="w-full h-12 border-white/15 bg-white/5 hover:bg-white/10 text-white rounded-xl"
              >
                <Home className="w-4 h-4 mr-2 text-slate-400" />
                Quay Về Trang Chủ
              </Button>
            </Link>
          </div>

          {/* Hotline */}
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-slate-400">
            <PhoneCall className="w-3.5 h-3.5 text-cinematic-amber" />
            <span>Hỗ trợ kỹ thuật 24/7:</span>
            <a href="tel:19002224" className="text-cinematic-amber font-bold hover:underline">
              1900 2224
            </a>
          </div>
        </div>
      </main>

      <CinematicFooter />
    </div>
  );
};

export default BookingFailedPage;

