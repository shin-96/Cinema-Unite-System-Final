import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, Inbox } from "lucide-react";
import { InternalIconBox } from "./InternalIconBox";

export interface InternalEmptyStateProps {
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const InternalEmptyState: React.FC<InternalEmptyStateProps> = ({
  icon = Inbox,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        "py-12 px-6 rounded-xl bg-white border border-[#E2E6EA] shadow-xs flex flex-col items-center justify-center text-center",
        className
      )}
    >
      <InternalIconBox icon={icon} color="default" size="lg" className="mb-4" />
      <h3 className="text-[16px] font-semibold text-[#1F2937] mb-1">{title}</h3>
      {description && (
        <p className="text-[13px] text-[#667085] max-w-sm mb-5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
};

export default InternalEmptyState;
