import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// =========================
// AdminRoute – Only admins
// =========================
export function AdminRoute({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    if (user.role !== "admin") {
      alert("Access denied. Admins only.");
      navigate("/"); // redirect regular users to home/POS
    }
  }, [navigate]);

  return children;
}

// =========================
// UserRoute – Only regular users
// =========================
export function UserRoute({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    if (user.role !== "user") {
      alert("Access denied. Users only.");
      navigate("/"); // redirect admins to dashboard
    }
  }, [navigate]);

  return children;
}