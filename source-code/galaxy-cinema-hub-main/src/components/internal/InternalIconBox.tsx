import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

export type IconBoxColor = "orange" | "blue" | "green" | "red" | "yellow" | "default";

export interface InternalIconBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon | React.ReactNode;
  color?: IconBoxColor;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const colorMap: Record<IconBoxColor, { icon: string; bg?: string; border?: string }> = {
  orange: { icon: "text-[#F56A2A]", bg: "bg-[#FFF1E8]", border: "border-[#F56A2A]/20" },
  blue: { icon: "text-[#557AA3]", bg: "bg-[#EEF4FA]", border: "border-[#557AA3]/20" },
  green: { icon: "text-[#348B6A]", bg: "bg-[#EAF6F1]", border: "border-[#348B6A]/20" },
  red: { icon: "text-[#C95461]", bg: "bg-[#FCEDEF]", border: "border-[#C95461]/20" },
  yellow: { icon: "text-[#C58A32]", bg: "bg-[#FFF6E7]", border: "border-[#C58A32]/20" },
  default: { icon: "text-[#667085]", bg: "bg-[#F1F3F5]", border: "border-[#E2E6EA]" },
};

const sizeMap = {
  sm: "w-9 h-9 rounded-[10px] [&>svg]:w-4 [&>svg]:h-4",
  md: "w-11 h-11 rounded-[12px] [&>svg]:w-5 [&>svg]:h-5", // 44px
  lg: "w-12 h-12 rounded-[14px] [&>svg]:w-5 [&>svg]:h-5", // 48px
};

export const InternalIconBox: React.FC<InternalIconBoxProps> = ({
  icon,
  color = "default",
  size = "md",
  className,
  ...props
}) => {
  const Icon =
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon && !React.isValidElement(icon))
      ? (icon as LucideIcon)
      : null;

  const style = colorMap[color] || colorMap.default;

  return (
    <div
      className={cn(
        "flex items-center justify-center shrink-0 border transition-all duration-150 shadow-sm",
        style.bg || "bg-white/[0.04]",
        style.border || "border-white/[0.08]",
        style.icon,
        sizeMap[size],
        className
      )}
      {...props}
    >
      {Icon ? <Icon className="stroke-[2]" /> : (icon as React.ReactNode)}
    </div>
  );
};

export default InternalIconBox;
