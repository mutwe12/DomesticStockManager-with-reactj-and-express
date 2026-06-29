import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Users from "./pages/Users";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import StockIn from "./pages/StockIn";
import StockOut from "./pages/StockOut";
import POS from "./pages/pos";
import Reports from "./pages/Reports";

// Reports pages
import SalesReport from "./pages/reports/SalesReport";
import StockInReport from "./pages/reports/StockInReport";
import StockOutReport from "./pages/reports/StockOutReport";


// ✅ Protected Route
function ProtectedRoute({ children, role }) {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // Not logged in
  if (!user) return <Navigate to="/login" />;

  // Role restriction
  if (role === "admin" && user.role !== "admin") return <Navigate to="/pos" />;
  if (role === "user" && user.role !== "user") return <Navigate to="/" />;

  return children;
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div style={{ display: "flex", minHeight: "100vh" }}>

        {/* Sidebar */}
        {sidebarOpen && <Sidebar />}

        {/* Main Content */}
        <div style={{ flex: 1, padding: "20px", marginBottom: "60px" }}>
          <Routes>

            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin Only */}
            <Route
              path="/users"
              element={
                <ProtectedRoute role="admin">
                  <Users />
                </ProtectedRoute>
              }
            />

            {/* Dashboard */}
            <Route
              path="/"
              element={
                <ProtectedRoute role="admin">
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Products */}
            <Route
              path="/products"
              element={
                <ProtectedRoute role="admin">
                  <Products />
                </ProtectedRoute>
              }
            />

            {/* Stock In */}
            <Route
              path="/stock-in"
              element={
                <ProtectedRoute role="admin">
                  <StockIn />
                </ProtectedRoute>
              }
            />

            {/* Stock Out */}
            <Route
              path="/stock-out"
              element={
                <ProtectedRoute role="admin">
                  <StockOut />
                </ProtectedRoute>
              }
            />

            {/* Reports main page */}
            <Route
              path="/reports"
              element={
                <ProtectedRoute role="admin">
                  <Reports />
                </ProtectedRoute>
              }
            />

            {/* Reports sub pages */}
            <Route
              path="/reports/sales"
              element={
                <ProtectedRoute role="admin">
                  <SalesReport />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports/stock-in"
              element={
                <ProtectedRoute role="admin">
                  <StockInReport />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports/stock-out"
              element={
                <ProtectedRoute role="admin">
                  <StockOutReport />
                </ProtectedRoute>
              }
            />

            {/* POS accessible to all logged-in users */}
            <Route
              path="/pos"
              element={
                <ProtectedRoute>
                  <POS />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />

          </Routes>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </Router>
  );
}

export default App;