import React from "react";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { useInternalTheme } from "./InternalThemeContext";

export interface InternalSearchBarProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  onChange?: ((value: string) => void) | React.ChangeEventHandler<HTMLInputElement>;
  onClear?: () => void;
}

export const InternalSearchBar = React.forwardRef<HTMLInputElement, InternalSearchBarProps>(
  ({ className, value, onClear, onChange, ...props }, ref) => {
    const theme = useInternalTheme();
    const isLight = theme === "light";
    const hasValue = value !== undefined && value !== null && String(value).length > 0;

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      if (!onChange) return;
      (onChange as (val: React.ChangeEvent<HTMLInputElement> | string) => void)(e);
    };

    return (
      <div className="relative flex-1 min-w-[220px]">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[#98A2B3]"
        />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={handleChange}
          className={cn(
            "w-full h-10 pl-9 pr-9 rounded-lg text-[14px] font-normal transition-all focus:outline-none bg-white border border-[#E2E6EA] text-[#1F2937] placeholder:text-[#98A2B3] focus:border-[#F56A2A] focus:ring-2 focus:ring-[#F56A2A]/20 shadow-xs",
            className
          )}
          {...props}
        />
        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#98A2B3] hover:text-[#1F2937] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span className="sr-only">Xóa</span>
          </button>
        )}
      </div>
    );
  }
);
InternalSearchBar.displayName = "InternalSearchBar";

export const InternalSearchInput = InternalSearchBar;
export default InternalSearchBar;
