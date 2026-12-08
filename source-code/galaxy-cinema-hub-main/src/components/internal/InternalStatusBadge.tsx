import React from "react";
import { cn } from "@/lib/utils";

export type StatusBadgeVariant =
  | "p"
  | "t13"
  | "t16"
  | "t18"
  | "now_showing"
  | "coming_soon"
  | "ended"
  | "active"
  | "banned"
  | "pending"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "orange"
  | "cyan";

export interface InternalStatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: StatusBadgeVariant;
  /** Legacy aliases kept for compatibility */
  status?: string;
  type?: StatusBadgeVariant | "upcoming" | "inactive";
  label?: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  dot?: boolean;
  pill?: boolean;
}

export const getStatusBadgeStyle = (variant: StatusBadgeVariant): string => {
  switch (variant) {
    case "p":
    case "active":
    case "success":
    case "now_showing":
      return "bg-[#EAF8F2] text-[#2F9D72] border-[#2F9D72]/30";
    case "t13":
    case "t16":
    case "orange":
    case "pending":
    case "warning":
      return "bg-[#FFF0E7] text-[#F97335] border-[#F97335]/30";
    case "t18":
    case "banned":
    case "danger":
      return "bg-[#FDEDEF] text-[#D95464] border-[#D95464]/30";
    case "coming_soon":
    case "info":
    case "cyan":
      return "bg-[#EDF4FF] text-[#4E7CBF] border-[#4E7CBF]/30";
    case "ended":
    case "neutral":
    default:
      return "bg-[#F1EEE9] text-[#667085] border-[#E3DED7]";
  }
};

export const normalizeAgeRating = (rating?: string): StatusBadgeVariant => {
  const r = (rating || "").toUpperCase().trim();
  if (r === "T18" || r === "C18" || r === "18+") return "t18";
  if (r === "T16" || r === "C16" || r === "16+") return "t16";
  if (r === "T13" || r === "C13" || r === "13+") return "t13";
  if (r === "P") return "p";
  return "neutral";
};

export const normalizeMovieStatus = (status?: string): { variant: StatusBadgeVariant; label: string } => {
  const s = (status || "").toLowerCase().trim();
  if (s.includes("now") || s.includes("đang") || s === "showing") {
    return { variant: "now_showing", label: "Đang chiếu" };
  }
  if (s.includes("coming") || s.includes("sắp") || s === "soon") {
    return { variant: "coming_soon", label: "Sắp chiếu" };
  }
  if (s.includes("end") || s.includes("kết thúc")) {
    return { variant: "ended", label: "Đã kết thúc" };
  }
  return { variant: "neutral", label: status || "Không xác định" };
};

export const InternalStatusBadge: React.FC<InternalStatusBadgeProps> = ({
  variant = "neutral",
  status,
  type,
  label,
  children,
  icon,
  dot = false,
  pill = false,
  className,
  ...props
}) => {
  const rawStatus = (status as StatusBadgeVariant) || type;
  const resolvedVariant: StatusBadgeVariant =
    rawStatus === "upcoming"
      ? "warning"
      : rawStatus === "inactive"
      ? "neutral"
      : rawStatus || variant;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[12px] font-semibold border select-none transition-colors leading-normal",
        pill ? "rounded-full" : "rounded-[8px]",
        getStatusBadgeStyle(resolvedVariant),
        className
      )}
      {...props}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
      )}
      {icon}
      <span>{children ?? label}</span>
    </span>
  );
};

export const InternalBadge = InternalStatusBadge;
export type InternalBadgeProps = InternalStatusBadgeProps;
export type BadgeType = StatusBadgeVariant;
export const getBadgeVariantStyle = getStatusBadgeStyle;
export default InternalStatusBadge;
