import React from "react";
import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  CloudSun,
  ShieldAlert,
  Route,
  Radio,
  Bell,
  Lightbulb,
  ShieldCheck,
  LogOut,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const navigate = useNavigate();

  const auth = useAuth();

  const {
    user,
    isAdmin,
    logout,
  } = auth;

  const userMenuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Weather Monitoring", path: "/weather", icon: CloudSun },
    { name: "Fog Risk Checker", path: "/risk-checker", icon: ShieldAlert },
    { name: "Route Safety", path: "/route-safety", icon: Route },
    { name: "Sensor Monitoring", path: "/sensors", icon: Radio },
    { name: "Alerts", path: "/alerts", icon: Bell },
    { name: "Safety Tips", path: "/safety-tips", icon: Lightbulb },
  ];

  const adminMenuItems = [
    { name: "Admin Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Weather Monitoring", path: "/weather", icon: CloudSun },
    { name: "Sensor Monitoring", path: "/sensors", icon: Radio },
    { name: "Alert Management", path: "/alerts", icon: Bell },
    { name: "Safety Tips", path: "/safety-tips", icon: Lightbulb },
  ];

  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  const handleLogout = () => {
    try {
      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside className="sidebar">

      {/* BRAND */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={27} />
        </div>

        <div>
          <h2>FOGGUARD</h2>
          <span>AI ROAD SAFETY</span>
        </div>
      </div>

      {/* USER PROFILE */}
      <div className="sidebar-user">
        <div className="sidebar-user-icon">
          <UserRound size={22} />
        </div>

        <div className="sidebar-user-info">
          <h4>{user?.name || "FOGGUARD User"}</h4>
          <p>{user?.email || "Account"}</p>
          <span>{isAdmin ? "ADMIN" : "USER"}</span>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="sidebar-section-title">
        {isAdmin ? "ADMIN PANEL" : "MAIN MENU"}
      </div>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* BOTTOM SECTION */}
      <div className="sidebar-bottom">

        <div className="sidebar-status">
          <span className="status-dot"></span>
          System Interface
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

        <p>FOGGUARD AI v1.0</p>
      </div>

    </aside>
  );
}

export default Sidebar;