import { useState, useEffect } from "react";
import axios from "axios";

const API_PRODUCTS = "/api/get_products.php";
const API_STOCK_OUT = "/api/stock_out.php";

function StockOut({ userId = 1 }) { // pass userId if you have auth
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ product_id: "", quantity: "" });
  const [loading, setLoading] = useState(false);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_PRODUCTS);
      setProducts(res.data.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Submit stock out
  const handleSubmit = async () => {
    const product_id = parseInt(form.product_id);
    const quantity = parseFloat(form.quantity);

    if (!product_id || isNaN(quantity) || quantity <= 0) {
      return alert("Hitamo igicuruzwa kandi shyiramo ingano nziza");
    }

    const selected = products.find(p => p.id === product_id);
    if (!selected) return alert("Igicuruzwa nticyabonetse");
    if (quantity > parseFloat(selected.stock)) {
      return alert("Ntibishoboka gukuramo ingano irenze stock");
    }

    setLoading(true);
    try {
      const res = await axios.post(API_STOCK_OUT, { product_id, quantity, user_id: userId });

      if (res.data.success) {
        alert(res.data.message);

        // Update product stock in local state
        setProducts(products.map(p => 
          p.id === product_id ? { ...p, stock: res.data.updatedStock } : p
        ));

        setForm({ product_id: "", quantity: "" });
      } else {
        alert(res.data.message || "Gukuramo stock byanze");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Gukuramo stock byanze");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Stock Out / Ugurisha</h1>

      <form
        onSubmit={e => { e.preventDefault(); handleSubmit(); }}
        style={{ display: "flex", gap: 10, alignItems: "center" }}
      >
        <select
          value={form.product_id}
          onChange={e => setForm({ ...form, product_id: e.target.value })}
          style={{ minWidth: 250 }}
        >
          <option value="">Hitamo igicuruzwa</option>
          {products.map(p => (
            <option key={p.id} value={p.id}>
              {p.product_name} ({p.unit}) - Stock: {p.stock} - Igiciro: {p.selling_price}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="any"
          min="0"
          placeholder="Ingano"
          value={form.quantity}
          onChange={e => setForm({ ...form, quantity: e.target.value })}
          style={{ width: 100 }}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Biri gukorwa..." : "Sohora / Ugurisha"}
        </button>
      </form>
    </div>
  );
}

export default StockOut;