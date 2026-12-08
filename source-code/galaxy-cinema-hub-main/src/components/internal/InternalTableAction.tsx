import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export interface InternalTableActionProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon | React.ReactNode;
  actionType?: "view" | "edit" | "delete" | "default";
  label?: string;
  tooltip?: string;
}

export const InternalTableAction: React.FC<InternalTableActionProps> = ({
  icon,
  actionType = "default",
  label,
  tooltip,
  className,
  title,
  ...props
}) => {
  const Icon =
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon && !React.isValidElement(icon))
      ? (icon as LucideIcon)
      : null;

  const hoverStyles = {
    view: "hover:text-[#557AA3] hover:border-[#557AA3]/40 hover:bg-[#EEF4FA]",
    edit: "hover:text-[#F56A2A] hover:border-[#F56A2A]/40 hover:bg-[#FFF1E8]",
    delete: "hover:text-[#C95461] hover:border-[#C95461]/40 hover:bg-[#FCEDEF]",
    default: "hover:text-[#1F2937] hover:border-[#D2D8DE] hover:bg-[#F1F3F5]",
  };

  return (
    <button
      type="button"
      title={title || tooltip || label}
      aria-label={label || tooltip || title || actionType}
      className={cn(
        "w-8 h-8 md:w-9 md:h-9 rounded-lg bg-white border border-[#E2E6EA] text-[#667085] flex items-center justify-center transition-all duration-150 shadow-xs shrink-0 disabled:opacity-40 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-[#F56A2A]/20 cursor-pointer",
        hoverStyles[actionType],
        className
      )}
      {...props}
    >
      {Icon ? <Icon className="w-4 h-4 stroke-[1.8]" /> : (icon as React.ReactNode)}
      <span className="sr-only">{label || tooltip || title || actionType}</span>
    </button>
  );
};

export default InternalTableAction;
