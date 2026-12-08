import React from "react";
import { cn } from "@/lib/utils";
import { useInternalTheme } from "./InternalThemeContext";

export interface InternalPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "elevated";
  radius?: "card" | "panel";
  hoverable?: boolean;
  flush?: boolean;
}

export const InternalPanel = React.forwardRef<HTMLDivElement, InternalPanelProps>(
  ({ className, variant = "surface", radius = "card", hoverable = false, flush = false, children, ...props }, ref) => {
    const theme = useInternalTheme();
    return (
      <div
        ref={ref}
        className={cn(
          "transition-all duration-150 shadow-[0_1px_2px_rgba(16,24,40,0.04)] border border-[#E2E6EA] text-[#1F2937]",
          variant === "surface" ? "bg-white" : "bg-[#F1F3F5]",
          radius === "card" ? "rounded-xl" : "rounded-2xl",
          !flush && (radius === "card" ? "p-5 md:p-6" : "p-6 md:p-7"),
          hoverable && "hover:border-[#D2D8DE] hover:bg-[#F1F3F5]/60",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
InternalPanel.displayName = "InternalPanel";

export default InternalPanel;
