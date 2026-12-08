import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AppContext";
import {
  InternalShell,
  InternalTopbar,
} from "@/components/internal";
import AdminIconRail from "./AdminIconRail";

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated, isLoggingOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time digital clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Check authentication and redirect if not logged in or not admin
  useEffect(() => {
    if (isLoggingOut) return;
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    if (user && user.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, isLoggingOut, user, navigate]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (isLoggingOut) {
    return null;
  }

  if (!isAuthenticated || !user || user.role !== "admin") {
    return null;
  }

  return (
    <InternalShell
      sidebar={
        <AdminIconRail
          onLogout={logout}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      }
      topbar={
        <InternalTopbar
          variant="light"
          role="admin"
          roleName="Quản trị viên"
          roleBadgeColor="green"
          cinemaName="Toàn hệ thống"
          userName={user?.name || "Quản trị viên"}
          userEmail={user?.email}
          currentTime={currentTime.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
          onLogout={logout}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
      }
    >
      <Outlet />
    </InternalShell>
  );
};

export default AdminLayout;
