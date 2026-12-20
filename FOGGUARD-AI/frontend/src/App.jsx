
import React from "react";

import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

// Layout
import Sidebar from "./components/Sidebar";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

// User Pages
import UserDashboard from "./pages/user/UserDashboard";
import WeatherMonitoring from "./pages/user/WeatherMonitoring";
import RiskChecker from "./pages/user/RiskChecker";
import RouteSafety from "./pages/user/RouteSafety";
import SensorMonitoring from "./pages/user/SensorMonitoring";
import Alerts from "./pages/user/Alerts";
import SafetyTips from "./pages/user/SafetyTips";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";

// Route Protection
import ProtectedRoute from "./routes/ProtectedRoute";

// Styles
import "./App.css";
import "./styles/Sidebar.css";

// ======================================
// DASHBOARD LAYOUT
// ======================================

function DashboardLayout() {
  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

// ======================================
// MAIN APPLICATION
// ======================================

function App() {
  return (
    <Routes>

      {/* PUBLIC AUTHENTICATION ROUTES */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* PROTECTED USER ROUTES */}

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          <Route
            path="/"
            element={<UserDashboard />}
          />

          <Route
            path="/weather"
            element={<WeatherMonitoring />}
          />

          <Route
            path="/risk-checker"
            element={<RiskChecker />}
          />

          <Route
            path="/route-safety"
            element={<RouteSafety />}
          />

          <Route
            path="/sensors"
            element={<SensorMonitoring />}
          />

          <Route
            path="/alerts"
            element={<Alerts />}
          />

          <Route
            path="/safety-tips"
            element={<SafetyTips />}
          />

        </Route>
      </Route>

      {/* ADMIN ONLY ROUTE */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["admin"]} />
        }
      >
        <Route element={<DashboardLayout />}>
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />
        </Route>
      </Route>

      {/* INVALID ROUTE */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
