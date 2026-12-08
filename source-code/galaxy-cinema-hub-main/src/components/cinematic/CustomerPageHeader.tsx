import React from "react";
import { cn } from "@/lib/utils";

interface CustomerPageHeaderProps {
  label: string;
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  actionSlot?: React.ReactNode;
  className?: string;
}

export const CustomerPageHeader: React.FC<CustomerPageHeaderProps> = ({
  label,
  icon,
  title,
  subtitle,
  actionSlot,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pb-6 border-b border-border",
        className
      )}
    >
      <div>
        <div className="flex items-center gap-2 mb-2">
          {icon}
          <span className="customer-mono-label text-primary">
            {label}
          </span>
        </div>
        <h1 className="customer-page-title text-foreground tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="customer-page-subtitle text-muted-foreground mt-1.5 max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>

      {actionSlot && <div className="shrink-0 w-full sm:w-auto">{actionSlot}</div>}
    </div>
  );
};

export default CustomerPageHeader;
