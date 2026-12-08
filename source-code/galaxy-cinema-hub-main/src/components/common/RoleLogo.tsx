import React, { useState } from "react";
import { getRoleLogo, UserRole, resolveRole } from "@/constants/roleLogos";
import { cn } from "@/lib/utils";

export interface RoleLogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  role?: UserRole | string | null;
  routePath?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | number;
  className?: string;
  alt?: string;
}

/**
 * Standard Role-based Logo Component.
 * - Always preserves 1:1 aspect ratio with object-contain.
 * - Resolves role via prop, path, or fallback.
 * - Auto fallbacks to customer.png on image error.
 */
export const RoleLogo: React.FC<RoleLogoProps> = ({
  role,
  routePath,
  size = "md",
  className,
  alt,
  onError,
  ...props
}) => {
  const resolvedRole = resolveRole(role, routePath);
  const primarySrc = getRoleLogo(resolvedRole);
  const [currentSrc, setCurrentSrc] = useState(primarySrc);

  // Sync if role changes
  React.useEffect(() => {
    setCurrentSrc(getRoleLogo(resolvedRole));
  }, [resolvedRole]);

  const sizeClasses: Record<string, string> = {
    xs: "w-6 h-6",
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const resolvedClass =
    typeof size === "number" ? undefined : sizeClasses[size] || sizeClasses.md;
  const inlineStyle =
    typeof size === "number" ? { width: size, height: size } : undefined;

  const resolvedAlt = alt || `Galaxy Cinema ${resolvedRole} logo`;

  return (
    <img
      src={currentSrc}
      alt={resolvedAlt}
      style={inlineStyle}
      className={cn("object-contain select-none shrink-0 inline-block", resolvedClass, className)}
      loading="eager"
      onError={(e) => {
        if (currentSrc !== "/logo/customer.png") {
          setCurrentSrc("/logo/customer.png");
        }
        if (onError) {
          onError(e);
        }
      }}
      {...props}
    />
  );
};

export default RoleLogo;
