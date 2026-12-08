import React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, AlertCircle, X } from "lucide-react";
import { InternalIconBox } from "./InternalIconBox";

export interface InternalConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  loading?: boolean;
}

export const InternalConfirmDialog: React.FC<InternalConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy bỏ",
  variant = "danger",
  loading = false,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-transparent"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md rounded-2xl bg-white border border-[#E2E6EA] p-6 shadow-2xl z-10 space-y-4">
        <div className="flex items-start gap-4">
          <InternalIconBox
            icon={variant === "danger" ? AlertTriangle : AlertCircle}
            color={variant === "danger" ? "red" : variant === "warning" ? "yellow" : "orange"}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-[17px] font-bold text-[#1F2937] leading-snug">
              {title}
            </h3>
            <p className="text-[14px] text-[#667085] mt-1 leading-relaxed">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#98A2B3] hover:text-[#1F2937] p-1 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-10 px-4 rounded-lg bg-white border border-[#E2E6EA] text-[14px] font-medium text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "h-10 px-5 rounded-lg text-[14px] font-semibold text-white transition-all shadow-xs flex items-center gap-2 cursor-pointer",
              variant === "danger"
                ? "bg-[#C95461] hover:bg-[#B84351] focus:ring-2 focus:ring-[#C95461]/30"
                : variant === "warning"
                ? "bg-[#C58A32] hover:bg-[#B37922] focus:ring-2 focus:ring-[#C58A32]/30"
                : "bg-[#F56A2A] hover:bg-[#E0591B] focus:ring-2 focus:ring-[#F56A2A]/30"
            )}
          >
            {loading ? "Đang xử lý..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InternalConfirmDialog;
