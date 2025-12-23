import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../state/AuthContext.jsx";

const navItems = [
  { to: "/", label: "Overview" },
  { to: "/form-links", label: "Form Links" },
  { to: "/appointments", label: "Appointments" },
];

export default function DashboardLayout() {
  const { host, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
        className="w-64 border-r border-gray-200 bg-white/80 backdrop-blur-md"
      >
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">V</span>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Visitor Manager</p>
              <p className="text-xs text-gray-500">Host dashboard</p>
            </div>
          </div>
        </div>
        <nav className="mt-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`
              }
            >
              {({ isActive }) => (
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                >
                  {item.label}
                </motion.span>
              )}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-gray-200 bg-white/70 backdrop-blur flex items-center justify-between px-6">
          <div>
            <p className="text-sm text-gray-500">Welcome back</p>
            <p className="font-semibold text-gray-900">
              {host?.name || "Host"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {host?.department}
              </p>
              <p className="text-xs text-gray-500">{host?.email}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
              {host?.name?.[0]?.toUpperCase() || "H"}
            </div>
            <button
              onClick={handleLogout}
              className="ml-2 text-xs px-3 py-1 rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
