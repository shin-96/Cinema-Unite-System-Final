import React, { useEffect } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface InternalDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClass?: string;
  className?: string;
}

export const InternalDrawer: React.FC<InternalDrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-xl",
  className,
}) => {
  // Prevent body scroll when open & handle Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-transparent transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div
          className={cn(
            "w-full bg-white border-l border-[#E2E6EA] text-[#1F2937] shadow-2xl flex flex-col transition-transform duration-200",
            widthClass,
            className
          )}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#E2E6EA] flex items-center justify-between gap-4 bg-[#F1F3F5]/50 shrink-0">
            <div>
              <h3 className="text-[18px] font-bold text-[#1F2937] leading-snug">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[13px] text-[#667085] mt-0.5">{subtitle}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-white border border-[#E2E6EA] text-[#667085] hover:text-[#1F2937] hover:bg-[#F1F3F5] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="px-6 py-4 border-t border-[#E2E6EA] bg-[#F1F3F5]/30 shrink-0 flex items-center justify-end gap-3">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternalDrawer;
