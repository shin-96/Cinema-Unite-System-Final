/**
 * Staff Ticket Scanning Page (Cinematic Operations)
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, HelpCircle, AlertTriangle } from 'lucide-react';
import CinematicHeader from '@/components/cinematic/CinematicHeader';
import CinematicFooter from '@/components/cinematic/CinematicFooter';
import { Button } from '@/components/ui/button';
import TicketChecker from '@/components/staff/TicketChecker';
import { TicketDetail } from '@/types/api';

const StaffTicketScanPage: React.FC = () => {
    const navigate = useNavigate();

    const handleTicketScanned = (ticket: TicketDetail) => {
        console.log('Ticket successfully scanned:', ticket);
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-[#05070B] text-slate-100 selection:bg-cinematic-orange selection:text-white">
            <CinematicHeader />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(-1)}
                            className="text-slate-300 hover:text-white hover:bg-white/10 rounded-xl"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-display font-black text-white">Quét Vé Tại Cổng</h1>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                                    FAST-GATE
                                </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Kiểm tra và đối soát mã vé điện tử của khách hàng trước khi vào rạp
                            </p>
                        </div>
                    </div>
                </div>

                {/* Ticket Checker Component */}
                <TicketChecker onSuccess={handleTicketScanned} />

                {/* Additional Info */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="cinematic-glass border border-white/10 rounded-2xl p-5 bg-[#080E1A]/80 shadow-lg space-y-2.5 text-xs text-slate-300">
                        <h3 className="font-bold text-white flex items-center gap-1.5 text-sm">
                            <HelpCircle className="w-4 h-4 text-cinematic-orange" />
                            Quy trình soát vé
                        </h3>
                        <ul className="space-y-1.5 text-slate-400">
                            <li>1. Yêu cầu khách hàng hiển thị mã QR từ điện thoại hoặc vé in.</li>
                            <li>2. Nhập mã hoặc hướng camera vào mã QR để đối soát.</li>
                            <li>3. Khi vé hợp lệ và trong khung giờ, bấm "Duyệt vào cổng".</li>
                            <li>4. Vé đã duyệt sẽ tự động cập nhật trạng thái vào cổng trên hệ thống.</li>
                        </ul>
                    </div>

                    <div className="cinematic-glass border border-amber-500/30 rounded-2xl p-5 bg-amber-500/5 shadow-lg space-y-2.5 text-xs text-amber-200">
                        <h3 className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                            Quy định cần lưu ý
                        </h3>
                        <ul className="space-y-1.5 text-amber-300/80">
                            <li>• Khung giờ hợp lệ: 30 phút trước giờ chiếu đến 15 phút sau khi phim bắt đầu.</li>
                            <li>• Mỗi vé chỉ được duyệt 01 lần duy nhất tại cổng kiểm soát.</li>
                            <li>• Kiểm tra giấy tờ tùy thân với phim có nhãn độ tuổi (T13, T16, T18).</li>
                        </ul>
                    </div>
                </div>
            </main>

            <CinematicFooter />
        </div>
    );
};

export default StaffTicketScanPage;

