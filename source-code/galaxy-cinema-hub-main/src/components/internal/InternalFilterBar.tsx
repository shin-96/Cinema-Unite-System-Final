import React from "react";
import { cn } from "@/lib/utils";
import { RotateCw } from "lucide-react";
import { InternalSearchBar, InternalSearchInput, InternalSearchBarProps } from "./InternalSearchBar";

export interface InternalFilterBarProps {
  children?: React.ReactNode;
  className?: string;
}

export const InternalFilterBar: React.FC<InternalFilterBarProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        "p-3 rounded-xl bg-white border border-[#E2E6EA] shadow-xs flex flex-wrap items-center gap-2.5",
        className
      )}
    >
      {children}
    </div>
  );
};

export interface InternalFilterButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const InternalFilterButton: React.FC<InternalFilterButtonProps> = ({
  children,
  active,
  className,
  ...props
}) => {
  return (
    <button
      type="button"
      className={cn(
        "h-10 px-3.5 rounded-lg border font-medium text-[13px] flex items-center gap-2 transition-all shadow-xs shrink-0 select-none cursor-pointer",
        active
          ? "bg-[#FFF1E8] border-[#F56A2A]/40 text-[#C9501C] font-semibold"
          : "bg-white border-[#E2E6EA] text-[#667085] hover:text-[#1F2937] hover:border-[#D2D8DE] hover:bg-[#F1F3F5]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export interface InternalRefreshButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export const InternalRefreshButton: React.FC<InternalRefreshButtonProps> = ({
  isLoading,
  className,
  ...props
}) => {
  return (
    <button
      type="button"
      title="Làm mới dữ liệu"
      aria-label="Làm mới dữ liệu"
      disabled={isLoading}
      className={cn(
        "h-10 w-10 rounded-lg bg-white border border-[#E2E6EA] text-[#667085] hover:text-[#F56A2A] hover:border-[#F56A2A]/30 hover:bg-[#FFF1E8] flex items-center justify-center transition-all shadow-xs shrink-0 disabled:opacity-50 cursor-pointer",
        className
      )}
      {...props}
    >
      <RotateCw
        className={cn(
          "w-4 h-4 stroke-[2] transition-transform",
          isLoading && "animate-spin text-[#F56A2A]"
        )}
      />
      <span className="sr-only">Làm mới</span>
    </button>
  );
};

export { InternalSearchBar, InternalSearchInput, type InternalSearchBarProps };
export default InternalFilterBar;
