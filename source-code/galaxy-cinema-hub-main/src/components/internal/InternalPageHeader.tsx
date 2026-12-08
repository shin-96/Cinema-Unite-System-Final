import React from "react";
import { cn } from "@/lib/utils";
import { useInternalTheme } from "./InternalThemeContext";

export interface InternalPageHeaderProps {
  eyebrow?: React.ReactNode;
  badge?: React.ReactNode;
  /** Compatibility with the original header API used by existing admin pages. */
  badgeText?: string;
  badgeIcon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  role?: string;
}

export const InternalPageHeader: React.FC<InternalPageHeaderProps> = ({
  eyebrow,
  badge,
  badgeText,
  badgeIcon,
  title,
  subtitle,
  description,
  actions,
  className,
}) => {
  const theme = useInternalTheme();
  const isLight = theme === "light";

  const resolvedEyebrow = eyebrow ?? badge ?? (badgeText ? (
    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-semibold bg-[#FFF1E8] border border-[#F56A2A]/25 text-[#C9501C]">
      {badgeIcon}
      {badgeText}
    </span>
  ) : null);

  const resolvedSubtitle = subtitle ?? description;

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#E2E6EA]",
        className
      )}
    >
      <div className="space-y-1 min-w-0">
        {resolvedEyebrow && (
          <div className="flex items-center gap-2 mb-1">
            {typeof resolvedEyebrow === "string" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[12px] font-semibold bg-[#FFF1E8] border border-[#F56A2A]/25 text-[#C9501C]">
                {resolvedEyebrow}
              </span>
            ) : (
              resolvedEyebrow
            )}
          </div>
        )}
        <h1 className="internal-page-title text-[28px] md:text-[30px] font-bold tracking-tight leading-[1.2] text-[#1F2937]">
          {title}
        </h1>
        {resolvedSubtitle && (
          <p className="internal-page-subtitle text-[15px] font-normal leading-[1.5] max-w-3xl text-[#667085]">
            {resolvedSubtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-3 flex-wrap shrink-0 self-start md:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
};

export default InternalPageHeader;
