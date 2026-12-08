import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import fixture from "@/test/fixtures/scanner-qr.json";
import StaffScanner from "./StaffScanner";

vi.mock("@/components/staff/TicketChecker", () => ({ default: ({ scannedCode }: { scannedCode: string }) => <output data-testid="detected-code">{scannedCode}</output> }));
vi.mock("@/components/internal", () => ({ InternalPageHeader: ({ actions }: { actions: React.ReactNode }) => <div>{actions}</div> }));

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("camera QR scanning", () => {
  it("decodes a real QR camera frame, falls back from a broken native detector, and releases the camera", async () => {
    vi.useFakeTimers();
    const stop = vi.fn();
    const stream = { getTracks: () => [{ stop }] };
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) } });
    vi.stubGlobal("BarcodeDetector", class { detect = vi.fn().mockRejectedValue(new Error("QR unsupported")); });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "readyState", "get").mockReturnValue(4);
    vi.spyOn(HTMLVideoElement.prototype, "videoWidth", "get").mockReturnValue(640);
    vi.spyOn(HTMLVideoElement.prototype, "videoHeight", "get").mockReturnValue(640);
    const pixels = new Uint8ClampedArray(640 * 640 * 4).fill(255);
    const scale = Math.floor(640 / fixture.rows.length);
    const offset = Math.floor((640 - fixture.rows.length * scale) / 2);
    fixture.rows.forEach((row, y) => row.forEach((black, x) => {
      if (!black) return;
      for (let yy = 0; yy < scale; yy++) for (let xx = 0; xx < scale; xx++) {
        const i = ((offset + y * scale + yy) * 640 + offset + x * scale + xx) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
    }));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage: vi.fn(), getImageData: () => ({ data: pixels }) } as unknown as CanvasRenderingContext2D);
    const view = render(<StaffScanner />);
    await act(async () => { await Promise.resolve(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(800); });
    expect(screen.getByTestId("detected-code")).toHaveTextContent(fixture.code);
    view.unmount();
    expect(stop).toHaveBeenCalled();
  });
});
