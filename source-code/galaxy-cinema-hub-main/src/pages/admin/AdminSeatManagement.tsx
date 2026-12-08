import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Save,
  X,
  Trash2,
  Pencil,
  Armchair,
  Layers,
  Building2,
  CheckCircle2,
  Info,
  Sliders,
  ChevronRight,
  Minus,
  AlertTriangle,
  Grid,
  Columns,
  Undo2,
  Footprints,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AppContext";
import { InternalPageHeader } from "@/components/internal";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BackendCinema {
  id: number;
  name: string;
}

interface BackendHall {
  id: number;
  name: string;
  total_seats: number;
  active_seats?: number;
}

interface SeatCell {
  row_code: string;
  number: number;
  seat_type_id: number;
  status?: string;
}

// ─── Constants & Limits ───────────────────────────────────────────────────────

const MIN_ROWS = 1;
const MAX_ROWS = 26; // A–Z
const MIN_COLS = 1;
const MAX_COLS = 30;

const DEFAULT_ROWS = 10;
const DEFAULT_COLS = 10;

const HALL_TEMPLATES = {
  custom: { label: "Tự thiết kế (Custom Grid)", rows: 8, cols: 14 },
  standard: { label: "Standard Cinema (10 × 10)", rows: 10, cols: 10 },
  large: { label: "Large Hall (12 × 10)", rows: 12, cols: 10 },
  imax: { label: "IMAX Grand (15 × 10)", rows: 15, cols: 10 },
} as const;

type HallTemplateKey = keyof typeof HALL_TEMPLATES;

// ─── Light Design System Seat Styles ──────────────────────────────────────────

const SEAT_TYPES = [
  {
    id: 1,
    label: "Ghế Thường (Standard)",
    shortLabel: "Standard",
    color:
      "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-400 shadow-xs",
    activeBadge: "border-blue-200 bg-blue-50 text-blue-700 font-semibold",
    dotColor: "bg-blue-500",
  },
  {
    id: 2,
    label: "Ghế VIP Premium",
    shortLabel: "VIP",
    color:
      "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 hover:border-amber-400 shadow-xs",
    activeBadge: "border-amber-300 bg-amber-50 text-amber-800 font-semibold",
    dotColor: "bg-amber-500",
  },
  {
    id: 3,
    label: "Sweetbox / Đôi (Couple)",
    shortLabel: "Couple",
    color:
      "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 hover:border-rose-400 shadow-xs",
    activeBadge: "border-rose-200 bg-rose-50 text-rose-700 font-semibold",
    dotColor: "bg-rose-500",
  },
  {
    id: 0,
    label: "Lối đi / Trống (Inactive)",
    shortLabel: "Lối đi",
    color:
      "bg-gray-50/70 border-dashed border-gray-300 text-gray-400 hover:border-gray-400 hover:bg-gray-100/60",
    activeBadge: "border-gray-200 bg-gray-50 text-gray-600 font-medium",
    dotColor: "bg-gray-400",
  },
];

const SEAT_GRID_COLOR: Record<number, string> = {
  0: "bg-gray-50/70 border-dashed border-gray-300 text-gray-400 hover:bg-gray-100/70",
  1: "bg-blue-50/90 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 shadow-xs",
  2: "bg-amber-50/90 border-amber-300 text-amber-800 hover:bg-amber-100 hover:border-amber-400 shadow-xs",
  3: "bg-rose-50/90 border-rose-200 text-rose-700 hover:bg-rose-100 hover:border-rose-300 shadow-xs",
};

const SELECTED_COLOR =
  "ring-2 ring-[#F56A2A] !bg-[#FFF0E7] !border-[#F56A2A] !text-[#F56A2A] shadow-md scale-105 z-10";

// Select menus render in a portal outside the internal dashboard's light theme.
const SELECT_CONTENT_CLASS_NAME =
  "bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl shadow-lg";
const SELECT_ITEM_CLASS_NAME =
  "cursor-pointer rounded-lg py-2.5 text-sm text-[#1F2937] focus:bg-[#FFF1E8] focus:text-[#9A3412] data-[state=checked]:bg-[#FFF1E8] data-[state=checked]:text-[#9A3412] data-[state=checked]:font-semibold";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeEmptyGrid = (rows: number, cols: number, defaultType: number = 1): number[][] =>
  Array.from({ length: Math.max(1, rows) }, () => Array(Math.max(1, cols)).fill(defaultType));

/**
 * Reconstructs the grid with its exact dimensions from seats array without forcing 10x10.
 */
const seatsToGrid = (seats: SeatCell[]): { grid: number[][]; rows: number; cols: number; maintenanceCells: Set<string> } => {
  if (!seats || seats.length === 0) {
    return {
      grid: makeEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS, 1),
      rows: DEFAULT_ROWS,
      cols: DEFAULT_COLS,
      maintenanceCells: new Set(),
    };
  }

  const maxRowIdx = seats.reduce((max, s) => {
    const idx = s.row_code.charCodeAt(0) - 65;
    return Math.max(max, idx);
  }, -1);
  const maxCol = seats.reduce((max, s) => Math.max(max, s.number), 0);

  const rows = Math.min(MAX_ROWS, Math.max(MIN_ROWS, maxRowIdx + 1));
  const cols = Math.min(MAX_COLS, Math.max(MIN_COLS, maxCol));

  // Initialize grid with 0 (Inactive) so any holes are correctly preserved
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  const maintenanceCells = new Set<string>();

  seats.forEach((s) => {
    const r = s.row_code.charCodeAt(0) - 65;
    const c = s.number - 1;
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      grid[r][c] = s.status === "Inactive" ? 0 : s.seat_type_id || 1;
      if (s.status === "Broken") maintenanceCells.add(`${r},${c}`);
    }
  });

  return { grid, rows, cols, maintenanceCells };
};

/**
 * Converts 2D grid back into SeatCell array including Inactive cells to preserve geometry.
 */
const gridToSeats = (grid: number[][], maintenanceCells: Set<string>): SeatCell[] => {
  const seats: SeatCell[] = [];
  grid.forEach((row, rIdx) => {
    row.forEach((typeId, cIdx) => {
      seats.push({
        row_code: String.fromCharCode(65 + rIdx),
        number: cIdx + 1,
        seat_type_id: typeId === 0 ? 1 : typeId,
        status: maintenanceCells.has(`${rIdx},${cIdx}`) ? "Broken" : typeId === 0 ? "Inactive" : "Active",
      });
    });
  });
  return seats;
};

// ─── Component ────────────────────────────────────────────────────────────────

export const AdminSeatManagement: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isManagerMode = user?.role === "manager";

  // ── State: Cinemas & Halls ──
  const [cinemas, setCinemas] = useState<BackendCinema[]>([]);
  const [halls, setHalls] = useState<BackendHall[]>([]);
  const [selectedCinemaId, setSelectedCinemaId] = useState<string>("");
  const [selectedHallId, setSelectedHallId] = useState<string>("");
  const [selectedHallName, setSelectedHallName] = useState<string>("");

  // ── State: Grid Editor ──
  const [grid, setGrid] = useState<number[][]>(() => makeEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS));
  const [gridRows, setGridRows] = useState<number>(DEFAULT_ROWS);
  const [gridCols, setGridCols] = useState<number>(DEFAULT_COLS);
  const [activeBrush, setActiveBrush] = useState<number>(1); // 1 = Standard
  const [interactionMode, setInteractionMode] = useState<"brush" | "select">("brush");
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [maintenanceCells, setMaintenanceCells] = useState<Set<string>>(new Set());
  const [isMouseDown, setIsMouseDown] = useState(false);

  // ── State: Dialogs ──
  const [isAddHallOpen, setIsAddHallOpen] = useState(false);
  const [isRenameHallOpen, setIsRenameHallOpen] = useState(false);
  const [hallNameInput, setHallNameInput] = useState("");
  const [newHallTemplate, setNewHallTemplate] = useState<HallTemplateKey>("custom");
  const [customRowsInput, setCustomRowsInput] = useState<number>(8);
  const [customColsInput, setCustomColsInput] = useState<number>(14);

  // ── State: Shrink Grid Confirmation ──
  const [shrinkConfirmOpen, setShrinkConfirmOpen] = useState(false);
  const [pendingShrinkAction, setPendingShrinkAction] = useState<(() => void) | null>(null);
  const [shrinkAffectedCount, setShrinkAffectedCount] = useState(0);

  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Sức chứa tính toán ──
  const totalCells = useMemo(() => gridRows * gridCols, [gridRows, gridCols]);
  const activeSeatCount = useMemo(
    () => grid.reduce((count, row, r) => count + row.filter((id, c) => id !== 0 && !maintenanceCells.has(`${r},${c}`)).length, 0),
    [grid, maintenanceCells],
  );
  const inactiveCellCount = useMemo(
    () => grid.flat().filter((id) => id === 0).length,
    [grid],
  );

  const seatCounts = useMemo(() => {
    return SEAT_TYPES.map((st) => ({
      ...st,
      count: grid.reduce((count, row, r) => count + row.filter((id, c) => id === st.id && !maintenanceCells.has(`${r},${c}`)).length, 0),
    }));
  }, [grid, maintenanceCells]);

  // ── Load cinemas ──
  useEffect(() => {
    if (isManagerMode) {
      apiCall<{ success: boolean; data: { cinema: BackendCinema } }>(
        API_ENDPOINTS.MANAGER_CINEMA_INFO,
      )
        .then((res) => {
          const managerCinema = res.data?.cinema;
          if (!managerCinema) throw new Error("Không tìm thấy rạp của manager");
          setCinemas([managerCinema]);
          setSelectedCinemaId(String(managerCinema.id));
        })
        .catch(() =>
          toast({
            title: "Lỗi",
            description: "Không tải được thông tin rạp quản lý.",
            variant: "destructive",
          }),
        );
      return;
    }

    apiCall<{ success: boolean; data: { cinemas: BackendCinema[] } }>(API_ENDPOINTS.CINEMAS)
      .then((res) => setCinemas(res.data?.cinemas || []))
      .catch(() =>
        toast({
          title: "Lỗi",
          description: "Không tải được danh sách rạp",
          variant: "destructive",
        }),
      );
  }, [isManagerMode, toast]);

  // ── Handle URL query params ──
  useEffect(() => {
    if (isManagerMode) {
      const qHall = searchParams.get("hallId");
      if (qHall) setSelectedHallId(qHall);
      return;
    }

    const qCinema = searchParams.get("cinemaId");
    const qHall = searchParams.get("hallId");
    if (qCinema) setSelectedCinemaId(qCinema);
    if (qHall) setSelectedHallId(qHall);
  }, [searchParams, isManagerMode]);

  // ── Load halls when cinema changes ──
  useEffect(() => {
    if (!selectedCinemaId) {
      setHalls([]);
      return;
    }

    const hallsEndpoint = isManagerMode
      ? API_ENDPOINTS.MANAGER_CINEMA_HALLS
      : API_ENDPOINTS.CINEMA_HALLS(Number(selectedCinemaId));

    apiCall<{ success: boolean; data: { halls: BackendHall[] } }>(hallsEndpoint)
      .then((res) => {
        const h = res.data?.halls || [];
        setHalls(h);
        if (searchParams.get("hallId") && !selectedHallId) {
          setSelectedHallId(searchParams.get("hallId")!);
        }
      })
      .catch(() =>
        toast({
          title: "Lỗi",
          description: "Không tải được phòng chiếu",
          variant: "destructive",
        }),
      );
  }, [selectedCinemaId, isManagerMode, searchParams, selectedHallId, toast]);

  // ── Load seat layout when hall changes ──
  useEffect(() => {
    if (!selectedHallId) {
      setGrid(makeEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS));
      setGridRows(DEFAULT_ROWS);
      setGridCols(DEFAULT_COLS);
      setSelectedHallName("");
      setMaintenanceCells(new Set());
      return;
    }
    setLoading(true);
    apiCall<{
      success: boolean;
      data: { hall: { name: string; seats: SeatCell[] } };
    }>(API_ENDPOINTS.HALL_DETAIL(Number(selectedHallId)))
      .then((res) => {
        const hall = res.data?.hall;
        if (hall) {
          setSelectedHallName(hall.name);
          const { grid: parsedGrid, rows, cols, maintenanceCells: parsedMaintenance } = seatsToGrid(hall.seats || []);
          setGrid(parsedGrid);
          setGridRows(rows);
          setGridCols(cols);
          setMaintenanceCells(parsedMaintenance);
          setSelectedCells(new Set());
        }
      })
      .catch(() =>
        toast({
          title: "Lỗi",
          description: "Không tải được sơ đồ ghế của phòng chiếu",
          variant: "destructive",
        }),
      )
      .finally(() => setLoading(false));
  }, [selectedHallId, toast]);

  useEffect(() => {
    if (selectedHallId) {
      const hall = halls.find((h) => String(h.id) === selectedHallId);
      if (hall) setSelectedHallName(hall.name);
    }
  }, [halls, selectedHallId]);

  // ── Mouse interaction for Paint & Drag ──
  const cellKey = (r: number, c: number) => `${r},${c}`;

  const applyBrushToCell = (r: number, c: number) => {
    if (maintenanceCells.has(cellKey(r, c))) return;
    setGrid((prev) => {
      if (prev[r]?.[c] === activeBrush) return prev;
      const next = prev.map((row) => [...row]);
      next[r][c] = activeBrush;
      return next;
    });
  };

  const toggleSelectCell = (r: number, c: number) => {
    const key = cellKey(r, c);
    if (maintenanceCells.has(key)) return;
    setSelectedCells((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleCellDown = (r: number, c: number) => {
    if (maintenanceCells.has(cellKey(r, c))) return;
    setIsMouseDown(true);
    if (interactionMode === "brush") {
      applyBrushToCell(r, c);
    } else {
      toggleSelectCell(r, c);
    }
  };

  const handleCellEnter = (r: number, c: number) => {
    if (!isMouseDown) return;
    if (maintenanceCells.has(cellKey(r, c))) return;
    if (interactionMode === "brush") {
      applyBrushToCell(r, c);
    } else {
      const key = cellKey(r, c);
      setSelectedCells((prev) => new Set(prev).add(key));
    }
  };

  const handleMouseUp = useCallback(() => setIsMouseDown(false), []);

  useEffect(() => {
    window.addEventListener("mouseup", handleMouseUp);
    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseUp]);

  // ── Couple Seats Validation ──
  const validateGridCoupleSeats = (): { valid: boolean; message?: string } => {
    for (let r = 0; r < gridRows; r++) {
      const row = grid[r];
      const coupleIndices: number[] = [];
      row.forEach((typeId, c) => {
        if (typeId === 3) coupleIndices.push(c);
      });

      if (coupleIndices.length === 0) continue;

      const rowLetter = String.fromCharCode(65 + r);
      if (coupleIndices.length % 2 !== 0) {
        return {
          valid: false,
          message: `Hàng ${rowLetter} đang có ${coupleIndices.length} ghế Couple (số lẻ). Ghế Couple phải đi theo từng cặp liền kề.`,
        };
      }

      for (let i = 0; i < coupleIndices.length; i += 2) {
        if (coupleIndices[i + 1] !== coupleIndices[i] + 1) {
          return {
            valid: false,
            message: `Hàng ${rowLetter}: ghế số ${coupleIndices[i] + 1} và ${coupleIndices[i + 1] + 1} không nằm cạnh nhau hoặc bị chia cắt bởi lối đi. Ghế Couple phải liền kề nhau.`,
          };
        }
      }
    }
    return { valid: true };
  };

  // ── Resize Grid Logic with Safe Shrink ──
  const handleAddRow = () => {
    if (gridRows >= MAX_ROWS) {
      toast({ title: `Đã đạt giới hạn tối đa ${MAX_ROWS} hàng (A–Z)`, variant: "destructive" });
      return;
    }
    const newRows = gridRows + 1;
    setGridRows(newRows);
    setGrid((prev) => [...prev, Array(gridCols).fill(1)]);
  };

  const handleRemoveRow = () => {
    if (gridRows <= MIN_ROWS) return;
    const lastRowIndex = gridRows - 1;
    if (Array.from(maintenanceCells).some((key) => Number(key.split(",")[0]) === lastRowIndex)) {
      toast({ title: "Không thể xóa hàng", description: "Hàng này có ghế đang được khóa để sửa chữa.", variant: "destructive" });
      return;
    }
    const lastRow = grid[lastRowIndex];
    const activeSeatsInLastRow = lastRow.filter((typeId) => typeId !== 0).length;

    if (activeSeatsInLastRow > 0) {
      setShrinkAffectedCount(activeSeatsInLastRow);
      setPendingShrinkAction(() => () => {
        setGridRows((r) => r - 1);
        setGrid((prev) => prev.slice(0, -1));
      });
      setShrinkConfirmOpen(true);
    } else {
      setGridRows((r) => r - 1);
      setGrid((prev) => prev.slice(0, -1));
    }
  };

  const handleAddCol = () => {
    if (gridCols >= MAX_COLS) {
      toast({ title: `Đã đạt giới hạn tối đa ${MAX_COLS} cột`, variant: "destructive" });
      return;
    }
    const newCols = gridCols + 1;
    setGridCols(newCols);
    setGrid((prev) => prev.map((row) => [...row, 1]));
  };

  const handleRemoveCol = () => {
    if (gridCols <= MIN_COLS) return;
    const lastColIndex = gridCols - 1;
    if (Array.from(maintenanceCells).some((key) => Number(key.split(",")[1]) === lastColIndex)) {
      toast({ title: "Không thể xóa cột", description: "Cột này có ghế đang được khóa để sửa chữa.", variant: "destructive" });
      return;
    }
    let activeSeatsInLastCol = 0;
    grid.forEach((row) => {
      if (row[lastColIndex] !== 0) activeSeatsInLastCol++;
    });

    if (activeSeatsInLastCol > 0) {
      setShrinkAffectedCount(activeSeatsInLastCol);
      setPendingShrinkAction(() => () => {
        setGridCols((c) => c - 1);
        setGrid((prev) => prev.map((row) => row.slice(0, -1)));
      });
      setShrinkConfirmOpen(true);
    } else {
      setGridCols((c) => c - 1);
      setGrid((prev) => prev.map((row) => row.slice(0, -1)));
    }
  };

  // ── Quick Shape Tools ──
  const makeCentralAisle = () => {
    const midCol = Math.floor(gridCols / 2);
    setGrid((prev) =>
      prev.map((row, rowIndex) => {
        const next = [...row];
        if (!maintenanceCells.has(`${rowIndex},${midCol}`)) next[midCol] = 0;
        return next;
      }),
    );
    toast({
      title: "Đã tạo lối đi giữa",
      description: `Đã chuyển cột ${midCol + 1} thành lối đi thông suốt`,
    });
  };

  const cutCorners = () => {
    setGrid((prev) => {
      const next = prev.map((r) => [...r]);
      // Cắt góc hàng đầu (A)
      if (gridRows > 0 && gridCols >= 6) {
        if (!maintenanceCells.has("0,0")) next[0][0] = 0;
        if (!maintenanceCells.has("0,1")) next[0][1] = 0;
        if (!maintenanceCells.has(`0,${gridCols - 1}`)) next[0][gridCols - 1] = 0;
        if (!maintenanceCells.has(`0,${gridCols - 2}`)) next[0][gridCols - 2] = 0;
      }
      // Cắt góc hàng 2 (B)
      if (gridRows > 1 && gridCols >= 6) {
        if (!maintenanceCells.has("1,0")) next[1][0] = 0;
        if (!maintenanceCells.has(`1,${gridCols - 1}`)) next[1][gridCols - 1] = 0;
      }
      return next;
    });
    toast({
      title: "Đã tạo hình vòm / khuyết góc",
      description: "Đã chuyển các góc hàng A và B thành khoảng trống",
    });
  };

  // ── Apply Selection Actions ──
  const handleApplyToSelection = () => {
    if (selectedCells.size === 0) return;
    setGrid((prev) => {
      const next = prev.map((r) => [...r]);
      selectedCells.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        if (r < gridRows && c < gridCols && !maintenanceCells.has(key)) {
          next[r][c] = activeBrush;
        }
      });
      return next;
    });
    setSelectedCells(new Set());
    toast({ title: "Đã áp dụng", description: "Các ô đã được cập nhật loại ghế" });
  };

  const handleClearSelection = () => {
    setSelectedCells(new Set());
  };

  const handleSelectionToAisle = () => {
    if (selectedCells.size === 0) return;
    setGrid((prev) => {
      const next = prev.map((r) => [...r]);
      selectedCells.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        if (r < gridRows && c < gridCols && !maintenanceCells.has(key)) {
          next[r][c] = 0;
        }
      });
      return next;
    });
    setSelectedCells(new Set());
    toast({ title: "Đã chuyển thành lối đi / ô trống" });
  };

  // ── Save Layout ──
  const handleSave = async () => {
    if (!selectedHallId) {
      toast({ title: "Chưa chọn phòng", variant: "destructive" });
      return;
    }

    const coupleValidation = validateGridCoupleSeats();
    if (!coupleValidation.valid) {
      toast({
        title: "Lỗi quy tắc ghế Couple",
        description: coupleValidation.message,
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const seats = gridToSeats(grid, maintenanceCells);
      await apiCall(API_ENDPOINTS.HALL_LAYOUT(Number(selectedHallId)), {
        method: "POST",
        body: JSON.stringify({ seats }),
      });

      toast({
        title: "Lưu sơ đồ thành công",
        description: `Đã cập nhật sơ đồ ${gridRows}×${gridCols} (${activeSeatCount} ghế hoạt động) cho phòng ${selectedHallName}`,
      });

      // Refresh halls list to update active_seats / total_seats
      if (selectedCinemaId) {
        const hallsEndpoint = isManagerMode
          ? API_ENDPOINTS.MANAGER_CINEMA_HALLS
          : API_ENDPOINTS.CINEMA_HALLS(Number(selectedCinemaId));
        const res = await apiCall<{ data: { halls: BackendHall[] } }>(hallsEndpoint);
        setHalls(res.data?.halls || []);
      }
    } catch (error: unknown) {
      const errorMsg =
        error instanceof Error ? error.message : "Lỗi khi lưu sơ đồ phòng chiếu";
      const isFutureShowtime =
        errorMsg.includes("409") ||
        errorMsg.includes("suất chiếu tương lai") ||
        errorMsg.includes("future showtime");

      toast({
        title: "Không thể lưu sơ đồ",
        description: isFutureShowtime
          ? "Không thể thay đổi cấu trúc phòng vì đang có suất chiếu tương lai. Vui lòng xử lý lịch chiếu trước."
          : errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Hall CRUD ──
  const handleOpenAddHall = () => {
    setHallNameInput("");
    setNewHallTemplate("custom");
    setCustomRowsInput(8);
    setCustomColsInput(14);
    setIsAddHallOpen(true);
  };

  const handleAddHall = async () => {
    if (!hallNameInput.trim() || !selectedCinemaId) return;

    let initRows = 10;
    let initCols = 10;

    if (newHallTemplate === "custom") {
      initRows = Math.min(MAX_ROWS, Math.max(MIN_ROWS, customRowsInput));
      initCols = Math.min(MAX_COLS, Math.max(MIN_COLS, customColsInput));
    } else {
      const t = HALL_TEMPLATES[newHallTemplate];
      initRows = t.rows;
      initCols = t.cols;
    }

    const initialTotalSeats = initRows * initCols;

    try {
      const res = await apiCall<{ data: { id: number } }>(API_ENDPOINTS.HALLS, {
        method: "POST",
        body: JSON.stringify({
          cinema_id: Number(selectedCinemaId),
          name: hallNameInput.trim(),
          total_seats: initialTotalSeats,
        }),
      });

      toast({
        title: "Tạo phòng thành công",
        description: `Đã tạo phòng ${hallNameInput} (${initRows} hàng × ${initCols} cột)`,
      });

      setIsAddHallOpen(false);
      setHallNameInput("");

      // Reload halls and immediately initialize the grid to the chosen dimensions
      const hallsEndpoint = isManagerMode
        ? API_ENDPOINTS.MANAGER_CINEMA_HALLS
        : API_ENDPOINTS.CINEMA_HALLS(Number(selectedCinemaId));
      const hallsRes = await apiCall<{ data: { halls: BackendHall[] } }>(hallsEndpoint);
      setHalls(hallsRes.data?.halls || []);

      if (res.data?.id) {
        const newId = String(res.data.id);
        setSelectedHallId(newId);
        setGridRows(initRows);
        setGridCols(initCols);
        const initialGrid = makeEmptyGrid(initRows, initCols, 1);
        setGrid(initialGrid);

        // Auto-save the initial layout for seamless first-time viewing
        try {
          const seats = gridToSeats(initialGrid, new Set());
          setMaintenanceCells(new Set());
          await apiCall(API_ENDPOINTS.HALL_LAYOUT(Number(newId)), {
            method: "POST",
            body: JSON.stringify({ seats }),
          });
        } catch {
          // Ignored
        }
      }
    } catch {
      toast({
        title: "Lỗi tạo phòng",
        description: "Không thể khởi tạo phòng chiếu mới",
        variant: "destructive",
      });
    }
  };

  const handleRenameHall = async () => {
    if (!selectedHallId || !hallNameInput.trim()) return;
    try {
      await apiCall(API_ENDPOINTS.HALL_DETAIL(Number(selectedHallId)), {
        method: "PUT",
        body: JSON.stringify({ name: hallNameInput.trim() }),
      });
      toast({ title: "Đã đổi tên phòng thành công" });
      setIsRenameHallOpen(false);
      setSelectedHallName(hallNameInput.trim());

      const hallsEndpoint = isManagerMode
        ? API_ENDPOINTS.MANAGER_CINEMA_HALLS
        : API_ENDPOINTS.CINEMA_HALLS(Number(selectedCinemaId));
      const res = await apiCall<{ data: { halls: BackendHall[] } }>(hallsEndpoint);
      setHalls(res.data?.halls || []);
    } catch {
      toast({
        title: "Lỗi",
        description: "Không thể đổi tên phòng",
        variant: "destructive",
      });
    }
  };

  const handleDeleteHall = async () => {
    if (!selectedHallId) return;
    if (!window.confirm(`Bạn có chắc muốn xóa phòng ${selectedHallName}?`)) return;

    try {
      await apiCall(API_ENDPOINTS.HALL_DETAIL(Number(selectedHallId)), {
        method: "DELETE",
      });
      toast({ title: "Xóa phòng thành công" });
      setSelectedHallId("");
      setSelectedHallName("");

      const hallsEndpoint = isManagerMode
        ? API_ENDPOINTS.MANAGER_CINEMA_HALLS
        : API_ENDPOINTS.CINEMA_HALLS(Number(selectedCinemaId));
      const res = await apiCall<{ data: { halls: BackendHall[] } }>(hallsEndpoint);
      setHalls(res.data?.halls || []);
    } catch (error) {
      toast({
        title: "Không thể xóa phòng",
        description:
          error instanceof Error
            ? error.message
            : "Phòng chiếu có thể đang có suất chiếu hoặc vé liên kết.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <InternalPageHeader
        badgeText={isManagerMode ? "Quản Lý Cụm Rạp" : "Toàn Hệ Thống"}
        badgeIcon={<Armchair className="w-3.5 h-3.5 text-[#F56A2A]" />}
        title="Quản Lý Phòng & Sơ Đồ Ghế"
        description="Bộ công cụ thiết kế sơ đồ ghế tùy chỉnh (Custom Layout Builder), hỗ trợ kích thước linh hoạt, lối đi và hình dạng phòng chiếu."
      />

      {/* Top Filter & Hall Selector Card */}
      <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-xs">
        <CardContent className="p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(280px,1fr)_minmax(280px,1fr)_auto] gap-4 items-end">
            {/* Cinema Selector */}
            <div className="flex flex-col gap-2">
              <Label className="text-[13px] sm:text-[14px] font-semibold text-[#344054] flex items-center gap-2 m-0 leading-none">
                <Building2 className="w-4 h-4 text-[#F56A2A] shrink-0" />
                <span>Cụm Rạp</span>
              </Label>
              <Select
                value={selectedCinemaId}
                onValueChange={(v) => {
                  if (isManagerMode) return;
                  setSelectedCinemaId(v);
                  setSelectedHallId("");
                }}
                disabled={isManagerMode}
              >
                <SelectTrigger className="bg-white border-[#D0D5DD] text-[#1F2937] focus:ring-2 focus:ring-[#F56A2A]/20 focus:border-[#F56A2A] h-12 rounded-xl text-[14px] sm:text-[15px] px-3.5 transition-colors disabled:opacity-60 disabled:bg-[#F5F6F8] disabled:border-[#E1E5EA] disabled:text-[#98A2B3]">
                  <SelectValue placeholder="Chọn cụm rạp..." />
                </SelectTrigger>
                <SelectContent className={SELECT_CONTENT_CLASS_NAME}>
                  {cinemas.map((c) => (
                    <SelectItem
                      key={c.id}
                      value={String(c.id)}
                      className={SELECT_ITEM_CLASS_NAME}
                    >
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Hall Selector */}
            <div className="flex flex-col gap-2">
              <Label className="text-[13px] sm:text-[14px] font-semibold text-[#344054] flex items-center gap-2 m-0 leading-none">
                <Layers className="w-4 h-4 text-[#557AA3] shrink-0" />
                <span>Phòng Chiếu</span>
              </Label>
              <Select
                value={selectedHallId}
                onValueChange={setSelectedHallId}
                disabled={!selectedCinemaId}
              >
                <SelectTrigger className="bg-white border-[#D0D5DD] text-[#1F2937] focus:ring-2 focus:ring-[#F56A2A]/20 focus:border-[#F56A2A] h-12 rounded-xl text-[14px] sm:text-[15px] px-3.5 transition-colors disabled:opacity-60 disabled:bg-[#F5F6F8] disabled:border-[#E1E5EA] disabled:text-[#98A2B3]">
                  <SelectValue
                    placeholder={
                      selectedCinemaId ? "Chọn phòng chiếu..." : "Chọn rạp trước"
                    }
                  />
                </SelectTrigger>
                <SelectContent className={SELECT_CONTENT_CLASS_NAME}>
                  {halls.map((h) => (
                    <SelectItem
                      key={h.id}
                      value={String(h.id)}
                      className={SELECT_ITEM_CLASS_NAME}
                    >
                      <div className="flex items-center justify-between gap-3 w-full">
                        <span className="font-medium">{h.name}</span>
                        <span className="text-[12px] text-[#667085]">
                          ({h.active_seats ?? h.total_seats} ghế)
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Hall Action Buttons Group */}
            <div className="md:col-span-2 xl:col-span-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Primary Action: Thêm phòng */}
              <Button
                className="h-12 px-4 sm:px-5 rounded-xl text-[14px] font-semibold bg-[#F56A2A] hover:bg-[#e5590f] text-white shadow-xs gap-2 transition-all flex-1 sm:flex-initial disabled:opacity-60 disabled:bg-[#F5F6F8] disabled:border disabled:border-[#E1E5EA] disabled:text-[#98A2B3] disabled:cursor-not-allowed disabled:pointer-events-auto disabled:shadow-none"
                onClick={handleOpenAddHall}
                disabled={!selectedCinemaId}
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Thêm phòng</span>
              </Button>

              {/* Secondary & Danger Actions */}
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 flex-1 sm:flex-initial">
                <Button
                  variant="outline"
                  className="h-12 px-4 rounded-xl text-[14px] font-semibold border-[#D0D5DD] bg-white hover:bg-[#F6F7F9] hover:text-[#1D2939] text-[#344054] gap-2 shadow-xs transition-all flex-1 sm:flex-initial disabled:opacity-60 disabled:bg-[#F5F6F8] disabled:border-[#E1E5EA] disabled:text-[#98A2B3] disabled:cursor-not-allowed disabled:pointer-events-auto disabled:shadow-none"
                  onClick={() => {
                    setHallNameInput(selectedHallName);
                    setIsRenameHallOpen(true);
                  }}
                  disabled={!selectedHallId}
                >
                  <Pencil className="w-4 h-4 text-[#557AA3]" />
                  <span>Đổi tên</span>
                </Button>

                <Button
                  variant="outline"
                  className="h-12 px-4 rounded-xl text-[14px] font-semibold border-[#FDA29B]/60 bg-[#FFF1F3] hover:bg-[#FFE4E8] text-[#D92D20] gap-2 shadow-xs transition-all flex-1 sm:flex-initial disabled:opacity-60 disabled:bg-[#F5F6F8] disabled:border-[#E1E5EA] disabled:text-[#98A2B3] disabled:cursor-not-allowed disabled:pointer-events-auto disabled:shadow-none"
                  onClick={handleDeleteHall}
                  disabled={!selectedHallId}
                >
                  <Trash2 className="w-4 h-4 text-[#D92D20]" />
                  <span>Xóa phòng</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editor Studio Area */}
      {selectedHallId ? (
        <div className="grid gap-6 items-start lg:grid-cols-[1fr_340px]">
          {/* Main Visualizer Stage */}
          <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-xs overflow-hidden">
            <CardHeader className="p-4 border-b border-[#E2E6EA] flex flex-row items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#F56A2A]/10 border border-[#F56A2A]/20 flex items-center justify-center text-[#F56A2A]">
                  <Armchair className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-bold text-[#1F2937] flex items-center gap-2">
                    <span>Sơ đồ:</span>
                    <span className="text-[#F56A2A] font-black">{selectedHallName}</span>
                    <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-[#F6F7F9] text-[#667085] border border-[#E2E6EA]">
                      {gridRows} hàng × {gridCols} cột
                    </span>
                  </CardTitle>
                  <p className="text-[11px] text-[#667085]">
                    {interactionMode === "brush"
                      ? "Chế độ Bút vẽ: Nhấp hoặc giữ chuột kéo qua các ô để tô"
                      : "Chế độ Chọn vùng: Nhấp hoặc kéo để chọn nhiều ô"}
                  </p>
                </div>
              </div>

              {/* Grid Resizer & Tool Switcher in Header */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Row resizer */}
                <div className="flex items-center gap-1 bg-[#F6F7F9] border border-[#E2E6EA] rounded-xl px-2 py-1 text-xs">
                  <span className="text-[11px] font-semibold text-[#667085]">Hàng:</span>
                  <button
                    type="button"
                    onClick={handleRemoveRow}
                    disabled={gridRows <= MIN_ROWS}
                    className="p-1 rounded hover:bg-white text-[#1F2937] disabled:opacity-30"
                    title="Giảm 1 hàng"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-[#1F2937] w-4 text-center">
                    {gridRows}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    disabled={gridRows >= MAX_ROWS}
                    className="p-1 rounded hover:bg-white text-[#1F2937] disabled:opacity-30"
                    title="Thêm 1 hàng"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Column resizer */}
                <div className="flex items-center gap-1 bg-[#F6F7F9] border border-[#E2E6EA] rounded-xl px-2 py-1 text-xs">
                  <span className="text-[11px] font-semibold text-[#667085]">Cột:</span>
                  <button
                    type="button"
                    onClick={handleRemoveCol}
                    disabled={gridCols <= MIN_COLS}
                    className="p-1 rounded hover:bg-white text-[#1F2937] disabled:opacity-30"
                    title="Giảm 1 cột"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-[#1F2937] w-5 text-center">
                    {gridCols}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddCol}
                    disabled={gridCols >= MAX_COLS}
                    className="p-1 rounded hover:bg-white text-[#1F2937] disabled:opacity-30"
                    title="Thêm 1 cột"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Mode toggle */}
                <div className="flex bg-[#F6F7F9] p-0.5 rounded-xl border border-[#E2E6EA]">
                  <button
                    type="button"
                    onClick={() => setInteractionMode("brush")}
                    className={cn(
                      "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all",
                      interactionMode === "brush"
                        ? "bg-white text-[#F56A2A] shadow-xs"
                        : "text-[#667085] hover:text-[#1F2937]",
                    )}
                  >
                    Bút vẽ
                  </button>
                  <button
                    type="button"
                    onClick={() => setInteractionMode("select")}
                    className={cn(
                      "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all",
                      interactionMode === "select"
                        ? "bg-white text-[#F56A2A] shadow-xs"
                        : "text-[#667085] hover:text-[#1F2937]",
                    )}
                  >
                    Chọn vùng
                  </button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 overflow-auto bg-[#FAFAFC]">
              <div className="flex flex-col items-center gap-7 min-w-max">
                {/* Screen Curved Banner */}
                <div className="w-full max-w-xl flex flex-col items-center select-none">
                  <div className="relative w-full">
                    <div className="h-2 w-full bg-gradient-to-r from-transparent via-[#F56A2A] to-transparent rounded-full shadow-[0_0_16px_rgba(245,106,42,0.4)]" />
                    <div className="w-3/5 mx-auto py-1 text-center text-[10px] tracking-[0.3em] font-mono uppercase text-[#667085] bg-gradient-to-b from-[#F56A2A]/10 to-transparent rounded-b-xl border-t border-[#F56A2A]/30 font-bold">
                      MÀN HÌNH CHIẾU • SCREEN
                    </div>
                  </div>
                </div>

                {/* Seat Matrix Grid */}
                <div className="space-y-1.5 py-1 select-none">
                  {grid.map((row, rIdx) => {
                    const rowLetter = String.fromCharCode(65 + rIdx);
                    return (
                      <div key={rIdx} className="flex items-center gap-2">
                        {/* Left Row Label */}
                        <span className="w-6 text-xs font-mono font-bold text-[#667085] text-right">
                          {rowLetter}
                        </span>

                        {/* Seat Row Items */}
                        <div className="flex gap-1.5">
                          {row.map((typeId, cIdx) => {
                            const key = cellKey(rIdx, cIdx);
                            const isSelected = selectedCells.has(key);
                            const isWalkway = typeId === 0;
                            const isMaintenance = maintenanceCells.has(key);

                            return (
                              <div
                                key={cIdx}
                                onMouseDown={() => handleCellDown(rIdx, cIdx)}
                                onMouseEnter={() => handleCellEnter(rIdx, cIdx)}
                                className={cn(
                                  "w-8 h-8 rounded-lg border flex items-center justify-center text-[10px] font-mono font-bold transition-all duration-100 select-none",
                                  isMaintenance ? "bg-transparent border-dashed border-gray-300 text-transparent cursor-not-allowed" : cn("cursor-pointer", SEAT_GRID_COLOR[typeId] ?? SEAT_GRID_COLOR[0]),
                                  isSelected && !isMaintenance && SELECTED_COLOR,
                                )}
                                title={
                                  isMaintenance
                                    ? `Ghế ${rowLetter}${cIdx + 1} đang khóa để sửa chữa`
                                    : isWalkway
                                    ? `Lối đi / Trống: ${rowLetter}${cIdx + 1}`
                                    : `${rowLetter}${cIdx + 1} (${SEAT_TYPES.find((t) => t.id === typeId)?.shortLabel})`
                                }
                              >
                                {isMaintenance ? null : isWalkway ? (
                                  <span className="text-[9px] text-gray-400 font-normal">·</span>
                                ) : (
                                  <span>{cIdx + 1}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Right Row Label */}
                        <span className="w-6 text-xs font-mono font-bold text-[#667085]">
                          {rowLetter}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Visual Legend */}
                <div className="flex flex-wrap gap-4 pt-4 border-t border-[#E2E6EA] w-full justify-center text-xs">
                  {SEAT_TYPES.map((st) => (
                    <div key={st.id} className="flex items-center gap-1.5">
                      <div className={cn("w-3.5 h-3.5 rounded border", st.dotColor)} />
                      <span className="text-[#667085] font-medium">{st.label}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 rounded border border-[#F56A2A] bg-[#FFF0E7]" />
                    <span className="text-[#F56A2A] font-bold">Đang chọn</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 rounded border border-dashed border-gray-300 bg-transparent" />
                    <span className="text-[#667085] font-medium">Đang sửa chữa</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Inspector & Toolbar Panel */}
          <div className="space-y-4">
            {/* Paint Brush Palette */}
            <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-xs">
              <CardHeader className="p-4 pb-2 border-b border-[#E2E6EA]">
                <CardTitle className="text-xs font-bold text-[#1F2937] flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-[#F56A2A]" />
                    Bút Vẽ Loại Ghế
                  </span>
                  <span className="text-[10px] font-mono text-[#667085]">
                    {SEAT_TYPES.find((t) => t.id === activeBrush)?.shortLabel}
                  </span>
                </CardTitle>
                <p className="text-[11px] text-[#667085]">
                  Chọn bút rồi nhấp hoặc kéo rê trên sơ đồ
                </p>
              </CardHeader>
              <CardContent className="p-3 space-y-1.5">
                {SEAT_TYPES.map((st) => {
                  const isCurrent = activeBrush === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveBrush(st.id)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all text-left",
                        isCurrent
                          ? "border-[#F56A2A] bg-[#FFF0E7] text-[#F56A2A] font-bold shadow-xs ring-1 ring-[#F56A2A]"
                          : "border-[#E2E6EA] bg-white hover:bg-[#F6F7F9] text-[#1F2937]",
                      )}
                    >
                      <div className={cn("w-3 h-3 rounded-full flex-shrink-0", st.dotColor)} />
                      <span className="flex-1 text-xs">{st.label}</span>
                      {isCurrent && <ChevronRight className="w-3.5 h-3.5 text-[#F56A2A]" />}
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Quick Shape Tools */}
            <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-xs">
              <CardHeader className="p-3.5 pb-2 border-b border-[#E2E6EA]">
                <CardTitle className="text-xs font-bold text-[#1F2937] flex items-center gap-1.5">
                  <Grid className="w-3.5 h-3.5 text-[#557AA3]" />
                  Tạo Nhanh Bố Cục
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={makeCentralAisle}
                  className="w-full justify-start text-xs border-[#E2E6EA] bg-white hover:bg-[#F6F7F9] text-[#1F2937] rounded-xl h-8 gap-2"
                >
                  <Footprints className="w-3.5 h-3.5 text-[#557AA3]" />
                  Tạo lối đi giữa phòng
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={cutCorners}
                  className="w-full justify-start text-xs border-[#E2E6EA] bg-white hover:bg-[#F6F7F9] text-[#1F2937] rounded-xl h-8 gap-2"
                >
                  <Columns className="w-3.5 h-3.5 text-[#557AA3]" />
                  Khuyết góc vòm (Hàng A-B)
                </Button>
              </CardContent>
            </Card>

            {/* Selection Actions Card (Visible when cells are selected) */}
            {selectedCells.size > 0 && (
              <Card className="bg-white border-[#F56A2A]/40 rounded-2xl shadow-sm">
                <CardHeader className="p-3.5 pb-2 border-b border-[#E2E6EA] flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold text-[#1F2937]">
                    Vùng đã chọn
                  </CardTitle>
                  <Badge className="bg-[#FFF0E7] text-[#F56A2A] border-[#F56A2A]/30 text-xs font-mono">
                    {selectedCells.size} ô
                  </Badge>
                </CardHeader>
                <CardContent className="p-3 space-y-2">
                  <Button
                    size="sm"
                    className="w-full gap-1.5 bg-[#F56A2A] hover:bg-[#e5590f] text-white font-semibold rounded-xl text-xs h-9"
                    onClick={handleApplyToSelection}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Áp dụng bút ({SEAT_TYPES.find((t) => t.id === activeBrush)?.shortLabel})
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-1.5 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs h-8"
                    onClick={handleSelectionToAisle}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Chuyển thành lối đi trống
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full gap-1.5 text-[#667085] hover:text-[#1F2937] rounded-xl text-xs h-7"
                    onClick={handleClearSelection}
                  >
                    <X className="w-3.5 h-3.5" />
                    Hủy chọn
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Hall Metrics HUD */}
            <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-xs">
              <CardHeader className="p-3.5 pb-2 border-b border-[#E2E6EA]">
                <CardTitle className="text-xs font-bold text-[#1F2937] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-500" />
                  Thống Kê Sức Chứa Thực Tế
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3.5 space-y-2.5">
                <div className="flex justify-between items-center bg-[#F6F7F9] p-2.5 rounded-xl border border-[#E2E6EA]">
                  <div>
                    <span className="text-[11px] text-[#667085] block">Tổng ghế hoạt động</span>
                    <span className="text-[10px] text-[#667085]">(Lưu vào total_seats)</span>
                  </div>
                  <span className="text-lg font-black font-mono text-[#F56A2A]">
                    {activeSeatCount}
                  </span>
                </div>

                <div className="space-y-1.5 pt-1 text-xs">
                  <div className="flex items-center justify-between text-[#667085]">
                    <span>Tổng ô ma trận:</span>
                    <span className="font-mono font-semibold text-[#1F2937]">
                      {totalCells} vị trí
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#667085]">
                    <span>Lối đi / ô trống:</span>
                    <span className="font-mono font-semibold text-[#1F2937]">
                      {inactiveCellCount} ô
                    </span>
                  </div>

                  <div className="border-t border-[#E2E6EA] pt-2 space-y-1">
                    {seatCounts
                      .filter((s) => s.id !== 0)
                      .map((sc) => (
                        <div
                          key={sc.id}
                          className="flex items-center justify-between text-[11px] text-[#667085]"
                        >
                          <div className="flex items-center gap-1.5">
                            <div className={cn("w-2 h-2 rounded-full", sc.dotColor)} />
                            <span>{sc.label}:</span>
                          </div>
                          <span className="font-mono font-bold text-[#1F2937]">{sc.count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E6EA]">
                  <Button
                    className="w-full gap-2 bg-[#F56A2A] hover:bg-[#e5590f] text-white font-bold rounded-xl h-11 shadow-sm"
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    <Save className="w-4 h-4" />
                    {isSaving ? "Đang lưu hệ thống..." : "Lưu Sơ Đồ Lên Hệ Thống"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="bg-white border border-[#E2E6EA] rounded-2xl shadow-xs">
          <CardContent className="min-h-[320px] sm:min-h-[360px] py-10 px-6 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF0E7] border border-[#F56A2A]/20 flex items-center justify-center text-[#F56A2A] mb-4 shadow-xs">
              <Armchair className="w-7 h-7 stroke-[2]" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1F2937] mb-1.5">
              Vui lòng chọn rạp và phòng chiếu
            </h3>
            <p className="text-xs sm:text-sm text-[#667085] max-w-md leading-relaxed">
              {!selectedCinemaId
                ? "Cần chọn cụm rạp trước từ danh sách phía trên để bắt đầu thiết kế sơ đồ ghế."
                : halls.length === 0
                ? "Cụm rạp này chưa có phòng chiếu. Hãy nhấn '+ Thêm phòng' phía trên để khởi tạo phòng mới."
                : "Hãy chọn một phòng chiếu từ danh sách phía trên hoặc tạo thêm phòng để mở trình thiết kế sơ đồ."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add Hall Dialog (Custom Dimensions + Templates) */}
      <Dialog open={isAddHallOpen} onOpenChange={setIsAddHallOpen}>
        <DialogContent className="bg-white border-[#E2E6EA] text-[#1F2937] sm:max-w-[460px] rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#1F2937] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#F56A2A]" />
              Tạo Phòng Chiếu Mới
            </DialogTitle>
            <DialogDescription className="text-xs text-[#667085]">
              Khởi tạo cấu trúc phòng tự thiết kế hoặc theo mẫu chuẩn. Sau đó bạn có thể tự do chỉnh sửa chi tiết.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#1F2937]">Tên phòng chiếu</Label>
              <Input
                value={hallNameInput}
                onChange={(e) => setHallNameInput(e.target.value)}
                placeholder="VD: Phòng 5, Cinema 3, IMAX Laser..."
                className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl h-10 text-xs focus-visible:ring-[#F56A2A]/20"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#1F2937]">Kiểu khởi tạo</Label>
              <Select
                value={newHallTemplate}
                onValueChange={(value) => setNewHallTemplate(value as HallTemplateKey)}
              >
                <SelectTrigger className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl h-10 text-xs">
                  <SelectValue placeholder="Chọn kiểu khởi tạo" />
                </SelectTrigger>
                <SelectContent className={SELECT_CONTENT_CLASS_NAME}>
                  {Object.entries(HALL_TEMPLATES).map(([key, template]) => (
                    <SelectItem key={key} value={key} className={SELECT_ITEM_CLASS_NAME}>
                      {template.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Rows & Columns inputs if Custom */}
            {newHallTemplate === "custom" && (
              <div className="p-3 bg-[#F6F7F9] rounded-xl border border-[#E2E6EA] space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-[#667085]">
                      Số hàng ({MIN_ROWS} - {MAX_ROWS})
                    </Label>
                    <div className="flex items-center gap-1 bg-white border border-[#E2E6EA] rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => setCustomRowsInput((r) => Math.max(MIN_ROWS, r - 1))}
                        className="p-1 hover:bg-[#F6F7F9] rounded text-[#667085]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <Input
                        type="number"
                        min={MIN_ROWS}
                        max={MAX_ROWS}
                        value={customRowsInput}
                        onChange={(e) =>
                          setCustomRowsInput(
                            Math.min(MAX_ROWS, Math.max(MIN_ROWS, Number(e.target.value) || MIN_ROWS)),
                          )
                        }
                        className="h-7 text-center font-mono font-bold text-xs border-0 p-0 focus-visible:ring-0"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomRowsInput((r) => Math.min(MAX_ROWS, r + 1))}
                        className="p-1 hover:bg-[#F6F7F9] rounded text-[#667085]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-[#667085]">
                      Số cột tối đa ({MIN_COLS} - {MAX_COLS})
                    </Label>
                    <div className="flex items-center gap-1 bg-white border border-[#E2E6EA] rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => setCustomColsInput((c) => Math.max(MIN_COLS, c - 1))}
                        className="p-1 hover:bg-[#F6F7F9] rounded text-[#667085]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <Input
                        type="number"
                        min={MIN_COLS}
                        max={MAX_COLS}
                        value={customColsInput}
                        onChange={(e) =>
                          setCustomColsInput(
                            Math.min(MAX_COLS, Math.max(MIN_COLS, Number(e.target.value) || MIN_COLS)),
                          )
                        }
                        className="h-7 text-center font-mono font-bold text-xs border-0 p-0 focus-visible:ring-0"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomColsInput((c) => Math.min(MAX_COLS, c + 1))}
                        className="p-1 hover:bg-[#F6F7F9] rounded text-[#667085]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#667085] pt-1 border-t border-[#E2E6EA]">
                  <span>Kích thước sơ đồ:</span>
                  <span className="font-mono font-bold text-[#1F2937]">
                    {customRowsInput} hàng × {customColsInput} cột = {customRowsInput * customColsInput} vị trí tối đa
                  </span>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsAddHallOpen(false)}
              className="border-[#E2E6EA] bg-white hover:bg-[#F6F7F9] text-[#1F2937] rounded-xl text-xs h-9"
            >
              Hủy
            </Button>
            <Button
              onClick={handleAddHall}
              disabled={!hallNameInput.trim()}
              className="bg-[#F56A2A] hover:bg-[#e5590f] text-white rounded-xl text-xs font-semibold h-9"
            >
              Mở Trình Thiết Kế
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Hall Dialog */}
      <Dialog open={isRenameHallOpen} onOpenChange={setIsRenameHallOpen}>
        <DialogContent className="bg-white border-[#E2E6EA] text-[#1F2937] sm:max-w-[400px] rounded-2xl shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[#1F2937] flex items-center gap-2">
              <Pencil className="w-4 h-4 text-[#557AA3]" />
              Đổi Tên Phòng Chiếu
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label className="text-xs font-semibold text-[#1F2937]">Tên phòng chiếu mới</Label>
            <Input
              value={hallNameInput}
              onChange={(e) => setHallNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRenameHall()}
              className="bg-white border-[#E2E6EA] text-[#1F2937] rounded-xl h-10 text-xs"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsRenameHallOpen(false)}
              className="border-[#E2E6EA] bg-white hover:bg-[#F6F7F9] text-[#1F2937] rounded-xl text-xs h-9"
            >
              Hủy
            </Button>
            <Button
              onClick={handleRenameHall}
              disabled={!hallNameInput.trim()}
              className="bg-[#557AA3] hover:bg-[#436488] text-white rounded-xl text-xs font-semibold h-9"
            >
              Lưu Thay Đổi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Shrink Grid Alert Dialog */}
      <AlertDialog open={shrinkConfirmOpen} onOpenChange={setShrinkConfirmOpen}>
        <AlertDialogContent className="bg-white border-[#E2E6EA] rounded-2xl shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold text-[#1F2937] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Xác Nhận Thu Nhỏ Sơ Đồ
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-[#667085] leading-relaxed">
              Thu nhỏ sơ đồ sẽ loại bỏ{" "}
              <strong className="text-red-600 font-bold font-mono">
                {shrinkAffectedCount} vị trí ghế
              </strong>{" "}
              đang hoạt động ở mép ngoài. Bạn có chắc chắn muốn tiếp tục thu nhỏ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              onClick={() => {
                setPendingShrinkAction(null);
                setShrinkConfirmOpen(false);
              }}
              className="border-[#E2E6EA] text-xs rounded-xl h-9"
            >
              Hủy Bỏ
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingShrinkAction) pendingShrinkAction();
                setPendingShrinkAction(null);
                setShrinkConfirmOpen(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl h-9"
            >
              Đồng Ý Thu Nhỏ
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSeatManagement;
