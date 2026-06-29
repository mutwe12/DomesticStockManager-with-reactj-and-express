import { useState, useEffect } from "react";
import axios from "axios";

// ✅ PHP API base URL (relative for same server)
const API_PRODUCTS = "/api/get_products.php";
const API_STOCK_IN = "/api/stock_in.php";
const API_STOCK_HISTORY = "/api/get_stockin_history.php";

export default function StockIn() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ product_id: "", quantity: "" });
  const [loading, setLoading] = useState(false);

  // ===== FETCH PRODUCTS =====
  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_PRODUCTS);
      setProducts(res.data.data || []);
    } catch (err) {
      console.error("Error fetching products:", err);
      alert("Ntibyakunze kubona ibicuruzwa");
      setProducts([]);
    }
  };

  // ===== FETCH STOCK IN HISTORY =====
  const fetchTransactions = async () => {
    try {
      const res = await axios.get(API_STOCK_HISTORY);
      let data = Array.isArray(res.data.data) ? res.data.data : [];

      // Format dates
      data = data.map(tx => ({
        ...tx,
        quantity: Number(tx.quantity || 0),
        dateTimeStr: tx.date
          ? new Date(tx.date.replace(" ", "T")).toLocaleString("en-GB", { hour12: false })
          : ""
      }));

      setTransactions(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchTransactions();
  }, []);

  // ===== HANDLE INPUT CHANGE =====
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ===== HANDLE STOCK SUBMISSION =====
  const handleSubmit = async (e) => {
    e.preventDefault();

    const product_id = parseInt(form.product_id);
    const quantity = parseFloat(form.quantity);

    if (!product_id || isNaN(quantity) || quantity <= 0) {
      return alert("Hitamo igicuruzwa neza kandi shyiramo ingano nziza");
    }

    setLoading(true);
    try {
      const res = await axios.post(API_STOCK_IN, { product_id, quantity });

      if (res.data.success) {
        alert(res.data.message || "Ububiko bwongerewe neza!");
        setForm({ product_id: "", quantity: "" });
        await fetchProducts(); // Refresh product stock
        await fetchTransactions(); // Refresh transaction history
      } else {
        alert(res.data.message || "Gushyira mububiko byanze");
      }
    } catch (err) {
      console.error("Stock update error:", err);
      alert(err.response?.data?.message || "Gushyira mububiko byanze");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Ongera Mububiko</h1>

      {/* ===== STOCK IN FORM ===== */}
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "20px" }}
      >
        <select name="product_id" value={form.product_id} onChange={handleChange}>
          <option value="">Hitamo igicuruzwa</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.product_name} ({p.unit}) - Stock: {p.stock}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="quantity"
          step="any"
          min="0.01"
          placeholder="Ingano"
          value={form.quantity}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Biri gukorwa..." : "Ongera Mububiko"}
        </button>
      </form>

      <hr />

      <h2>Ibicuruzwa biri mububiko</h2>
      <table border="1" width="100%" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ display: "none" }}>ID</th> {/* hidden */}
            <th>Product</th>
            <th>Quantity</th>
            <th>User</th>
            <th>Date & Time</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>No stock in data</td>
            </tr>
          ) : (
            transactions.map(tx => (
              <tr key={tx.id}>
                <td style={{ display: "none" }}>{tx.id}</td> {/* hidden */}
                <td>{tx.product_name}</td>
                <td>{tx.quantity}</td>
                <td>{tx.user_name}</td>
                <td>{tx.dateTimeStr}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}