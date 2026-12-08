import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SeatIncidentsPage from "./SeatIncidentsPage";
import { apiCall } from "@/lib/api";

vi.mock("@/lib/api", () => ({ apiCall: vi.fn() }));
vi.mock("@/contexts/AppContext", () => ({ useAuth: () => ({ user: { id: "3", role: "staff" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
const api = vi.mocked(apiCall);
const report = {
  id: 10, description: "Gãy tay vịn", status: "Pending", row_code: "A", number: 1,
  hall_name: "Phòng 1", cinema_name: "Rạp thử", reporter_email: "staff@test.local",
  created_at: "2026-09-26 10:00:00", affected_tickets: 2,
};
const clients: QueryClient[] = [];
function mount(admin = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  clients.push(client);
  return render(<QueryClientProvider client={client}><SeatIncidentsPage admin={admin} /></QueryClientProvider>);
}
const posts = () => api.mock.calls.filter(([, options]) => options?.method === "POST");

beforeEach(() => {
  api.mockReset();
  api.mockImplementation(async (url, options) => {
    if (options?.method === "POST") return { success: true, data: { id: 10 } };
    if (url.endsWith("/halls")) return { success: true, data: { halls: [{ id: 1, name: "Phòng 1", cinema_name: "Rạp thử", total_seats: 3, active_seats: 2 }] } };
    if (url.endsWith("/seats")) return { success: true, data: { seats: [
      { id: 1, row_code: "A", number: 1, status: "Active", incident_status: null },
      { id: 2, row_code: "A", number: 2, status: "Broken", incident_status: "Pending" },
    ] } };
    return { success: true, data: { reports: [report] } };
  });
});
afterEach(() => { cleanup(); clients.splice(0).forEach(client => client.clear()); });

describe("Seat incident workflow", () => {
  it("requires explicit confirmation before sending and disables locked seats", async () => {
    mount();
    await screen.findByRole("option", { name: "Rạp thử — Phòng 1" });
    fireEvent.change(screen.getByLabelText("Phòng chiếu"), { target: { value: "1" } });
    fireEvent.click(await screen.findByRole("button", { name: "Ghế A1" }));
    expect(screen.getByRole("button", { name: /Ghế A2/ })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Mô tả sự cố"), { target: { value: "Gãy tay vịn" } });
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra và gửi báo cáo" }));
    expect(posts()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận và gửi admin" }));
    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(JSON.parse(posts()[0][1]!.body as string)).toEqual({ seat_id: 1, description: "Gãy tay vịn", confirmed: true });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("keeps staff out of admin review actions", async () => {
    mount();
    await screen.findByText("Gãy tay vịn");
    expect(screen.queryByRole("button", { name: "Duyệt và khóa ghế" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Từ chối báo cáo" })).not.toBeInTheDocument();
  });

  it("shows affected tickets and requires a rejection reason", async () => {
    mount(true);
    fireEvent.click(await screen.findByRole("button", { name: "Từ chối báo cáo" }));
    expect(screen.getByText(/Có 2 vé đã bán/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Xác nhận" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Lý do từ chối (bắt buộc)"), { target: { value: "Đã kiểm tra, ghế sử dụng bình thường" } });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(posts()[0][0]).toMatch(/\/10\/review$/);
    expect(JSON.parse(posts()[0][1]!.body as string).action).toBe("reject");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("confirms the capacity reduction before approval", async () => {
    mount(true);
    fireEvent.click(await screen.findByRole("button", { name: "Duyệt và khóa ghế" }));
    expect(screen.getByText(/giảm sức chứa phòng đúng 1 ghế/)).toBeInTheDocument();
    expect(posts()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(posts()).toHaveLength(1));
    expect(JSON.parse(posts()[0][1]!.body as string)).toEqual({ action: "approve", note: "" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
