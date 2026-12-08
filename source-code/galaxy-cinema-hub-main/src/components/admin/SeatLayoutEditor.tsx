import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Armchair, Save, Plus, Minus, Info, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";

interface Seat {
  row_code: string;
  number: number;
  seat_type_id: number;
}

interface SeatLayoutEditorProps {
  hallId: number;
  initialSeats?: Seat[];
  onSave?: () => void;
}

const SEAT_TYPES = [
  {
    id: 1,
    name: "Thường (Standard)",
    color: "bg-blue-500/20 border-blue-500/50 text-blue-300 hover:bg-blue-500/30 hover:border-blue-400",
    activeColor: "bg-blue-500/30 border-blue-400 text-blue-200 ring-2 ring-blue-500/40",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    dotColor: "bg-blue-400",
    icon_color: "text-blue-300",
  },
  {
    id: 2,
    name: "VIP Premium",
    color: "bg-purple-500/20 border-purple-500/50 text-purple-300 hover:bg-purple-500/30 hover:border-purple-400",
    activeColor: "bg-purple-500/30 border-purple-400 text-purple-200 ring-2 ring-purple-500/40",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    dotColor: "bg-purple-400",
    icon_color: "text-purple-300",
  },
  {
    id: 3,
    name: "Sweetbox / Đôi",
    color: "bg-rose-500/20 border-rose-500/50 text-rose-300 hover:bg-rose-500/30 hover:border-rose-400",
    activeColor: "bg-rose-500/30 border-rose-400 text-rose-200 ring-2 ring-rose-500/40",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    dotColor: "bg-rose-400",
    icon_color: "text-rose-300",
  },
  {
    id: 0,
    name: "Lối đi / Trống",
    color: "bg-white/[0.02] border-dashed border-white/10 text-white/20 hover:border-white/20 hover:bg-white/[0.04]",
    activeColor: "bg-white/[0.06] border-white/30 text-white/50 ring-2 ring-white/20",
    badgeColor: "bg-white/5 text-white/40 border-white/10",
    dotColor: "bg-white/20",
    icon_color: "text-white/20",
  },
];

const SeatLayoutEditor: React.FC<SeatLayoutEditorProps> = ({
  hallId,
  initialSeats = [],
  onSave,
}) => {
  const { toast } = useToast();
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(10);
  const [grid, setGrid] = useState<number[][]>([]);
  const [selectedType, setSelectedType] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize or update grid from initialSeats
  useEffect(() => {
    if (initialSeats.length > 0) {
      let maxRowIdx = 0;
      let maxCol = 10;

      initialSeats.forEach((s) => {
        const rowIdx = s.row_code.charCodeAt(0) - 65;
        if (rowIdx > maxRowIdx) maxRowIdx = rowIdx;
        if (s.number > maxCol) maxCol = s.number;
      });

      const newRows = maxRowIdx + 1;
      const newCols = maxCol;
      setRows(newRows);
      setCols(newCols);

      const newGrid = Array(newRows)
        .fill(0)
        .map(() => Array(newCols).fill(0));
      initialSeats.forEach((s) => {
        const r = s.row_code.charCodeAt(0) - 65;
        const c = s.number - 1;
        if (r >= 0 && r < newRows && c >= 0 && c < newCols) {
          newGrid[r][c] = s.seat_type_id;
        }
      });
      setGrid(newGrid);
    } else {
      setGrid(Array(rows).fill(0).map(() => Array(cols).fill(1)));
    }
  }, [initialSeats]);

  const handleResize = () => {
    const newGrid = Array(rows)
      .fill(0)
      .map((_, r) =>
        Array(cols)
          .fill(0)
          .map((_, c) => (grid[r]?.[c] !== undefined ? grid[r][c] : 1)),
      );
    setGrid(newGrid);
    toast({
      title: "Đã cập nhật kích thước",
      description: `Lưới phòng chiếu: ${rows} hàng x ${cols} cột`,
    });
  };

  const toggleSeat = (r: number, c: number) => {
    const newGrid = [...grid];
    newGrid[r] = [...newGrid[r]];
    if (newGrid[r][c] === selectedType) {
      newGrid[r][c] = 0;
    } else {
      newGrid[r][c] = selectedType;
    }
    setGrid(newGrid);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const seats: Seat[] = [];
      grid.forEach((row, rIdx) => {
        row.forEach((typeId, cIdx) => {
          if (typeId !== 0) {
            seats.push({
              row_code: String.fromCharCode(65 + rIdx),
              number: cIdx + 1,
              seat_type_id: typeId,
            });
          }
        });
      });

      await apiCall(API_ENDPOINTS.HALL_LAYOUT(hallId), {
        method: "POST",
        body: JSON.stringify({ seats }),
      });

      toast({
        title: "Cập nhật thành công",
        description: `Đã lưu ${seats.length} ghế vào phòng chiếu`,
      });
      if (onSave) onSave();
    } catch {
      toast({
        title: "Lỗi lưu sơ đồ",
        description: "Không thể lưu sơ đồ ghế",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeSeatCount = grid.flat().filter((id) => id !== 0).length;

  return (
    <div className="space-y-6 text-white">
      {/* Grid Dimension Controls & Seat Type Selector */}
      <div className="bg-[#080E1A]/90 border border-white/10 p-5 rounded-2xl backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF6A1A]/10 border border-[#FF6A1A]/30 flex items-center justify-center text-[#FF6A1A]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">Cấu hình ma trận phòng</h3>
              <p className="text-xs text-white/50">Điều chỉnh số hàng và cột ghế</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl">
              <Label className="text-xs text-white/60 font-medium">Hàng (A-Z):</Label>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setRows(Math.max(1, rows - 1))}
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <span className="w-7 text-center font-mono text-sm font-bold text-[#FF6A1A]">{rows}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setRows(rows + 1)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl">
              <Label className="text-xs text-white/60 font-medium">Cột ghế:</Label>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setCols(Math.max(1, cols - 1))}
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <span className="w-7 text-center font-mono text-sm font-bold text-[#FF6A1A]">{cols}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setCols(cols + 1)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <Button
              onClick={handleResize}
              variant="outline"
              className="border-white/20 bg-white/5 hover:bg-white/10 text-white text-xs h-9"
            >
              Áp dụng kích thước
            </Button>
          </div>
        </div>

        {/* Seat Palette Selector */}
        <div className="pt-3 border-t border-white/5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-white/50 mr-2">Bút vẽ loại ghế:</span>
          {SEAT_TYPES.map((type) => {
            const isCurrent = selectedType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedType(type.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                  isCurrent
                    ? "bg-[#FF6A1A]/15 border-[#FF6A1A] text-white shadow-[0_0_12px_rgba(255,106,26,0.3)]"
                    : "bg-black/30 border-white/10 text-white/70 hover:border-white/25 hover:text-white"
                )}
              >
                <div className={cn("w-3 h-3 rounded-sm border", type.dotColor)} />
                <span>{type.name}</span>
                {isCurrent && <Check className="w-3 h-3 text-[#FF6A1A] ml-1" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen & Seat Grid Visualizer */}
      <Card className="bg-[#060A12] border border-white/10 overflow-hidden shadow-2xl rounded-2xl relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-[#FF6A1A]/5 rounded-full blur-3xl pointer-events-none" />

        <CardContent className="p-8 overflow-auto">
          <div className="flex flex-col items-center gap-8 min-w-max">
            {/* Curved Projector Screen */}
            <div className="w-full max-w-2xl flex flex-col items-center">
              <div className="relative w-full">
                <div className="h-2 w-full bg-gradient-to-r from-transparent via-[#FF6A1A] to-transparent rounded-t-full shadow-[0_-2px_15px_rgba(255,106,26,0.8)]" />
                <div className="h-8 w-full bg-gradient-to-b from-[#FF6A1A]/15 to-transparent clip-path-trapezoid pointer-events-none" />
              </div>
              <p className="text-[11px] uppercase tracking-[0.3em] font-semibold text-white/40 mt-2">
                MÀN HÌNH CHIẾU
              </p>
            </div>

            {/* Seat Matrix */}
            <div className="space-y-2 py-2">
              {grid.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center gap-3">
                  <span className="w-6 text-xs font-mono font-bold text-white/40 text-right">
                    {String.fromCharCode(65 + rIdx)}
                  </span>

                  <div className="flex gap-2">
                    {row.map((typeId, cIdx) => {
                      const type = SEAT_TYPES.find((t) => t.id === typeId) || SEAT_TYPES[0];
                      const isWalkway = typeId === 0;

                      return (
                        <div
                          key={cIdx}
                          onClick={() => toggleSeat(rIdx, cIdx)}
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200 border",
                            isWalkway
                              ? "border-dashed border-white/10 bg-white/[0.01] hover:bg-white/[0.04]"
                              : cn(type.color, "shadow-sm hover:scale-105 active:scale-95")
                          )}
                          title={`Ghế ${String.fromCharCode(65 + rIdx)}${cIdx + 1} - ${type.name}`}
                        >
                          {!isWalkway ? (
                            <Armchair className={cn("w-3.5 h-3.5", type.icon_color)} />
                          ) : (
                            <span className="text-[9px] font-mono text-white/20">{cIdx + 1}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <span className="w-6 text-xs font-mono font-bold text-white/40">
                    {String.fromCharCode(65 + rIdx)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer HUD & Save Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#080E1A]/90 border border-white/10 p-4 rounded-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <Info className="w-4 h-4 text-[#FF6A1A] shrink-0" />
          <span>Click vào ô ghế để tô loại ghế đang chọn. Click lại vào ghế cùng loại để xóa về lối đi trống.</span>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <div className="text-right">
            <span className="text-xs text-white/40 block">Ghế hoạt động</span>
            <span className="text-sm font-bold text-white font-mono">{activeSeatCount} / {rows * cols}</span>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2 bg-gradient-to-r from-[#FF6A1A] to-[#FF8C42] hover:from-[#e5590f] hover:to-[#FF6A1A] text-white font-semibold shadow-lg shadow-[#FF6A1A]/20"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Đang lưu sơ đồ..." : "Lưu sơ đồ ghế"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SeatLayoutEditor;
