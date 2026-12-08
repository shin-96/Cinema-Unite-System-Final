import React from "react";
import { cn } from "@/lib/utils";
import { Armchair, Sparkles } from "lucide-react";

interface SeatHeatmapProps {
  className?: string;
  items: HeatmapSeat[];
  stats?: {
    max_booking_count?: number;
    zero_booking_seats?: number;
    average_booking_count?: number;
  };
}

interface HeatmapSeat {
  row: string;
  number: number;
  booking_count: number;
}

const SeatHeatmap: React.FC<SeatHeatmapProps> = ({
  className,
  items,
  stats,
}) => {
  const heatmapData = React.useMemo(() => {
    const merged = new Map<string, HeatmapSeat>();

    (items || []).forEach((seat) => {
      const key = `${seat.row}-${seat.number}`;
      const existing = merged.get(key);

      if (!existing) {
        merged.set(key, { ...seat });
        return;
      }

      existing.booking_count += seat.booking_count;
    });

    return Array.from(merged.values()).sort((a, b) => {
      if (a.row === b.row) return a.number - b.number;
      return a.row.localeCompare(b.row);
    });
  }, [items]);

  if (heatmapData.length === 0) {
    return (
      <div className={cn("text-xs text-slate-500 font-mono py-8 text-center", className)}>
        Chưa có dữ liệu giao dịch ghế trong khoảng thời gian phân tích.
      </div>
    );
  }

  // Calculate max booking count for color scaling
  const maxBookings = Math.max(...heatmapData.map((s) => s.booking_count), 1);

  const getHeatColor = (count: number) => {
    if (count === 0) return "bg-white/[0.03] border-white/10 text-slate-600";

    const intensity = count / maxBookings;

    if (intensity < 0.2) return "bg-cyan-500/15 border-cyan-500/30 text-cyan-400";
    if (intensity < 0.4) return "bg-emerald-500/20 border-emerald-500/40 text-emerald-400";
    if (intensity < 0.6) return "bg-amber-500/25 border-amber-500/45 text-amber-300";
    if (intensity < 0.8) return "bg-orange-500/30 border-orange-500/50 text-orange-200 shadow-sm shadow-orange-500/20";
    return "bg-rose-500/40 border-rose-500/60 text-white shadow-md shadow-rose-500/30";
  };

  const getHeatLabel = (count: number) => {
    if (count === 0) return "Chưa đặt";
    const intensity = count / maxBookings;
    if (intensity < 0.2) return "Ít";
    if (intensity < 0.4) return "Khá ít";
    if (intensity < 0.6) return "Trung bình";
    if (intensity < 0.8) return "Phổ biến";
    return "Rất phổ biến (Hot)";
  };

  // Group seats by row
  const seatsByRow: Record<string, HeatmapSeat[]> = {};
  heatmapData.forEach((seat) => {
    if (!seatsByRow[seat.row]) {
      seatsByRow[seat.row] = [];
    }
    seatsByRow[seat.row].push(seat);
  });

  const maxBookingCount = stats?.max_booking_count ?? maxBookings;
  const zeroBookingSeats =
    stats?.zero_booking_seats ??
    heatmapData.filter((s) => s.booking_count === 0).length;
  const averageBookingCount =
    stats?.average_booking_count ??
    heatmapData.reduce((sum, s) => sum + s.booking_count, 0) /
      heatmapData.length;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Heatmap Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400 pb-3 border-b border-white/10">
        <span className="text-white font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-orange-400" />
          Mức độ tập trung lượt đặt:
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {[
            { label: "0 lượt", color: "bg-white/[0.03] border-white/10" },
            { label: "Ít", color: "bg-cyan-500/20 border-cyan-500/40" },
            { label: "Khá ít", color: "bg-emerald-500/20 border-emerald-500/40" },
            { label: "Trung bình", color: "bg-amber-500/25 border-amber-500/45" },
            { label: "Cao", color: "bg-orange-500/30 border-orange-500/50" },
            { label: "Rất cao", color: "bg-rose-500/40 border-rose-500/60" },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={cn("w-3 h-3 rounded-md border", color)} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Screen Curved Beam */}
      <div className="flex flex-col items-center gap-2 pt-2">
        <div className="w-full max-w-2xl h-3 rounded-t-full bg-gradient-to-r from-orange-500/20 via-amber-400 to-orange-500/20 shadow-[0_-8px_24px_rgba(255,106,26,0.25)] border-t border-amber-400/50" />
        <p className="text-[11px] font-mono tracking-widest uppercase text-slate-500">
          MÀN HÌNH CHIẾU CHÍNH (SCREEN)
        </p>
      </div>

      {/* Seat Map Visualizer */}
      <div className="space-y-2.5 overflow-x-auto py-2">
        {Object.entries(seatsByRow).map(([row, seats]) => (
          <div key={row} className="flex items-center justify-center gap-2.5 min-w-[500px]">
            <span className="w-6 text-xs font-mono font-bold text-slate-400 text-right shrink-0">
              {row}
            </span>
            <div className="flex gap-2 flex-wrap justify-center">
              {seats.map((seat) => (
                <div
                  key={`${row}-${seat.number}`}
                  className={cn(
                    "relative w-8 h-8 rounded-lg border flex items-center justify-center text-[10px] font-mono font-bold cursor-pointer transition-all hover:scale-110 group select-none shadow-sm",
                    getHeatColor(seat.booking_count)
                  )}
                  title={`Ghế ${seat.row}${seat.number}: ${seat.booking_count} lượt đặt (${getHeatLabel(seat.booking_count)})`}
                >
                  <Armchair className="w-4 h-4 opacity-70" />

                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:block bg-[#080E1A] border border-white/20 text-white text-xs px-2.5 py-1.5 rounded-xl whitespace-nowrap z-20 shadow-2xl font-mono">
                    Ghế {seat.row}{seat.number}: <strong className="text-orange-400">{seat.booking_count}</strong> lượt
                  </div>
                </div>
              ))}
            </div>
            <span className="w-6 text-xs font-mono font-bold text-slate-400 text-left shrink-0">
              {row}
            </span>
          </div>
        ))}
      </div>

      {/* Analytics KPI Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/10 text-center">
        <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
          <p className="text-2xl font-bold font-mono text-orange-400">{maxBookingCount}</p>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono">Kỷ lục ghế đặt nhiều nhất</p>
        </div>
        <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
          <p className="text-2xl font-bold font-mono text-slate-300">{zeroBookingSeats}</p>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono">Ghế chưa có khách chọn</p>
        </div>
        <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
          <p className="text-2xl font-bold font-mono text-amber-400">
            {averageBookingCount.toFixed(1)}
          </p>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono">Lượt đặt bình quân / ghế</p>
        </div>
      </div>
    </div>
  );
};

export default SeatHeatmap;
