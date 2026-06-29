import React from "react";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute component
 * @param {React.ReactNode} children - The component to render if access is allowed
 * @param {string} role - Required role to access this route ('admin' or 'user')
 */
export default function ProtectedRoute({ children, role }) {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // ✅ Not logged in → redirect to login
  if (!user) return <Navigate to="/login" />;

  // ✅ Role check
  if (role === "admin" && user.role !== "admin") {
    // Non-admin trying to access admin page → redirect to POS
    return <Navigate to="/pos" />;
  }

  if (role === "user" && user.role !== "user") {
    // Admin trying to access user-only page → redirect to dashboard
    return <Navigate to="/" />;
  }

  // ✅ Access granted
  return children;
}