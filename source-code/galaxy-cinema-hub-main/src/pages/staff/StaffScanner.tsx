import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, CameraOff, AlertTriangle, QrCode, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TicketChecker from "@/components/staff/TicketChecker";
import { InternalPageHeader } from "@/components/internal";
import jsQR from "jsqr";

type BarcodeDetectorInstance = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

type WindowWithBarcodeDetector = Window & {
  BarcodeDetector?: new (options: { formats: string[] }) => BarcodeDetectorInstance;
};

const StaffScanner: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraGenerationRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<number | null>(null);
  const detectorRef = useRef<BarcodeDetectorInstance | null>(null);
  const checkingFrameRef = useRef(false);
  const lastScannedAtRef = useRef<number>(0);
  const lastScannedCodeRef = useRef<string>("");

  const [cameraStarted, setCameraStarted] = useState(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [isPermissionDenied, setIsPermissionDenied] = useState(false);
  const [scannedCode, setScannedCode] = useState("");
  const [autoCheckSignal, setAutoCheckSignal] = useState(0);
  const [scannedHistory, setScannedHistory] = useState<string[]>([]);

  const hasBarcodeDetector = useMemo(() => {
    const win = window as WindowWithBarcodeDetector;
    return typeof win.BarcodeDetector === "function";
  }, []);

  const stopScannerLoop = useCallback(() => {
    if (scanIntervalRef.current !== null) {
      window.clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    cameraGenerationRef.current++;
    stopScannerLoop();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraStarted(false);
  }, [stopScannerLoop]);

  const onQrDetected = useCallback((code: string) => {
    const now = Date.now();

    if (now - lastScannedAtRef.current < 1200 && code === lastScannedCodeRef.current) {
      return;
    }

    lastScannedAtRef.current = now;
    lastScannedCodeRef.current = code;

    setScannedCode(code);
    setAutoCheckSignal((prev) => prev + 1);
    setScannedHistory((prev) => {
      const next = [code, ...prev.filter((item) => item !== code)];
      return next.slice(0, 5);
    });
  }, []);

  const startScannerLoop = useCallback(() => {
    stopScannerLoop();

    scanIntervalRef.current = window.setInterval(async () => {
      const video = videoRef.current;
      if (!video) return;
      if (video.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA) return;
      if (checkingFrameRef.current) return;

      checkingFrameRef.current = true;
      try {
        if (detectorRef.current) {
          const results = await detectorRef.current.detect(video);
          if (results.length > 0) {
            const raw = results[0].rawValue?.trim();
            if (raw) {
              onQrDetected(raw);
            }
          }
        } else {
          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;

          const targetWidth = 640;
          const ratio = video.videoHeight > 0 ? video.videoHeight / video.videoWidth : 0.75;
          const targetHeight = Math.max(1, Math.round(targetWidth * ratio));

          canvas.width = targetWidth;
          canvas.height = targetHeight;
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

          const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
          const qr = jsQR(imageData.data, targetWidth, targetHeight, {
            inversionAttempts: "attemptBoth",
          });

          if (qr?.data?.trim()) {
            onQrDetected(qr.data.trim());
          }
        }
      } catch {
        // Some browsers expose BarcodeDetector but cannot decode QR frames.
        // Fall back to jsQR on the next frame instead of silently failing forever.
        detectorRef.current = null;
      } finally {
        checkingFrameRef.current = false;
      }
    }, 350);
  }, [onQrDetected, stopScannerLoop]);

  const startCamera = useCallback(async () => {
    stopCamera();
    const generation = ++cameraGenerationRef.current;
    setCameraError("");
    setIsPermissionDenied(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (generation !== cameraGenerationRef.current || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      await video.play();

      if (generation !== cameraGenerationRef.current) return;
      setCameraStarted(true);

      if (hasBarcodeDetector) {
        const win = window as WindowWithBarcodeDetector;
        try {
          detectorRef.current = new win.BarcodeDetector!({ formats: ["qr_code"] });
        } catch {
          detectorRef.current = null;
        }
        startScannerLoop();
        return;
      }

      detectorRef.current = null;
      startScannerLoop();
    } catch (error) {
      if (generation !== cameraGenerationRef.current) return;
      const err = error as Error;
      const isDenied =
        err?.name === "NotAllowedError" ||
        err?.name === "PermissionDeniedError" ||
        err?.message?.toLowerCase().includes("denied") ||
        err?.message?.toLowerCase().includes("permission");

      if (isDenied) {
        setIsPermissionDenied(true);
        setCameraError("Trình duyệt chưa được cấp quyền sử dụng camera.");
      } else {
        setIsPermissionDenied(false);
        setCameraError(
          err?.message || "Không thể truy cập camera. Vui lòng thử lại."
        );
      }
      stopCamera();
    }
  }, [hasBarcodeDetector, startScannerLoop, stopCamera]);

  const decodeQrFromFile = useCallback(async (file: File) => {
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const targetWidth = 1200;
      const ratio = bitmap.height / bitmap.width;
      const targetHeight = Math.max(1, Math.round(targetWidth * ratio));

      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

      const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
      const qr = jsQR(imageData.data, targetWidth, targetHeight, {
        inversionAttempts: "attemptBoth",
      });

      if (qr?.data?.trim()) {
        onQrDetected(qr.data.trim());
        return;
      }

      setCameraError("Không đọc được QR từ ảnh. Hãy dùng ảnh nét hơn hoặc chụp sát QR.");
    } catch (error) {
      console.error("decodeQrFromFile error:", error);
      setCameraError("Không thể xử lý ảnh QR đã tải lên.");
    }
  }, [onQrDetected]);

  useEffect(() => {
    void startCamera();

    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <InternalPageHeader
        badgeText="Quét vé"
        badgeIcon={<QrCode className="w-3.5 h-3.5 text-[#F97335]" />}
        title="Quét vé kiểm soát cổng"
        subtitle="Hướng camera vào mã QR vé điện tử hoặc tải ảnh mã QR để đối soát thông tin vé"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  void decodeQrFromFile(file);
                }
                e.currentTarget.value = "";
              }}
            />
            <canvas ref={canvasRef} className="hidden" />

            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="border-[#E3DED7] bg-white hover:bg-[#F6F4F1] text-[#1F2937] rounded-xl text-xs h-10 px-4 font-semibold shadow-sm"
            >
              <QrCode className="w-4 h-4 mr-1.5 text-[#F97335]" />
              Tải ảnh QR
            </Button>

            {cameraStarted ? (
              <Button
                variant="outline"
                size="sm"
                onClick={stopCamera}
                className="border-[#FDEDEF] bg-[#FDEDEF] hover:bg-[#FCD8DC] text-[#D95464] rounded-xl text-xs h-10 px-4 font-semibold"
              >
                <CameraOff className="w-4 h-4 mr-1.5" />
                Tắt camera
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => void startCamera()}
                className="bg-[#F97335] hover:bg-[#EA580C] text-white font-semibold rounded-xl text-xs h-10 px-5 shadow-sm"
              >
                <Camera className="w-4 h-4 mr-1.5" />
                Mở camera
              </Button>
            )}
          </div>
        }
      />

      {/* 2-Column Responsive Layout: Camera Viewfinder (Left 5) & Ticket Verification (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Viewfinder & Quick Scans */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-[#E2E6EA] rounded-xl overflow-hidden bg-white shadow-xs p-4">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="text-[#667085] flex items-center gap-1.5 font-semibold">
                <span className={cameraStarted ? "w-2 h-2 rounded-full bg-[#348B6A] animate-pulse" : "w-2 h-2 rounded-full bg-[#98A2B3]"} />
                {cameraStarted ? "Camera đang quét" : "Camera tắt"}
              </span>
              <span className="text-[11px] font-mono text-[#98A2B3]">720p • Tự động</span>
            </div>

            {/* Viewfinder HUD - ONLY this video viewfinder has a dark background */}
            <div className="relative rounded-xl overflow-hidden border border-[#D2D8DE] bg-[#0B1220] aspect-[4/3] flex items-center justify-center shadow-inner">
              <video
                ref={videoRef}
                className={`w-full h-full object-cover transition-opacity duration-200 ${cameraStarted ? "opacity-100" : "opacity-0"}`}
                muted
                autoPlay
              />

              {!cameraStarted && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#98A2B3] p-6 text-center">
                  <div className="w-12 h-12 rounded-[12px] bg-[#1F2937] flex items-center justify-center mb-3 text-[#F97335]">
                    <Camera className="w-6 h-6" />
                  </div>
                  {isPermissionDenied ? (
                    <>
                      <p className="text-sm font-semibold text-white">
                        Trình duyệt chưa được cấp quyền sử dụng camera.
                      </p>
                      <p className="text-xs text-[#D4CEC6] mt-1 max-w-xs">
                        Cấp quyền camera trong trình duyệt rồi thử lại.
                      </p>
                      <Button
                        size="sm"
                        onClick={() => void startCamera()}
                        className="mt-4 bg-[#F97335] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg h-9 px-4"
                      >
                        Thử lại
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-white">Camera hiện chưa bật</p>
                      <p className="text-xs text-[#98A2B3] mt-1 max-w-xs">
                        Nhấn "Mở camera" hoặc cấp quyền cho trình duyệt để bắt đầu quét tự động
                      </p>
                      <Button
                        size="sm"
                        onClick={() => void startCamera()}
                        className="mt-4 bg-[#F97335] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg h-9 px-4"
                      >
                        Bật camera ngay
                      </Button>
                    </>
                  )}
                </div>
              )}

              {/* Target Reticles */}
              {cameraStarted && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-[70%] h-[70%] rounded-[12px] border-2 border-[#F97335]/70 relative shadow-[0_0_20px_rgba(249,115,53,0.25)]">
                    <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-[#F97335] rounded-tl" />
                    <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-[#F97335] rounded-tr" />
                    <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-[#F97335] rounded-bl" />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-[#F97335] rounded-br" />

                    <div
                      className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#F97335] to-transparent shadow-[0_0_8px_#F97335]"
                      style={{
                        animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Error or Warning Notice */}
            {cameraError && (
              <div
                className={`mt-3 rounded-[10px] p-3 text-xs flex items-start gap-2.5 ${
                  isPermissionDenied
                    ? "border border-[#FDEDEF] bg-[#FDEDEF] text-[#D95464]"
                    : "border border-[#FFF9EB] bg-[#FFF9EB] text-[#B45309]"
                }`}
              >
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{cameraError}</p>
                  {isPermissionDenied && (
                    <p className="mt-0.5 text-[11px] text-[#667085]">
                      Cấp quyền camera trong trình duyệt rồi thử lại.
                    </p>
                  )}
                </div>
                {isPermissionDenied && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void startCamera()}
                    className="h-7 px-2.5 text-[11px] border-[#D95464]/30 bg-white hover:bg-[#FDEDEF] text-[#D95464] shrink-0 font-semibold"
                  >
                    Thử lại
                  </Button>
                )}
              </div>
            )}

            {/* Scanned result chip */}
            {scannedCode && (
              <div className="mt-3 rounded-[10px] border border-[#A7F3D0] bg-[#EAF8F2] text-[#2F9D72] px-3.5 py-2 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 text-[#2F9D72]" />
                  <span className="font-mono truncate font-bold text-[#1F2937]">Mã vừa quét: {scannedCode}</span>
                </div>
                <span className="px-2 py-0.5 rounded-[6px] bg-[#2F9D72]/15 text-[10px] font-bold text-[#2F9D72]">
                  ĐÃ GỬI ĐỐI SOÁT
                </span>
              </div>
            )}
          </div>

          {/* Quick Scan History */}
          {scannedHistory.length > 0 && (
            <div className="border border-[#E3DED7] rounded-[14px] p-4 bg-white shadow-sm">
              <span className="text-xs font-semibold text-[#667085] uppercase tracking-wider block mb-2.5">
                Mã đã quét gần đây ({scannedHistory.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {scannedHistory.map((code) => (
                  <button
                    key={code}
                    onClick={() => {
                      setScannedCode(code);
                      setAutoCheckSignal((prev) => prev + 1);
                    }}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#F8F7F4] hover:bg-[#F1EEE9] border border-[#E3DED7] hover:border-[#F97335]/40 text-xs font-mono text-[#1F2937] transition-colors flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#F97335]" />
                    <span>{code}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Ticket Verification Details */}
        <div className="lg:col-span-7">
          <TicketChecker
            scannedCode={scannedCode}
            autoCheckSignal={autoCheckSignal}
          />
        </div>
      </div>
    </div>
  );
};

export default StaffScanner;
