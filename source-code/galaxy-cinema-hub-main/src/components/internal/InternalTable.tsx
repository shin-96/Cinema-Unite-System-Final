import React from "react";
import { cn } from "@/lib/utils";
import { useInternalTheme } from "./InternalThemeContext";

export const InternalTable = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      className={cn(
        "relative w-full overflow-auto rounded-xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] border border-[#E2E6EA] bg-white text-[#1F2937]"
      )}
    >
      <table
        ref={ref}
        className={cn("w-full caption-bottom text-sm border-collapse", className)}
        {...props}
      />
    </div>
  );
});
InternalTable.displayName = "InternalTable";

export interface InternalTableColumn {
  label: React.ReactNode;
  align?: "left" | "center" | "right" | string;
  className?: string;
}

export interface InternalTableHeaderProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {
  columns?: InternalTableColumn[];
}

export const InternalTableHeader = React.forwardRef<
  HTMLTableSectionElement,
  InternalTableHeaderProps
>(({ className, columns, children, ...props }, ref) => {
  return (
    <thead
      ref={ref}
      className={cn(
        "bg-[#F1F3F5] border-b border-[#E2E6EA]",
        className
      )}
      {...props}
    >
      {columns ? (
        <tr>
          {columns.map((col, idx) => (
            <InternalTableHead
              key={idx}
              className={cn(
                col.align === "center" && "text-center",
                col.align === "right" && "text-right",
                col.className
              )}
            >
              {col.label}
            </InternalTableHead>
          ))}
        </tr>
      ) : (
        children
      )}
    </thead>
  );
});
InternalTableHeader.displayName = "InternalTableHeader";

export const InternalTableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => {
  return (
    <tbody
      ref={ref}
      className={cn(
        "[&_tr:last-child]:border-0 divide-y divide-[#E2E6EA]",
        className
      )}
      {...props}
    />
  );
});
InternalTableBody.displayName = "InternalTableBody";

export const InternalTableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => {
  return (
    <tr
      ref={ref}
      className={cn(
        "transition-colors duration-150 border-b border-[#E2E6EA] hover:bg-[#F1F3F5]/70 data-[state=selected]:bg-[#FFF1E8]",
        className
      )}
      {...props}
    />
  );
});
InternalTableRow.displayName = "InternalTableRow";

export const InternalTableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => {
  return (
    <th
      ref={ref}
      className={cn(
        "h-11 px-4 text-left align-middle text-[12px] md:text-[13px] font-semibold normal-case text-[#667085] tracking-normal [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
});
InternalTableHead.displayName = "InternalTableHead";

export const InternalTableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => {
  return (
    <td
      ref={ref}
      className={cn(
        "px-4 py-3 align-middle text-[13px] md:text-[14px] text-[#1F2937] [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
});
InternalTableCell.displayName = "InternalTableCell";

export default InternalTable;
