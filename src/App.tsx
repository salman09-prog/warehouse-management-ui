import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "./AuthContext";
import LoginPage from "./LoginPage";
import WarehousePage from "./WarehousePage";
import InventoryPage from "./pages/InventoryPage";
import PalletDetailPage from "./pages/PalletDetailPage";
import OperationsPage from "./pages/OperationsPage";
import ShuttlePage from "./pages/ShuttlePage";
import AuditorDashboardPage from "./pages/AuditorDashboardPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import type { UserRole } from "./types";

function RoleGuard({
  roles,
  children,
}: {
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function ProtectedLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="app-loading">Loading workspace...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const canOperate =
    user.role === "ADMIN" || user.role === "TECHNICIAN";

  const canAudit =
    user.role === "ADMIN" || user.role === "AUDITOR";

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch {
      // Keep the current page visible if the logout request fails.
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Warehouse size={21} />
          </div>
          <div>
            <strong>WAREHOUSE</strong>
            <span>CONTROL SYSTEM</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </NavLink>

          <NavLink to="/inventory" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <Boxes size={18} />
            <span>Inventory</span>
          </NavLink>

          {canOperate && (
            <NavLink to="/operations" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <ArrowLeftRight size={18} />
              <span>Stock operations</span>
            </NavLink>
          )}

          <NavLink to="/shuttle" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <Truck size={18} />
            <span>Shuttle</span>
          </NavLink>

          {canAudit && (
            <NavLink to="/auditor" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <BarChart3 size={18} />
              <span>Audit dashboard</span>
            </NavLink>
          )}

          {user.role === "ADMIN" && (
            <NavLink to="/admin/users" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Users size={18} />
              <span>User management</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" />
            <span>System connected</span>
          </div>

          <div className="user-card">
            <div className="user-avatar">
              {user.username?.slice(0, 1).toUpperCase()}
            </div>
            <div className="user-meta">
              <strong>{user.username}</strong>
              <span>{user.role}</span>
            </div>
            <button
              className="icon-button logout-button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-eyebrow">WAREHOUSE MANAGEMENT</span>
            <span className="topbar-title">Operations workspace</span>
          </div>

          <div className="topbar-user">
            <ShieldCheck size={17} />
            <span>{user.role}</span>
          </div>
        </header>

        <div className="content-area">
          <Outlet />
        </div>

        <footer className="app-footer">
          <span><Activity size={14} /> Warehouse Management System</span>
          <span>Secure operations · Session authenticated</span>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedLayout />}>
        <Route index element={<WarehousePage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/inventory/:id" element={<PalletDetailPage />} />
        <Route path="/operations" element={<OperationsPage />} />
        <Route path="/shuttle" element={<ShuttlePage />} />

        <Route
          path="/auditor"
          element={
            <RoleGuard roles={["ADMIN", "AUDITOR"]}>
              <AuditorDashboardPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/users"
          element={
            <RoleGuard roles={["ADMIN"]}>
              <AdminUsersPage />
            </RoleGuard>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}