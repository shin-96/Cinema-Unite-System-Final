import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, ArrowUp, ArrowDown } from "lucide-react";
import { InternalIconBox, IconBoxColor } from "./InternalIconBox";
import { useInternalTheme } from "./InternalThemeContext";

export interface InternalMetricCardProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  changeSubtext?: string;
  subtext?: string;
  icon?: LucideIcon | React.ReactNode;
  iconColor?: IconBoxColor;
  accent?: string;
  iconBg?: string;
  iconBorder?: string;
  className?: string;
  alert?: boolean;
}

export const InternalMetricCard: React.FC<InternalMetricCardProps> = ({
  label,
  value,
  change,
  trend,
  changeSubtext,
  subtext,
  icon,
  iconColor = "orange",
  accent,
  iconBg,
  iconBorder,
  className,
  alert = false,
}) => {
  const theme = useInternalTheme();
  const isLight = theme === "light";
  const resolvedSubtext = changeSubtext ?? subtext;

  const resolvedColor: IconBoxColor =
    iconColor !== "orange"
      ? iconColor
      : accent === "brand"
      ? "orange"
      : accent === "info"
      ? "blue"
      : accent === "success"
      ? "green"
      : accent === "danger"
      ? "red"
      : accent === "warning"
      ? "yellow"
      : accent === "neutral"
      ? "default"
      : iconColor;

  return (
    <div
      className={cn(
        "p-5 md:p-6 rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 flex flex-col justify-between bg-white border border-[#E2E6EA] text-[#1F2937] hover:border-[#D2D8DE]",
        alert && "border-[#C95461]/30 bg-[#FCEDEF]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="internal-metric-label text-[13px] font-semibold leading-tight text-[#475467]">
          {label}
        </span>

        {icon && (
          <InternalIconBox
            icon={icon}
            color={resolvedColor}
            size="md"
            className={cn(iconBg, iconBorder)}
          />
        )}
      </div>

      <div>
        <p className="internal-metric-number font-bold text-[28px] tracking-tight truncate leading-[1.15] text-[#172033]">
          {value}
        </p>

        {(change || resolvedSubtext) && (
          <div className="flex items-center gap-1.5 text-xs mt-2.5 flex-wrap">
            {trend === "up" && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#348B6A]">
                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                {change}
              </span>
            )}
            {trend === "down" && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#C95461]">
                <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                {change}
              </span>
            )}
            {trend === "neutral" && change && (
              <span className="font-semibold text-[#667085]">
                {change}
              </span>
            )}
            {resolvedSubtext && (
              <span className="text-[12px] text-[#667085]">
                {resolvedSubtext}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const InternalStatCard = InternalMetricCard;
export type InternalStatCardProps = InternalMetricCardProps;
export default InternalMetricCard;
