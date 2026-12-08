import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import SeatIncidentsPage from "./SeatIncidentsPage";
import { API_ENDPOINTS, apiCall } from "@/lib/api";

const state = vi.hoisted(() => ({ role: "staff", toast: vi.fn() }));
vi.mock("@/contexts/AppContext", () => ({ useAuth: () => ({ user: { role: state.role } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: state.toast }) }));
vi.mock("@/lib/api", async (original) => ({
  ...await original<typeof import("@/lib/api")>(), apiCall: vi.fn(),
}));
const api = vi.mocked(apiCall);
const issue = { id: 10, scope: "Seat", status: "Pending", description: "Gãy tay vịn", seat_codes: "A1", created_at: "2026-12-08 10:00:00" };
const seat = { hall_id: 1, hall_name: "Phòng 1", cinema_name: "Rạp thử", row_code: "A", seat_type_name: "Thường" };
const writes = () => api.mock.calls.filter(([, opts]) => opts?.method === "POST" || opts?.method === "PUT");
beforeEach(() => {
  state.role = "staff";
  api.mockReset().mockImplementation(async (url, opts) => {
    if (opts?.method === "POST" || opts?.method === "PUT") return { success: true };
    if (url === API_ENDPOINTS.SEAT_INCIDENT_OPTIONS) return { data: { seats: [
      { ...seat, id: 1, number: 1, status: "Active" }, { ...seat, id: 2, number: 2, status: "Broken" },
    ] } };
    if (url === API_ENDPOINTS.SEAT_INCIDENTS) return { data: { items: [issue] } };
    throw new Error("Unexpected URL " + url);
  });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
async function select(label: string, name: string) {
  fireEvent.keyDown(screen.getByRole("combobox", { name: label }), { key: "ArrowDown" });
  const option = await screen.findByRole("option", { name });
  fireEvent.keyDown(option, { key: "Enter" });
}
async function openAdminAction(name: string) {
  state.role = "admin";
  render(<SeatIncidentsPage />);
  const article = await screen.findByRole("article");
  fireEvent.click(within(article).getByRole("button", { name }));
  return within(await screen.findByRole("alertdialog"));
}
describe("Seat incident workflow", () => {
  it("locks out broken seats and requires confirmation before reporting", async () => {
    render(<SeatIncidentsPage />);
    await screen.findByText(issue.description);
    await select("Phòng chiếu", "Phòng 1");
    await select("Loại sự cố", "Ghế gãy / lỏng");
    fireEvent.click(screen.getByTitle("Chọn ghế A1 (Thường)"));
    expect(screen.getByTitle("A2 đang bị khóa")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Mô tả chi tiết"), { target: { value: issue.description } });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận và gửi admin" }));
    expect(writes()).toHaveLength(0);
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Gửi báo cáo" }));
    await waitFor(() => expect(writes()).toHaveLength(1));
    expect(writes()[0][0]).toBe(API_ENDPOINTS.SEAT_INCIDENTS);
    expect(JSON.parse(writes()[0][1]!.body as string)).toEqual({ hall_id: 1, scope: "Seat", seat_ids: [1], issue_type: "Ghế gãy / lỏng", description: issue.description });
  });
  it("shows the staff report without admin actions", async () => {
    render(<SeatIncidentsPage />);
    const article = within(await screen.findByRole("article"));
    expect(article.getByText(issue.description)).toBeVisible();
    expect(article.queryByRole("button")).toBeNull();
  });
  it("requires a nonblank rejection reason and submits it", async () => {
    const dialog = await openAdminAction("Từ chối");
    const reason = dialog.getByLabelText("Lý do từ chối (bắt buộc)");
    const confirm = dialog.getByRole("button", { name: "Xác nhận" });
    fireEvent.change(reason, { target: { value: "   " } });
    expect(confirm).toBeDisabled();
    expect(writes()).toHaveLength(0);
    fireEvent.change(reason, { target: { value: " Ghế hoạt động tốt " } });
    fireEvent.click(confirm);
    await waitFor(() => expect(writes()).toEqual([[API_ENDPOINTS.SEAT_INCIDENT_REJECT(10), { method: "PUT", body: JSON.stringify({ admin_note: "Ghế hoạt động tốt" }) }]]));
  });
  it("keeps seats locked only after the admin confirms the review action", async () => {
    const dialog = await openAdminAction("Xác nhận khóa");
    expect(dialog.getByText(/Các ghế tiếp tục bị khóa/)).toBeVisible();
    expect(writes()).toHaveLength(0);
    fireEvent.click(dialog.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(writes()).toEqual([[API_ENDPOINTS.SEAT_INCIDENT_CONFIRM(10), { method: "PUT", body: JSON.stringify({ admin_note: "" }) }]]));
  });
});
