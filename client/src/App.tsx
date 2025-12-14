import { Loader2, LogOut, User, Utensils } from "lucide-react";
import { Toaster } from "react-hot-toast";
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import "./App.css";
import ManagerDashboard from "./components/ManagerDashboard";
import StudentDashboard from "./components/StudentDashboard";
import StudentRepDashboard from "./components/StudentRepDashboard";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import BillingPage from "./pages/BillingPage";
import FeedbackPage from "./pages/FeedbackPage";
import InventoryPage from "./pages/InventoryPage";
import Login from "./pages/Login";
import MealsPage from "./pages/MealsPage";
import MenuPage from "./pages/MenuPage";
import UsersPage from "./pages/UsersPage";

const roleNavItems: Record<string, Array<{ label: string; to: string }>> = {
  manager: [
    { label: "Dashboard", to: "/" },
    { label: "Menu", to: "/menu" },
    { label: "Inventory", to: "/inventory" },
    { label: "Feedback", to: "/feedback" },
    { label: "Billing", to: "/billing" },
    { label: "Announcements", to: "/announcements" },
    { label: "Users", to: "/users" },
  ],
  student_rep: [
    { label: "Dashboard", to: "/" },
    { label: "Feedback", to: "/feedback" },
    { label: "Menu", to: "/menu" },
    { label: "Inventory", to: "/inventory" },
    { label: "Announcements", to: "/announcements" },
  ],
  student: [
    { label: "Dashboard", to: "/" },
    { label: "Menu", to: "/menu" },
    { label: "Inventory", to: "/inventory" },
    { label: "Billing", to: "/billing" },
    { label: "Feedback", to: "/feedback" },
    { label: "Announcements", to: "/announcements" },
  ],
};

const pillClasses = ({ isActive }: { isActive: boolean }) =>
  `relative overflow-hidden px-4 py-2 rounded-lg text-sm font-medium transition-all ${
    isActive
      ? "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/30"
      : "bg-slate-800/50 text-slate-300 hover:bg-slate-700/70 hover:text-white border border-slate-700/50"
  }`;

const Layout = () => {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;

  const navItems = roleNavItems[user.role] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgxNiwgMTg1LCAxMjksIDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 pt-8">
        <header className="rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/90 to-slate-800/90 p-6 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 p-3 shadow-lg shadow-emerald-500/30">
                <Utensils className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Mess Management
                </p>
                <h1 className="text-2xl font-bold text-white">
                  Hostel Ops Portal
                </h1>
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                  <User className="h-3.5 w-3.5" />
                  <span>
                    {user.name} •{" "}
                    <span className="capitalize text-slate-300">
                      {user.role.replace("_", " ")}
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
              <nav className="flex flex-wrap gap-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={pillClasses}
                    end={item.to === "/"}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        </header>

        <main className="space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case "manager":
      return <ManagerDashboard />;
    case "student_rep":
      return <StudentRepDashboard />;
    case "student":
      return <StudentDashboard />;
    default:
      return <div className="text-center text-slate-400">Invalid role</div>;
  }
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1e293b",
              color: "#f1f5f9",
              border: "1px solid #334155",
            },
            success: {
              iconTheme: {
                primary: "#10b981",
                secondary: "#1e293b",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#1e293b",
              },
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/meals" element={<MealsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
