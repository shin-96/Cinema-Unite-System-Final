import React from "react";
import { cn } from "@/lib/utils";
import { InternalThemeContext } from "./InternalThemeContext";

export interface InternalShellProps {
  sidebar?: React.ReactNode;
  topbar?: React.ReactNode;
  children: React.ReactNode;
  variant?: "dark" | "light";
  className?: string;
  contentClassName?: string;
}

export const InternalShell: React.FC<InternalShellProps> = ({
  sidebar,
  topbar,
  children,
  variant = "light",
  className,
  contentClassName,
}) => {
  return (
    <InternalThemeContext.Provider value="light">
      <div
        className={cn(
          "min-h-screen internal-dashboard flex antialiased w-full min-w-0 bg-[#F6F7F9] text-[#1F2937] selection:bg-[#FFF1E8] selection:text-[#C9501C]",
          className
        )}
      >
      {/* Sidebar (if provided) */}
      {sidebar}

      {/* Main viewport container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen w-full overflow-x-hidden">
        {/* Topbar */}
        {topbar}

        {/* Page content with normalized spacing */}
        <main
          className={cn(
            "flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full min-w-0 mx-auto",
            contentClassName
          )}
        >
          {children}
        </main>
      </div>
    </div>
    </InternalThemeContext.Provider>
  );
};

export default InternalShell;
