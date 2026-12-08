/**
 * Ticket Checker Component - For Staff to Scan Tickets (Cinematic Operations Terminal)
 */

import React, { useEffect, useRef, useState } from "react";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  MapPin,
  Armchair,
  AlertTriangle,
  User,
  Mail,
  Phone,
  Film,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TicketService } from "@/services/ticket.service";
import { CheckTicketResponse, TicketDetail, TicketScanUser } from "@/types/api";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface TicketCheckerProps {
  onSuccess?: (ticket: TicketDetail) => void;
  scannedCode?: string;
  autoCheckSignal?: number;
}

const TicketChecker: React.FC<TicketCheckerProps> = ({
  onSuccess,
  scannedCode,
  autoCheckSignal,
}) => {
  const [ticketCode, setTicketCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const lastAutoCheckedSignalRef = useRef<number>(0);
  const [result, setResult] = useState<
    (Partial<CheckTicketResponse> & { success: boolean; message: string; code?: string }) | null
  >(null);

  const checkTicketByCode = async (code: string) => {
    const normalizedCode = code.trim();

    if (!normalizedCode) {
      setResult({
        success: false,
        message: "Vui lòng nhập mã vé",
      });
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await TicketService.checkTicket({
        code: normalizedCode,
      });

      if (response.success && response.data) {
        setResult({
          code: normalizedCode,
          success: true,
          ticket: response.data.ticket,
          booking: response.data.booking,
          user: response.data.user,
          gate: response.data.gate,
          message: response.data.message || "Vé hợp lệ — Cho phép vào cửa",
        });

        if (onSuccess) {
          onSuccess(response.data.ticket);
        }
      }
    } catch (err) {
      const error = err as ApiError;
      const payload = (error.data?.errors || error.errors || {}) as Record<
        string,
        any
      >;
      const payloadUser = (payload.user || payload) as TicketScanUser;

      setResult({
        code: normalizedCode,
        success: false,
        user: payloadUser,
        gate: payload.gate,
        booking: payload.booking,
        ticket: payload.ticket,
        message: error.message || "Có lỗi xảy ra khi kiểm tra vé",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEntry = async () => {
    if (!result?.code || !result?.gate?.can_approve || approving) {
      return;
    }

    try {
      setApproving(true);
      const response = await TicketService.approveEntry({ code: result.code });

      if (response.success && response.data) {
        setResult({
          ...response.data,
          code: result.code,
          success: true,
          message: response.data.message || "Đã duyệt vào cổng thành công",
        });

        if (response.data.ticket && onSuccess) {
          onSuccess(response.data.ticket);
        }
      }
    } catch (err) {
      const error = err as ApiError;
      setResult((prev) => ({
        ...(prev || { success: false }),
        success: false,
        message: error.message || "Không thể duyệt vào cổng",
      }));
    } finally {
      setApproving(false);
    }
  };

  const handleCheck = async () => {
    await checkTicketByCode(ticketCode);
  };

  useEffect(() => {
    if (!scannedCode) return;
    setTicketCode(scannedCode);
  }, [scannedCode]);

  useEffect(() => {
    if (!scannedCode || !autoCheckSignal) return;
    if (loading) return;
    if (autoCheckSignal <= lastAutoCheckedSignalRef.current) return;

    lastAutoCheckedSignalRef.current = autoCheckSignal;
    void checkTicketByCode(scannedCode);
  }, [autoCheckSignal, scannedCode, loading]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleCheck();
    }
  };

  const getTicketValue = (ticket: TicketDetail, camelKey: string, snakeKey: string) => {
    const source = ticket as unknown as Record<string, unknown>;
    const camelValue = source[camelKey];
    if (camelValue !== undefined && camelValue !== null && String(camelValue).trim() !== "") {
      return String(camelValue);
    }
    const snakeValue = source[snakeKey];
    if (snakeValue !== undefined && snakeValue !== null && String(snakeValue).trim() !== "") {
      return String(snakeValue);
    }
    return "";
  };

  const getShowtimeLabel = (ticket: TicketDetail) => {
    const raw = getTicketValue(ticket, "showtimeStart", "showtime_start");
    if (!raw) return "Đang cập nhật";

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw;

    return parsed.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSeatLabel = (ticket: TicketDetail, booking?: CheckTicketResponse["booking"]) => {
    if (Array.isArray(booking?.seats) && booking.seats.length > 0) {
      return booking.seats.join(", ");
    }

    const row = getTicketValue(ticket, "rowNumber", "row_number");
    const number = getTicketValue(ticket, "seatNumber", "seat_number");
    const seatCode = `${row}${number}`.trim();
    return seatCode || "Đang cập nhật";
  };

  const getRoomLabel = (ticket: TicketDetail) => {
    return getTicketValue(ticket, "roomName", "room_name") || "Đang cập nhật";
  };

  const getSeatTypeLabel = (ticket: TicketDetail) => {
    return getTicketValue(ticket, "seatTypeName", "seat_type_name") || "Đang cập nhật";
  };


  const getMovieTitleLabel = (ticket: TicketDetail) => {
    return getTicketValue(ticket, "movieTitle", "movie_title") || "Không xác định";
  };

  const getCinemaNameLabel = (ticket: TicketDetail) => {
    return getTicketValue(ticket, "cinemaName", "cinema_name") || "Đang cập nhật";
  };

  const isGateBlocked = result?.gate && result.gate.can_approve === false;
  const isTicketValid = result?.success && !isGateBlocked;

  return (
    <div className="space-y-4 text-[#1F2937]">
      {/* Code Input Bar */}
      <div className="border border-[#E3DED7] rounded-[14px] p-4 bg-white shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <QrCode className="w-5 h-5 text-[#F97335]" strokeWidth={2} />
          <span className="font-sans font-bold text-[#1F2937] text-[16px]">Xác thực mã vé</span>
          <span className="text-xs text-[#98A2B3] font-mono ml-auto">TỰ ĐỘNG NHẬN DIỆN</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Nhập mã vé hoặc quét QR code từ camera..."
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value)}
              onKeyPress={handleKeyPress}
              className="h-11 text-[15px] font-mono bg-white border-[#E3DED7] text-[#1F2937] placeholder:text-[#98A2B3] focus:border-[#F97335] focus:ring-2 focus:ring-[#F97335]/20 rounded-[10px] pl-4 pr-10"
              autoFocus
              disabled={loading}
            />
            {ticketCode && (
              <button
                type="button"
                onClick={() => setTicketCode("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#1F2937] text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>
          <Button
            onClick={handleCheck}
            disabled={loading || !ticketCode.trim()}
            className="h-11 px-5 bg-[#F97335] hover:bg-[#EA580C] text-white font-semibold rounded-[10px] shadow-sm whitespace-nowrap transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Kiểm tra...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 mr-2" strokeWidth={2} />
                Kiểm tra vé
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Result Status Banner */}
      {result && (
        <div
          className={cn(
            "rounded-[14px] p-4 border flex items-center justify-between gap-3 shadow-sm",
            isGateBlocked
              ? "bg-[#FFF9EB] border-[#FDE68A] text-[#B45309]"
              : result.success
                ? "bg-[#EAF8F2] border-[#A7F3D0] text-[#2F9D72]"
                : "bg-[#FDEDEF] border-[#FECDD3] text-[#D95464]"
          )}
        >
          <div className="flex items-center gap-3">
            {isGateBlocked ? (
              <AlertTriangle className="h-6 w-6 text-[#B45309] flex-shrink-0" strokeWidth={2} />
            ) : result.success ? (
              <CheckCircle2 className="h-6 w-6 text-[#2F9D72] flex-shrink-0" strokeWidth={2} />
            ) : (
              <XCircle className="h-6 w-6 text-[#D95464] flex-shrink-0" strokeWidth={2} />
            )}
            <div>
              <p className="font-bold text-[15px]">{result.message}</p>
              {result.code && (
                <p className="text-xs font-mono opacity-80 mt-0.5">
                  MÃ VÉ: {result.code}
                </p>
              )}
            </div>
          </div>

          {/* Quick Approve CTA if can approve */}
          {result.gate?.can_approve && !result.gate?.approved && (
            <Button
              onClick={handleApproveEntry}
              disabled={approving || loading}
              className="bg-[#2F9D72] hover:bg-[#258560] text-white font-semibold px-4 py-2 h-10 rounded-[10px] shadow-sm whitespace-nowrap"
            >
              {approving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Đang duyệt...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-1.5" strokeWidth={2} />
                  Duyệt vào cổng
                </>
              )}
            </Button>
          )}

          {result.gate?.approved && (
            <span className="px-3 py-1 bg-[#EAF8F2] border border-[#A7F3D0] text-[#2F9D72] font-semibold rounded-[8px] text-xs tracking-wider">
              ✓ ĐÃ VÀO CỔNG
            </span>
          )}
        </div>
      )}

      {/* Ticket Details Card */}
      {result?.ticket && (
        <div className="border border-[#E3DED7] rounded-[14px] p-5 bg-white shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono text-[#F97335] uppercase tracking-wider font-semibold">
                Thông tin suất chiếu
              </span>
              <h3 className="font-sans font-bold text-2xl text-[#1F2937] mt-0.5">
                {getMovieTitleLabel(result.ticket)}
              </h3>
              <p className="text-xs text-[#667085] flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#F97335]" strokeWidth={2} />
                <span>{getCinemaNameLabel(result.ticket)}</span>
              </p>
            </div>

            <Badge
              className={cn(
                "px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-[8px] border",
                result.gate?.approved
                  ? "bg-[#EDF4FF] text-[#4E7CBF] border-[#BFDBFE]"
                  : result.gate?.can_approve
                    ? "bg-[#EAF8F2] text-[#2F9D72] border-[#A7F3D0]"
                    : "bg-[#FFF9EB] text-[#B45309] border-[#FDE68A]"
              )}
            >
              {result.gate?.approved
                ? "ĐÃ DUYỆT"
                : result.gate?.can_approve
                  ? "CÓ THỂ DUYỆT"
                  : "CHƯA ĐẾN GIỜ"}
            </Badge>
          </div>

          {/* Screening Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="bg-[#F8F7F4] border border-[#E3DED7] rounded-[10px] p-3">
              <span className="text-[11px] text-[#667085] block mb-0.5 font-medium">Phòng chiếu</span>
              <span className="font-bold text-[#1F2937] text-base">{getRoomLabel(result.ticket)}</span>
            </div>

            <div className="bg-[#F8F7F4] border border-[#E3DED7] rounded-[10px] p-3">
              <span className="text-[11px] text-[#667085] block mb-0.5 font-medium">Giờ chiếu</span>
              <span className="font-bold text-[#F97335] text-base font-mono">
                {getShowtimeLabel(result.ticket)}
              </span>
            </div>

            <div className="bg-[#F8F7F4] border border-[#E3DED7] rounded-[10px] p-3">
              <span className="text-[11px] text-[#667085] block mb-0.5 font-medium">Vị trí ghế</span>
              <span className="font-bold text-[#F97335] text-base font-mono">
                {getSeatLabel(result.ticket, result.booking)}
              </span>
            </div>

            <div className="bg-[#F8F7F4] border border-[#E3DED7] rounded-[10px] p-3">
              <span className="text-[11px] text-[#667085] block mb-0.5 font-medium">Loại ghế</span>
              <span className="font-semibold text-[#1F2937] text-sm">
                {getSeatTypeLabel(result.ticket)}
              </span>
            </div>
          </div>

          {/* Booking Summary */}
          {result.booking && (
            <div className="bg-[#F8F7F4] border border-[#E3DED7] rounded-[10px] p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div>
                <span className="text-[#667085]">MÃ ĐẶT VÉ: </span>
                <span className="text-[#1F2937] font-bold">{result.booking.booking_code || "N/A"}</span>
              </div>
              <div>
                <span className="text-[#667085]">SỐ LƯỢNG VÉ: </span>
                <span className="text-[#2F9D72] font-bold">{result.booking.ticket_count} vé</span>
              </div>
              {Array.isArray(result.booking.seats) && result.booking.seats.length > 0 && (
                <div>
                  <span className="text-[#667085]">TOÀN BỘ GHẾ: </span>
                  <span className="text-[#F97335] font-bold">{result.booking.seats.join(", ")}</span>
                </div>
              )}
            </div>
          )}

          {/* Approve Button */}
          {result.gate?.can_approve && !result.gate?.approved && (
            <Button
              onClick={handleApproveEntry}
              disabled={approving || loading}
              className="w-full h-12 bg-[#2F9D72] hover:bg-[#258560] text-white font-sans font-semibold text-[16px] rounded-[10px] shadow-sm transition-colors"
            >
              {approving ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ĐANG DUYỆT VÀO CỔNG...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" strokeWidth={2} />
                  XÁC NHẬN DUYỆT VÀO CỔNG
                </>
              )}
            </Button>
          )}
        </div>
      )}

      {/* Customer Info Card */}
      {result?.user &&
        (result.user.user_full_name ||
          result.user.user_email ||
          result.user.user_phone) && (
          <div className="border border-[#E3DED7] rounded-[14px] p-4 bg-white shadow-sm">
            <span className="text-[11px] font-mono text-[#667085] uppercase tracking-wider block mb-2 font-bold">
              Thông tin khách hàng
            </span>
            <div className="flex items-center gap-3.5">
              {result.user.user_avatar ? (
                <img
                  src={result.user.user_avatar}
                  alt="Customer Avatar"
                  className="w-12 h-12 rounded-[10px] object-cover border border-[#E3DED7]"
                />
              ) : (
                <div className="w-12 h-12 rounded-[10px] bg-[#F8F7F4] border border-[#E3DED7] flex items-center justify-center text-[#667085]">
                  <User className="w-6 h-6" strokeWidth={2} />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[#1F2937] text-base truncate">
                  {result.user.user_full_name || "Khách Hàng"}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#667085] mt-0.5">
                  {result.user.user_phone && (
                    <span className="flex items-center gap-1 font-mono text-[#1F2937]">
                      <Phone className="w-3 h-3 text-[#F97335]" strokeWidth={2} />
                      {result.user.user_phone}
                    </span>
                  )}
                  {result.user.user_email && (
                    <span className="flex items-center gap-1 truncate text-[#667085]">
                      <Mail className="w-3 h-3 text-[#98A2B3]" strokeWidth={2} />
                      {result.user.user_email}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Policy Instruction Footer */}
      <div className="p-3.5 rounded-[10px] bg-[#F8F7F4] border border-[#E3DED7] text-xs text-[#667085] space-y-1">
        <p className="font-semibold text-[#1F2937] flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#F97335]" strokeWidth={2} />
          Quy chuẩn duyệt vé:
        </p>
        <p>• Khách được vào cổng trước tối đa 30 phút và không quá 15 phút sau khi phim bắt đầu.</p>
        <p>• Mỗi vé chỉ được duyệt 01 lần duy nhất tại cổng kiểm soát.</p>
      </div>
    </div>
  );
};

export default TicketChecker;
