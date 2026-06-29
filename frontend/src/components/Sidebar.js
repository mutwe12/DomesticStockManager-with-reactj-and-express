import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Sidebar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation(); // To detect current path

  const [reportOpen, setReportOpen] = useState(false); // submenu toggle

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  // Automatically expand submenu if on any report page
  useEffect(() => {
    if (location.pathname.startsWith("/reports")) {
      setReportOpen(true);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) return null;

  const navStyle = ({ isActive }) => ({
    color: "white",
    textDecoration: "none",
    padding: "8px 10px",
    borderRadius: "6px",
    display: "block",
    marginBottom: "6px",
    background: isActive ? "#334155" : "transparent",
    borderLeft: isActive ? "4px solid #38bdf8" : "4px solid transparent",
    fontWeight: isActive ? "bold" : "normal",
    transition: "0.2s",
  });

  return (
    <div
      style={{
        width: "230px",
        background: "#1e293b",
        color: "white",
        minHeight: "100vh",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>Menu</h2>

      {/* Admin Links */}
      {user.role === "admin" && (
        <>
          <NavLink to="/" style={navStyle}>
            Dashboard
          </NavLink>

          <NavLink to="/products" style={navStyle}>
            Ibicuruzwa
          </NavLink>

          <NavLink to="/stock-in" style={navStyle}>
            Kwinjiza muri stock
          </NavLink>

          <NavLink to="/stock-out" style={navStyle}>
            Gusohora muri stock
          </NavLink>

          <NavLink to="/users" style={navStyle}>
            Aba user
          </NavLink>

          {/* Reporo with submenu */}
          <div
            onClick={() => setReportOpen(!reportOpen)}
            style={{
              cursor: "pointer",
              padding: "8px 10px",
              borderRadius: "6px",
              marginBottom: "6px",
              background: location.pathname.startsWith("/reports") ? "#334155" : "transparent",
              borderLeft: location.pathname.startsWith("/reports") ? "4px solid #38bdf8" : "4px solid transparent",
              fontWeight: location.pathname.startsWith("/reports") ? "bold" : "normal",
              transition: "0.2s",
            }}
          >
            Reporo {reportOpen ? "▼" : "▶"}
          </div>

        {reportOpen && (
  <div style={{ paddingLeft: "15px", marginBottom: "6px" }}>
    <NavLink to="/reports/sales" style={navStyle}>
      Sales Report
    </NavLink>
    <NavLink to="/reports/stock-in" style={navStyle}>
      Stock In Report
    </NavLink>
    <NavLink to="/reports/stock-out" style={navStyle}>
      Stock Out Report
    </NavLink>
  </div>
)}
        </>
      )}

      {/* Links visible to all users */}
      <NavLink to="/pos" style={navStyle}>
        Aho Ucururiza (POS)
      </NavLink>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          marginTop: "20px",
          background: "#ef4444",
          color: "white",
          border: "none",
          padding: "10px",
          width: "100%",
          cursor: "pointer",
          borderRadius: "6px",
          fontWeight: "bold",
        }}
      >
        Logout
      </button>
    </div>
  );
}