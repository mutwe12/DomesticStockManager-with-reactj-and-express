import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  // Check if user is logged in
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div
      style={{
        background: "#1e293b",
        color: "white",
        padding: "10px 20px",
        fontSize: "20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
      }}
    >
      {/* Left side: Brand + System Name */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* Replace this with an actual logo if available */}
        <img
          src="/logo.png"
          alt="Girubuzima"
          style={{ width: "40px", height: "40px", borderRadius: "50%" }}
        />
        <div style={{ fontWeight: "bold", fontSize: "22px" }}>
          📦 Stock Manager System
        </div>
      </div>

      {/* Right side: Login / User Info */}
      {!user ? (
        <Link
          to="/login"
          style={{
            backgroundColor: "#3b82f6",
            color: "white",
            padding: "8px 16px",
            borderRadius: "5px",
            textDecoration: "none",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          Login
        </Link>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <span style={{ fontSize: "16px" }}>Hello, {user.username}</span>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: "#ef4444",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "16px",
            }}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

