import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Armchair,
  Building2,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AppContext";
import { API_ENDPOINTS, apiCall } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { InternalPageHeader, InternalStatusBadge } from "@/components/internal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { cn } from "@/lib/utils";

type IncidentStatus = "Pending" | "Confirmed" | "Rejected" | "Resolved";

interface SeatOption {
  id: number;
  cinema_id: number;
  cinema_name: string;
  hall_id: number;
  hall_name: string;
  row_code: string;
  number: number;
  status: "Active" | "Broken" | "Inactive";
  seat_type_id: number;
  seat_type_name: string;
}

interface SeatIncident {
  id: number;
  seat_id?: number | null;
  scope: "Seat" | "Hall";
  seat_codes?: string | null;
  seat_ids?: string | null;
  issue_type: string;
  description: string;
  status: IncidentStatus;
  admin_note?: string | null;
  hall_name: string;
  cinema_name: string;
  reporter_name: string;
  reviewer_name?: string | null;
  resolver_name?: string | null;
  created_at: string;
  reviewed_at?: string | null;
  resolved_at?: string | null;
}

interface IncidentStats {
  pending: number;
  confirmed: number;
  resolved: number;
  rejected: number;
}

const ISSUE_TYPES = [
  { value: "Ghế gãy / lỏng", label: "Ghế gãy / lỏng", scope: "Seat" },
  { value: "Cơ cấu ngả hỏng", label: "Cơ cấu ngả hỏng", scope: "Seat" },
  { value: "Rách đệm / bẩn", label: "Rách đệm / bẩn", scope: "Seat" },
  { value: "Khay để ly hỏng", label: "Khay để ly hỏng", scope: "Seat" },
  { value: "Ghế đôi gặp sự cố", label: "Ghế đôi gặp sự cố", scope: "Seat" },
  { value: "Khác về ghế", label: "Khác về ghế", scope: "Seat" },
  { value: "Màn hình chiếu", label: "Màn hình chiếu", scope: "Hall" },
  { value: "Âm thanh phòng chiếu", label: "Âm thanh phòng chiếu", scope: "Hall" },
  { value: "Điều hòa / thông gió", label: "Điều hòa / thông gió", scope: "Hall" },
  { value: "Đèn phòng chiếu", label: "Đèn phòng chiếu", scope: "Hall" },
  { value: "Vệ sinh / cơ sở vật chất", label: "Vệ sinh / cơ sở vật chất", scope: "Hall" },
  { value: "Khác trong phòng", label: "Khác trong phòng", scope: "Hall" },
] as const;

const statusMeta: Record<IncidentStatus, { label: string; variant: "warning" | "danger" | "success" | "neutral" }> = {
  Pending: { label: "Chờ admin xác nhận", variant: "warning" },
  Confirmed: { label: "Đang sửa chữa", variant: "danger" },
  Resolved: { label: "Đã hoạt động lại", variant: "success" },
  Rejected: { label: "Đã từ chối", variant: "neutral" },
};

const formatTime = (value?: string | null) => {
  if (!value) return "-";
  return new Date(value.replace(" ", "T")).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const SeatIncidentsPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.role === "admin";
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [incidents, setIncidents] = useState<SeatIncident[]>([]);
  const [stats, setStats] = useState<IncidentStats>({ pending: 0, confirmed: 0, resolved: 0, rejected: 0 });
  const [seats, setSeats] = useState<SeatOption[]>([]);
  const [hallId, setHallId] = useState("");
  const [selectedSeatIds, setSelectedSeatIds] = useState<Set<number>>(new Set());
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | IncidentStatus>("All");
  const [confirmReportOpen, setConfirmReportOpen] = useState(false);
  const [adminAction, setAdminAction] = useState<{ incident: SeatIncident; action: "confirm" | "reject" | "resolve" } | null>(null);
  const [adminNote, setAdminNote] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [incidentRes, optionRes] = await Promise.all([
        apiCall<{ success: boolean; data: { items: SeatIncident[]; stats: IncidentStats } }>(API_ENDPOINTS.SEAT_INCIDENTS),
        !isAdmin
          ? apiCall<{ success: boolean; data: { seats: SeatOption[] } }>(API_ENDPOINTS.SEAT_INCIDENT_OPTIONS)
          : Promise.resolve(null),
      ]);
      setIncidents(incidentRes.data?.items || []);
      setStats(incidentRes.data?.stats || { pending: 0, confirmed: 0, resolved: 0, rejected: 0 });
      if (optionRes) setSeats(optionRes.data?.seats || []);
    } catch (error) {
      toast({
        title: "Không tải được dữ liệu sự cố",
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [isAdmin, toast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const halls = useMemo(() => {
    const unique = new Map<number, Pick<SeatOption, "hall_id" | "hall_name" | "cinema_name">>();
    seats.forEach((seat) => unique.set(seat.hall_id, seat));
    return Array.from(unique.values());
  }, [seats]);

  const hallSeats = useMemo(() => seats.filter((seat) => String(seat.hall_id) === hallId), [hallId, seats]);

  const groupedSeats = useMemo(() => {
    return hallSeats.reduce<Record<string, SeatOption[]>>((groups, seat) => {
      (groups[seat.row_code] ||= []).push(seat);
      return groups;
    }, {});
  }, [hallSeats]);

  const selectedSeats = useMemo(() => seats.filter((seat) => selectedSeatIds.has(seat.id)), [seats, selectedSeatIds]);
  const selectedIssue = ISSUE_TYPES.find((item) => item.value === issueType);
  const isSeatIssue = selectedIssue?.scope !== "Hall";
  const visibleIncidents = statusFilter === "All" ? incidents : incidents.filter((item) => item.status === statusFilter);

  const validateReport = () => {
    if (!hallId || !issueType || (isSeatIssue && selectedSeatIds.size === 0) || description.trim().length < 5) {
      toast({
        title: "Chưa đủ thông tin",
        description: isSeatIssue
          ? "Chọn phòng, ít nhất một ghế, loại sự cố và nhập mô tả ít nhất 5 ký tự."
          : "Chọn phòng, loại sự cố và nhập mô tả ít nhất 5 ký tự.",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const submitReport = async () => {
    try {
      setSubmitting(true);
      await apiCall(API_ENDPOINTS.SEAT_INCIDENTS, {
        method: "POST",
        body: JSON.stringify({
          hall_id: Number(hallId),
          scope: selectedIssue?.scope || "Seat",
          seat_ids: isSeatIssue ? Array.from(selectedSeatIds) : [],
          issue_type: issueType,
          description: description.trim(),
        }),
      });
      toast({
        title: "Đã gửi báo cáo",
        description: isSeatIssue ? "Các ghế đã được khóa tạm thời trong khi chờ admin xác nhận." : "Sự cố phòng chiếu đã được gửi tới admin.",
      });
      setConfirmReportOpen(false);
      setSelectedSeatIds(new Set());
      setIssueType("");
      setDescription("");
      await loadData();
    } catch (error) {
      toast({ title: "Gửi báo cáo thất bại", description: error instanceof Error ? error.message : "Vui lòng thử lại.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const runAdminAction = async () => {
    if (!adminAction || (adminAction.action === "reject" && !adminNote.trim())) return;
    const endpoints = {
      confirm: API_ENDPOINTS.SEAT_INCIDENT_CONFIRM,
      reject: API_ENDPOINTS.SEAT_INCIDENT_REJECT,
      resolve: API_ENDPOINTS.SEAT_INCIDENT_RESOLVE,
    };
    try {
      setSubmitting(true);
      await apiCall(endpoints[adminAction.action](adminAction.incident.id), {
        method: "PUT",
        body: JSON.stringify({ admin_note: adminNote.trim() }),
      });
      const messages = adminAction.incident.scope === "Hall" ? {
        confirm: "Sự cố phòng chiếu đã được chuyển sang đang xử lý.",
        reject: "Báo cáo sự cố phòng chiếu đã bị từ chối.",
        resolve: "Sự cố phòng chiếu đã được xác nhận xử lý xong.",
      } : {
        confirm: "Các ghế đã được khóa chính thức để sửa chữa.",
        reject: "Báo cáo đã bị từ chối và trạng thái ghế đã được khôi phục.",
        resolve: "Các ghế đã được khôi phục về trạng thái ban đầu.",
      };
      toast({ title: "Đã cập nhật", description: messages[adminAction.action] });
      setAdminAction(null);
      setAdminNote("");
      await loadData();
    } catch (error) {
      toast({ title: "Cập nhật thất bại", description: error instanceof Error ? error.message : "Vui lòng thử lại.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <InternalPageHeader
        badgeText={isAdmin ? "Kiểm soát vận hành" : "Báo cáo thiết bị"}
        badgeIcon={isAdmin ? <ShieldCheck className="w-3.5 h-3.5 text-[#F97335]" /> : <Wrench className="w-3.5 h-3.5 text-[#F97335]" />}
        title={isAdmin ? "Sự cố ghế & phòng chiếu" : "Báo cáo sự cố"}
        subtitle={isAdmin ? "Xác nhận xử lý và đưa ghế hoạt động lại sau sửa chữa" : `Báo cáo sự cố ghế hoặc thiết bị tại ${user?.cinema_name || "rạp đang trực"}`}
        actions={
          <Button variant="outline" onClick={() => void loadData()} disabled={loading} className="gap-2">
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} /> Làm mới
          </Button>
        }
      />

      {!isAdmin && (
        <section className="bg-white border border-[#E1E5EA] rounded-lg p-5 space-y-5 shadow-sm">
          <div className="flex items-start gap-3 border-b border-[#E8EBEF] pb-4">
            <div className="w-9 h-9 rounded-lg bg-[#FFF0E7] text-[#F56A2A] flex items-center justify-center shrink-0">
              <Armchair className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-[#172033]">Vị trí và loại sự cố</h2>
              <p className="text-sm text-[#667085] mt-0.5">Chỉ các sự cố liên quan đến ghế mới yêu cầu chọn vị trí ghế.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phòng chiếu</Label>
              <Select value={hallId} onValueChange={(value) => { setHallId(value); setSelectedSeatIds(new Set()); }}>
                <SelectTrigger aria-label="Phòng chiếu"><SelectValue placeholder="Chọn phòng chiếu" /></SelectTrigger>
                <SelectContent>
                  {halls.map((hall) => <SelectItem key={hall.hall_id} value={String(hall.hall_id)}>{hall.hall_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Loại sự cố</Label>
              <Select value={issueType} onValueChange={(value) => {
                setIssueType(value);
                if (ISSUE_TYPES.find((item) => item.value === value)?.scope === "Hall") setSelectedSeatIds(new Set());
              }}>
                <SelectTrigger aria-label="Loại sự cố"><SelectValue placeholder="Chọn loại sự cố" /></SelectTrigger>
                <SelectContent>
                  <div className="px-2 py-1.5 text-xs font-semibold text-[#667085]">Liên quan đến ghế</div>
                  {ISSUE_TYPES.filter((item) => item.scope === "Seat").map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  <div className="mt-1 border-t border-[#E2E6EA] px-2 pt-2 pb-1.5 text-xs font-semibold text-[#667085]">Thiết bị / phòng chiếu</div>
                  {ISSUE_TYPES.filter((item) => item.scope === "Hall").map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {hallId && isSeatIssue && (
            <div className="rounded-lg bg-[#F7F8FA] border border-[#E1E5EA] p-4 overflow-x-auto">
              <div className="min-w-max space-y-2">
                <div className="w-2/3 mx-auto h-1.5 rounded-full bg-[#CBD2DA] mb-5" />
                {Object.entries(groupedSeats).map(([row, rowSeats]) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-6 text-xs font-bold text-[#667085] text-center">{row}</span>
                    <div className="flex gap-1.5">
                      {rowSeats.map((seat) => {
                        const active = selectedSeatIds.has(seat.id);
                        const disabled = seat.status !== "Active";
                        const inactive = seat.status === "Inactive";
                        const seatColors = seat.seat_type_id === 3
                          ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                          : seat.seat_type_id === 2
                            ? "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                            : "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100";
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            disabled={disabled}
                            title={inactive ? `Ô trống ${row}${seat.number}` : disabled ? `${row}${seat.number} đang bị khóa` : `Chọn ghế ${row}${seat.number} (${seat.seat_type_name})`}
                            onClick={() => setSelectedSeatIds((current) => {
                              const next = new Set(current);
                              if (next.has(seat.id)) next.delete(seat.id); else next.add(seat.id);
                              return next;
                            })}
                            className={cn(
                              "w-9 h-9 rounded-md border text-xs font-bold transition-colors",
                              active && "bg-[#F56A2A] border-[#F56A2A] text-white",
                              !active && !disabled && seatColors,
                              disabled && !inactive && "bg-transparent border-dashed border-[#C9D0D8] text-transparent cursor-not-allowed",
                              inactive && "bg-transparent border-transparent text-transparent cursor-default",
                            )}
                          >
                            {inactive ? "" : seat.number}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 mt-5 text-xs text-[#667085]">
                <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-blue-50 border border-blue-200" /> Ghế thường</span>
                <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-amber-50 border border-amber-300" /> Ghế VIP</span>
                <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-rose-50 border border-rose-200" /> Ghế đôi</span>
                <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-[#F56A2A]" /> Đang chọn</span>
                <span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm bg-transparent border border-dashed border-[#C9D0D8]" /> Đã khóa / ghế trống</span>
              </div>
              {selectedSeatIds.size > 0 && <p className="mt-4 text-sm font-semibold text-[#344054]">Đã chọn {selectedSeatIds.size} ghế: {selectedSeats.map((seat) => `${seat.row_code}${seat.number}`).join(", ")}</p>}
            </div>
          )}

          {hallId && !isSeatIssue && (
            <div className="rounded-lg border border-[#B8D8CC] bg-[#F2FAF7] px-4 py-3 text-sm text-[#286B53]">
              Sự cố này áp dụng cho cả phòng chiếu, không cần chọn ghế.
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="incident-description">Mô tả chi tiết</Label>
            <Textarea id="incident-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} placeholder="Ví dụ: tựa lưng ghế bị lỏng, nghiêng sang bên phải..." />
            <div className="flex justify-between gap-3 text-xs text-[#98A2B3]"><span>Ghi rõ biểu hiện để đội sửa chữa xử lý nhanh hơn.</span><span>{description.length}/1000</span></div>
          </div>

          <div className="flex justify-end">
            <Button className="gap-2 bg-[#F56A2A] hover:bg-[#D95B22]" onClick={() => { if (validateReport()) setConfirmReportOpen(true); }}>
              <Send className="w-4 h-4" /> Xác nhận và gửi admin
            </Button>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ["Pending", "Chờ xác nhận", stats.pending, Clock3, "text-[#C36A1D] bg-[#FFF0E7]"],
            ["Confirmed", "Đang sửa", stats.confirmed, Wrench, "text-[#C95461] bg-[#FDEDEF]"],
            ["Resolved", "Đã sửa xong", stats.resolved, CheckCircle2, "text-[#348B6A] bg-[#EAF6F1]"],
            ["Rejected", "Từ chối", stats.rejected, XCircle, "text-[#667085] bg-[#F1F3F5]"],
          ].map(([status, label, value, Icon, colors]) => (
            <button key={String(status)} type="button" onClick={() => setStatusFilter(statusFilter === status ? "All" : status as IncidentStatus)} className={cn("bg-white border rounded-lg p-4 text-left transition-colors", statusFilter === status ? "border-[#F56A2A]" : "border-[#E1E5EA] hover:border-[#C9D0D8]") }>
              <div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#667085]">{label as string}</span><span className={cn("w-8 h-8 rounded-lg flex items-center justify-center", colors as string)}>{React.createElement(Icon as React.ElementType, { className: "w-4 h-4" })}</span></div>
              <p className="text-2xl font-bold text-[#172033] mt-2">{value as number}</p>
            </button>
          ))}
        </div>

        <div className="bg-white border border-[#E1E5EA] rounded-lg overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-[#E8EBEF] flex items-center justify-between gap-3">
            <div><h2 className="font-bold text-[#172033]">{isAdmin ? "Hàng đợi xử lý sự cố" : "Báo cáo của tôi"}</h2><p className="text-xs text-[#667085] mt-0.5">{statusFilter === "All" ? "Tất cả trạng thái" : statusMeta[statusFilter].label}</p></div>
            {statusFilter !== "All" && <Button variant="ghost" size="sm" onClick={() => setStatusFilter("All")}>Xóa lọc</Button>}
          </div>

          {loading ? (
            <div className="h-44 flex items-center justify-center text-[#667085]"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Đang tải...</div>
          ) : visibleIncidents.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-center px-4"><CheckCircle2 className="w-8 h-8 text-[#98A2B3] mb-2" /><p className="font-semibold text-[#344054]">Không có sự cố trong nhóm này</p></div>
          ) : (
            <div className="divide-y divide-[#E8EBEF]">
              {visibleIncidents.map((incident) => (
                <article key={incident.id} className="p-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#172033]">
                        {incident.scope === "Hall" ? "Sự cố phòng chiếu" : `Ghế ${incident.seat_codes || "-"}`}
                      </span>
                      <span className="text-sm text-[#667085] flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {incident.cinema_name} · {incident.hall_name}</span>
                      <InternalStatusBadge variant={statusMeta[incident.status].variant}>{statusMeta[incident.status].label}</InternalStatusBadge>
                    </div>
                    <p className="text-sm font-semibold text-[#344054] mt-3">{incident.issue_type}</p>
                    <p className="text-sm text-[#667085] mt-1 whitespace-pre-wrap">{incident.description}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#98A2B3] mt-3">
                      <span>Báo bởi {incident.reporter_name}</span><span>{formatTime(incident.created_at)}</span>
                      {incident.admin_note && <span className="w-full text-[#667085]">Ghi chú admin: {incident.admin_note}</span>}
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-2 lg:self-center">
                      {incident.status === "Pending" && <>
                        <Button variant="outline" className="gap-1.5 text-[#C95461]" onClick={() => setAdminAction({ incident, action: "reject" })}><XCircle className="w-4 h-4" /> Từ chối</Button>
                        <Button className="gap-1.5 bg-[#F56A2A] hover:bg-[#D95B22]" onClick={() => setAdminAction({ incident, action: "confirm" })}><ShieldCheck className="w-4 h-4" /> Xác nhận khóa</Button>
                      </>}
                      {incident.status === "Confirmed" && <Button className="gap-1.5 bg-[#348B6A] hover:bg-[#287457]" onClick={() => setAdminAction({ incident, action: "resolve" })}><CheckCircle2 className="w-4 h-4" /> Xác nhận đã sửa</Button>}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <AlertDialog open={confirmReportOpen} onOpenChange={setConfirmReportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isSeatIssue ? "Xác nhận báo ghế hỏng?" : "Xác nhận báo sự cố phòng chiếu?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isSeatIssue
                ? `${selectedSeatIds.size} ghế (${selectedSeats.map((seat) => `${seat.row_code}${seat.number}`).join(", ")}) sẽ bị khóa tạm thời ngay khi gửi.`
                : `Sự cố tại ${halls.find((hall) => String(hall.hall_id) === hallId)?.hall_name || "phòng đã chọn"} sẽ được gửi tới admin mà không khóa ghế.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel disabled={submitting}>Kiểm tra lại</AlertDialogCancel><AlertDialogAction disabled={submitting} onClick={(event) => { event.preventDefault(); void submitReport(); }} className="bg-[#F56A2A] hover:bg-[#D95B22]">{submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />} Gửi báo cáo</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!adminAction} onOpenChange={(open) => { if (!open) { setAdminAction(null); setAdminNote(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{adminAction?.action === "confirm" ? "Xác nhận xử lý sự cố?" : adminAction?.action === "resolve" ? "Xác nhận đã sửa xong?" : "Từ chối báo cáo?"}</AlertDialogTitle><AlertDialogDescription>{adminAction?.incident.scope === "Hall" ? "Cập nhật trạng thái xử lý cho sự cố phòng chiếu này." : adminAction?.action === "confirm" ? "Các ghế tiếp tục bị khóa cho đến khi admin xác nhận sửa xong." : adminAction?.action === "resolve" ? "Các ghế sẽ được khôi phục đúng trạng thái trước khi báo cáo." : "Các ghế sẽ được khôi phục vì báo cáo không hợp lệ."}</AlertDialogDescription></AlertDialogHeader>
          <div className="space-y-2"><Label htmlFor="admin-note">{adminAction?.action === "reject" ? "Lý do từ chối (bắt buộc)" : "Ghi chú xử lý"}</Label><Textarea id="admin-note" value={adminNote} onChange={(event) => setAdminNote(event.target.value)} placeholder="Thông tin kiểm tra hoặc sửa chữa..." /></div>
          <AlertDialogFooter><AlertDialogCancel disabled={submitting}>Hủy</AlertDialogCancel><AlertDialogAction disabled={submitting || (adminAction?.action === "reject" && !adminNote.trim())} onClick={(event) => { event.preventDefault(); void runAdminAction(); }} className={adminAction?.action === "reject" ? "bg-[#C95461] hover:bg-[#A84250]" : adminAction?.action === "resolve" ? "bg-[#348B6A] hover:bg-[#287457]" : "bg-[#F56A2A] hover:bg-[#D95B22]"}>{submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />} Xác nhận</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SeatIncidentsPage;
