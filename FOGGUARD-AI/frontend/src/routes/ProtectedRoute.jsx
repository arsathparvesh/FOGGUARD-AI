
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <h2>FOGGUARD AI</h2>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // No real login session
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  const userRole = user.role?.toLowerCase();

  if (
    allowedRoles &&
    !allowedRoles.map(role => role.toLowerCase()).includes(userRole)
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
