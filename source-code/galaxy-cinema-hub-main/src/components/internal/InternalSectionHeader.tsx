import React from "react";
import { cn } from "@/lib/utils";

export interface InternalSectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const InternalSectionHeader: React.FC<InternalSectionHeaderProps> = ({
  title,
  subtitle,
  badge,
  actions,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#E2E6EA]",
        className
      )}
    >
      <div className="space-y-0.5">
        <div className="flex items-center gap-2.5">
          <h2 className="internal-section-title text-[18px] md:text-[20px] font-semibold text-[#1F2937] tracking-tight">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[14px] text-[#667085] font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
};

export default InternalSectionHeader;
