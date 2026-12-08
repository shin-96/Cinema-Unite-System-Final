/**
 * Role-based Logo and Branding configuration for Galaxy Cinema Ecosystem.
 *
 * Roles:
 * - Admin        -> /logo/admin.png
 * - Manager      -> /logo/manager.png
 * - Staff        -> /logo/staff.png
 * - Customer/User -> /logo/customer.png
 */

export type UserRole = "admin" | "manager" | "staff" | "customer" | "user";

export const ROLE_LOGOS: Record<"admin" | "manager" | "staff" | "customer", string> = {
  admin: "/logo/admin.png",
  manager: "/logo/manager.png",
  staff: "/logo/staff.png",
  customer: "/logo/customer.png",
} as const;

export interface RoleBrandConfig {
  role: "admin" | "manager" | "staff" | "customer";
  name: string;
  subtitle: string;
  logo: string;
}

/**
 * Resolves role from string, route path, or fallback.
 */
export const resolveRole = (
  roleOrPath?: string | null,
  userRole?: string | null
): "admin" | "manager" | "staff" | "customer" => {
  const check = (val?: string | null): ("admin" | "manager" | "staff" | "customer") | null => {
    if (!val) return null;
    const s = val.toLowerCase().trim();
    if (s === "admin" || s.startsWith("/admin")) return "admin";
    if (s === "manager" || s.startsWith("/manager")) return "manager";
    if (s === "staff" || s.startsWith("/staff")) return "staff";
    if (s === "customer" || s === "user" || s === "/") return "customer";
    return null;
  };

  return check(roleOrPath) || check(userRole) || "customer";
};

/**
 * Returns the exact logo URL for a role, route, or auth context.
 * Safe fallback is always customer.png.
 */
export const getRoleLogo = (
  roleOrPath?: string | null,
  userRole?: string | null
): string => {
  const role = resolveRole(roleOrPath, userRole);
  return ROLE_LOGOS[role] || ROLE_LOGOS.customer;
};

/**
 * Returns complete brand metadata for a given role or route.
 */
export const getRoleBrand = (
  roleOrPath?: string | null,
  userRole?: string | null
): RoleBrandConfig => {
  const role = resolveRole(roleOrPath, userRole);
  const logo = ROLE_LOGOS[role];

  switch (role) {
    case "admin":
      return {
        role: "admin",
        name: "Galaxy Cinema",
        subtitle: "Quản trị hệ thống",
        logo,
      };
    case "manager":
      return {
        role: "manager",
        name: "Galaxy Cinema",
        subtitle: "Quản lý cụm rạp",
        logo,
      };
    case "staff":
      return {
        role: "staff",
        name: "Galaxy Cinema",
        subtitle: "Cổng vận hành nhân viên",
        logo,
      };
    case "customer":
    default:
      return {
        role: "customer",
        name: "Galaxy Cinema",
        subtitle: "Trải nghiệm điện ảnh đỉnh cao",
        logo,
      };
  }
};
