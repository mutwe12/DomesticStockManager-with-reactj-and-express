import { useState, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "https://girubuzima.co.rw/api";

export default function Dashboard() {
  const [summary, setSummary] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    fetchSummary();
    fetchTransactions();
    fetchLowStock();
  }, []);

  // ===== SUMMARY =====
  const fetchSummary = async () => {
    try {
      const res = await axios.get(`${API}/dashboard_summary.php`);
      if (res.data.success) setSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ===== LAST TRANSACTIONS =====
  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API}/get_last_transactions.php`);
      setTransactions(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // ===== LOW STOCK =====
  const fetchLowStock = async () => {
    try {
      const res = await axios.get(`${API}/low_stock.php`);
      setLowStock(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>

      <h1>Girubuzima Dashboard</h1>

      {/* SUMMARY CARDS */}
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 30 }}>
        <Card title="Total Products" value={summary.totalProducts} color="#009d8e" />
        <Card title="Total Stock" value={summary.totalStock} color="#f59e0b" />
        <Card title="Total Sales" value={summary.totalSales} color="#3b82f6" />
        <Card title="Revenue" value={`Rwfs ${summary.totalRevenue || 0}`} color="#ef4444" />
        <Card title="Stock IN" value={summary.totalStockIn} color="#10b981" />
        <Card title="Stock OUT" value={summary.totalStockOut} color="#f43f5e" />
      </div>

      {/* TWO COLUMN SECTION */}
      <div style={{ display: "flex", gap: 30, flexWrap: "wrap" }}>

        {/* LAST TRANSACTIONS */}
        <div style={{ flex: 1 }}>
          <h3>Last 10 Transactions</h3>
          <table border="1" cellPadding="6" width="100%">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>User</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" align="center">No transactions</td>
                </tr>
              ) : (
                transactions.map(t => (
                  <tr key={t.id}>
                    <td>{t.product_name}</td>
                    <td style={{ color: t.type === "IN" ? "green" : "red" }}>{t.type}</td>
                    <td>{t.quantity}</td>
                    <td>{t.user_name}</td>
                    <td>{new Date(t.date.replace(" ","T")).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* LOW STOCK */}
    {/* LOW STOCK */}
{/* LOW STOCK */}
<div style={{ flex: 1 }}>
  <h3>Low Stock Alert</h3>
  {lowStock.length === 0 ? (
    <p style={{ textAlign: "center", fontWeight: "bold", color: "#10b981" }}>
      All products have sufficient stock
    </p>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {lowStock
        .sort((a, b) => a.stock - b.stock) // Sort ascending
        .slice(0, 5) // Only top 5
        .map(p => (
          <div
            key={p.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 15px",
              backgroundColor: "#fee2e2", // light red
              border: "1px solid #f87171", // red border
              borderRadius: 6,
              animation: "pulse 1.5s infinite" // Animate
            }}
          >
            <span style={{ fontWeight: "bold" }}>{p.product_name}</span>
            <span style={{ color: "#b91c1c", fontWeight: "bold" }}>
              {p.stock} pcs
            </span>
          </div>
        ))}
    </div>
  )}
</div>

{/* Add this global CSS somewhere in your app */}
<style>
{`
  @keyframes pulse {
    0% { transform: scale(1); background-color: #fee2e2; }
    50% { transform: scale(1.02); background-color: #fca5a5; }
    100% { transform: scale(1); background-color: #fee2e2; }
  }
`}
</style>

      </div>
    </div>
  );
}

// CARD COMPONENT
function Card({ title, value, color }) {
  return (
    <div style={{
      flex: "1 1 180px",
      backgroundColor: color,
      color: "white",
      borderRadius: 10,
      padding: 20,
      textAlign: "center"
    }}>
      <h3>{title}</h3>
      <h2>{value || 0}</h2>
    </div>
  );
}