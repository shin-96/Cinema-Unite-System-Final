import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  History,
  RefreshCcw,
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";
import { TicketService } from "@/services/ticket.service";
import { TicketScanHistoryItem } from "@/types/api";
import {
  InternalPageHeader,
  InternalPanel,
  InternalTable,
  InternalTableHeader,
  InternalTableRow,
  InternalTableCell,
  InternalStatusBadge,
} from "@/components/internal";
import * as XLSX from "xlsx";

const StaffScanHistory: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<TicketScanHistoryItem[]>([]);
  const [error, setError] = useState<string>("");
  const [filters, setFilters] = useState({
    booking_code: "",
    ticket_code_input: "",
    scanned_by_email: "",
    scan_result: "",
    date_from: "",
    date_to: "",
  });

  const fetchHistory = async (nextFilters = filters) => {
    try {
      setLoading(true);
      setError("");
      const res = await TicketService.getScanHistory(100, 0, nextFilters);
      setItems(res.data?.items || []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể tải lịch sử quét";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    void fetchHistory(filters);
  };

  const clearFilters = () => {
    const empty = {
      booking_code: "",
      ticket_code_input: "",
      scanned_by_email: "",
      scan_result: "",
      date_from: "",
      date_to: "",
    };
    setFilters(empty);
    void fetchHistory(empty);
  };

  const exportExcel = () => {
    if (items.length === 0) {
      return;
    }

    const exportRows = items.map((item) => ({
      ID: item.id ?? "",
      "Mã booking": item.booking_code || "N/A",
      "Mã quét": item.ticket_code_input || "",
      Phim: item.movie_title || "N/A",
      "Nhân viên": item.scanned_by_email || "N/A",
      "Kết quả": item.scan_result || "",
      "Thời gian quét": item.scanned_at
        ? new Date(item.scanned_at).toLocaleString("vi-VN")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 18 },
      { wch: 22 },
      { wch: 28 },
      { wch: 28 },
      { wch: 14 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "LichSuQuetVe");

    const exportDate = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `lich-su-quet-ve-${exportDate}.xlsx`);
  };

  return (
    <div className="space-y-6 text-[#1F2937]">
      {/* Top Header */}
      <InternalPageHeader
        title="Nhật Ký Quét Vé"
        subtitle="Toàn bộ lịch sử đối soát và duyệt vé vào cổng của nhân viên tại rạp"
        badge="Kiểm soát vé"
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={exportExcel}
              disabled={loading || items.length === 0}
              className="bg-[#2F9D72] hover:bg-[#258560] text-white font-semibold rounded-xl text-xs h-9 px-3.5 shadow-sm"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Xuất Excel ({items.length})
            </Button>

            <Button
              variant="outline"
              onClick={() => void fetchHistory(filters)}
              disabled={loading}
              className="border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#1F2937] rounded-xl text-xs h-9 px-3.5 shadow-sm"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-[#F97335]" />
              ) : (
                <RefreshCcw className="w-4 h-4 mr-1.5" />
              )}
              Làm mới
            </Button>
          </div>
        }
      />

      {/* Filter Panel */}
      <InternalPanel className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-[#667085] font-bold uppercase tracking-wider mb-1">
          <Filter className="w-3.5 h-3.5 text-[#F97335]" />
          <span>Bộ Lọc Dữ Liệu</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Input
            placeholder="Mã booking (VD: BK-9942)"
            value={filters.booking_code}
            onChange={(e) => handleFilterChange("booking_code", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] font-mono focus:border-[#F97335]"
          />

          <Input
            placeholder="Mã quét QR / barcode"
            value={filters.ticket_code_input}
            onChange={(e) => handleFilterChange("ticket_code_input", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] font-mono focus:border-[#F97335]"
          />

          <Input
            placeholder="Email nhân viên quét"
            value={filters.scanned_by_email}
            onChange={(e) => handleFilterChange("scanned_by_email", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl placeholder:text-[#98A2B3] focus:border-[#F97335]"
          />

          <Input
            type="date"
            value={filters.date_from}
            onChange={(e) => handleFilterChange("date_from", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl focus:border-[#F97335]"
          />

          <Input
            type="date"
            value={filters.date_to}
            onChange={(e) => handleFilterChange("date_to", e.target.value)}
            className="bg-white border-[#E3DED7] text-[#1F2937] text-xs h-9 rounded-xl focus:border-[#F97335]"
          />

          <select
            className="h-9 rounded-xl border border-[#E3DED7] bg-white px-3 py-1.5 text-xs text-[#1F2937] focus:outline-none focus:border-[#F97335]"
            value={filters.scan_result}
            onChange={(e) => handleFilterChange("scan_result", e.target.value)}
          >
            <option value="">Tất cả trạng thái kết quả</option>
            <option value="APPROVED">APPROVED (Đã duyệt thành công)</option>
          </select>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Button
            onClick={applyFilters}
            disabled={loading}
            size="sm"
            className="bg-[#F97335] hover:bg-[#EA580C] text-white text-xs rounded-xl font-semibold h-9 px-4 shadow-sm"
          >
            <Search className="w-3.5 h-3.5 mr-1.5" />
            Áp dụng lọc
          </Button>

          <Button
            variant="outline"
            onClick={clearFilters}
            disabled={loading}
            size="sm"
            className="border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#667085] text-xs rounded-xl h-9 px-4"
          >
            Đặt lại
          </Button>
        </div>
      </InternalPanel>

      {error && (
        <div className="rounded-xl border border-[#FDEDEF] bg-[#FDEDEF] px-4 py-3 text-xs text-[#D95464] flex items-center gap-2">
          <XCircle className="w-4 h-4 flex-shrink-0 text-[#D95464]" />
          <span>{error}</span>
        </div>
      )}

      {/* Data Table */}
      <InternalPanel className="p-0 overflow-hidden">
        <InternalTable>
          <InternalTableHeader
            columns={[
              { label: "ID", className: "w-16" },
              { label: "Mã Booking", className: "w-36" },
              { label: "Mã Quét Vào" },
              { label: "Tên Phim" },
              { label: "Nhân Viên Quét" },
              { label: "Kết Quả", align: "center", className: "w-36" },
              { label: "Thời Gian Quét", className: "w-44" },
            ]}
          />
          <tbody>
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-[#98A2B3]">
                  <History className="w-8 h-8 mx-auto mb-2 text-[#D4CEC6]" />
                  <p className="font-semibold text-[#667085]">Không có dữ liệu lịch sử quét nào</p>
                  <p className="text-[11px] text-[#98A2B3] mt-0.5">Thử thay đổi điều kiện lọc hoặc kiểm tra lại kết nối</p>
                </td>
              </tr>
            )}

            {items.map((item) => {
              const isApproved = item.scan_result === "APPROVED";
              return (
                <InternalTableRow key={item.id}>
                  <InternalTableCell className="font-mono text-[#98A2B3]">
                    #{item.id}
                  </InternalTableCell>
                  <InternalTableCell className="font-mono font-bold text-[#F97335]">
                    {item.booking_code || "N/A"}
                  </InternalTableCell>
                  <InternalTableCell className="font-mono text-[#1F2937]">
                    {item.ticket_code_input}
                  </InternalTableCell>
                  <InternalTableCell className="font-medium text-[#1F2937] max-w-[200px] truncate">
                    {item.movie_title || "N/A"}
                  </InternalTableCell>
                  <InternalTableCell className="text-[#667085] truncate max-w-[180px]">
                    {item.scanned_by_email || "N/A"}
                  </InternalTableCell>
                  <InternalTableCell align="center">
                    <InternalStatusBadge
                      status={isApproved ? "approved" : "rejected"}
                      label={item.scan_result || "N/A"}
                    />
                  </InternalTableCell>
                  <InternalTableCell className="font-mono text-[#667085] whitespace-nowrap">
                    {item.scanned_at ? new Date(item.scanned_at).toLocaleString("vi-VN") : "—"}
                  </InternalTableCell>
                </InternalTableRow>
              );
            })}
          </tbody>
        </InternalTable>
      </InternalPanel>
    </div>
  );
};

export default StaffScanHistory;
