import { useState, useEffect } from "react";
import axios from "axios";

// ✅ PHP API base URL
const API = "https://girubuzima.co.rw/api";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    product_name: "",
    unit: "",
    buying_price: "",
    selling_price: "",
    stock: ""
  });

  const [editingProduct, setEditingProduct] = useState(null);

  const [stockForm, setStockForm] = useState({
    product_id: "",
    quantity: ""
  });

  // ===== FETCH PRODUCTS =====
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/get_products.php`);
      setProducts(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Fetch products error:", err);
      alert("Ntibyakunze kubona ibicuruzwa");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ===== HANDLE FORM CHANGE =====
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleStockChange = (e) => {
    setStockForm({ ...stockForm, [e.target.name]: e.target.value });
  };

  // ===== ADD / UPDATE PRODUCT =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { product_name, unit, buying_price, selling_price, stock } = form;

    if (!product_name || !unit || !buying_price || !selling_price) {
      return alert("All fields are required");
    }

    try {
      if (editingProduct) {
        // ===== UPDATE PRODUCT =====
        const res = await axios.post(`${API}/update_product.php?id=${editingProduct.id}`, {
          product_name,
          unit,
          buying_price: parseFloat(buying_price),
          selling_price: parseFloat(selling_price)
        });

        if (!res.data.success) throw new Error(res.data.message || "Failed to update product");

        alert("Product updated successfully");
        setEditingProduct(null);

      } else {
        // ===== ADD PRODUCT =====
        const res = await axios.post(`${API}/add_product.php`, {
          product_name,
          unit,
          buying_price: parseFloat(buying_price),
          selling_price: parseFloat(selling_price)
        });

        if (!res.data.success) throw new Error(res.data.message || "Failed to add product");

        const newId = res.data.product.id;

        // ===== ADD INITIAL STOCK =====
        if (stock && parseFloat(stock) > 0) {
          await axios.post(`${API}/update_stock.php`, {
            product_id: parseInt(newId),
            quantity: parseFloat(stock)
          });
        }

        alert("Product added successfully");
      }

      // ===== RESET FORM =====
      setForm({ product_name: "", unit: "", buying_price: "", selling_price: "", stock: "" });
      fetchProducts();

    } catch (err) {
      console.error("Submit error:", err);
      alert(err.response?.data?.message || err.message || "Failed to save product");
    }
  };

  // ===== EDIT PRODUCT =====
  const handleEdit = (product) => {
    setEditingProduct(product);
    setForm({
      product_name: product.product_name,
      unit: product.unit,
      buying_price: product.buying_price,
      selling_price: product.selling_price,
      stock: "" // stock cannot be edited here
    });
  };

  // ===== DELETE PRODUCT =====
  const handleDelete = async (id) => {
    if (!window.confirm("Urashaka gusiba iki gicuruzwa?")) return;

    try {
      const res = await axios.delete(`${API}/delete_product.php`, { data: { id } });

      if (res.data.error) throw new Error(res.data.error);

      alert(res.data.message || "Product deactivated successfully");
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.error || err.message || "Ntibyashobotse gusiba product");
    }
  };

  // ===== STOCK IN =====
  const handleStockSubmit = async (e) => {
    e.preventDefault();
    if (!stockForm.product_id || !stockForm.quantity) {
      return alert("Select product and enter quantity");
    }

    try {
      const res = await axios.post(`${API}/update_stock.php`, {
        product_id: parseInt(stockForm.product_id),
        quantity: parseFloat(stockForm.quantity)
      });

      if (!res.data.success) throw new Error(res.data.message || "Failed to update stock");

      alert("Stock updated successfully");
      setStockForm({ product_id: "", quantity: "" });
      fetchProducts();
    } catch (err) {
      console.error("Stock in error:", err);
      alert(err.response?.data?.message || err.message || "Stock update failed");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Ibicuruzwa byose hamwe</h1>

      {/* ===== ADD / UPDATE PRODUCT FORM ===== */}
      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <input name="product_name" placeholder="Izina" value={form.product_name} onChange={handleChange} />
        <input name="unit" placeholder="Unit kg/pc" value={form.unit} onChange={handleChange} />
        <input name="buying_price" type="number" step="0.01" min="0" placeholder="Igiciro naguzeho/unit" value={form.buying_price} onChange={handleChange} />
        <input name="selling_price" type="number" step="0.01" min="0" placeholder="Igiciro ncuririzaho/unit" value={form.selling_price} onChange={handleChange} />
        {!editingProduct && <input name="stock" type="number" step="0.01" min="0" placeholder="Ububiko dutangiranye" value={form.stock} onChange={handleChange} />}
        <button type="submit">{editingProduct ? "Update Product" : "Add Product"}</button>
        {editingProduct && <button type="button" onClick={() => { setEditingProduct(null); setForm({ product_name: "", unit: "", buying_price: "", selling_price: "", stock: "" }); }}>Cancel</button>}
      </form>

      {/* ===== STOCK IN FORM ===== */}
      <form onSubmit={handleStockSubmit} style={{ marginBottom: 20 }}>
        <select name="product_id" value={stockForm.product_id} onChange={handleStockChange}>
          <option value="">Hitamo igicuruzwa</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.product_name} (Stock: {p.stock})</option>)}
        </select>
        <input type="number" step="0.01" min="0" name="quantity" placeholder="Quantity" value={stockForm.quantity} onChange={handleStockChange} />
        <button type="submit">Ongera Stock</button>
      </form>

      {/* ===== PRODUCTS TABLE ===== */}
      {loading ? <p>Loading products...</p> :
        <table border="1" width="100%" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ display: "none" }}>ID</th> {/* Hide header */}
              <th>Izina</th>
              <th>Unit/price</th>
              <th>Buying price/unit</th>
              <th>Selling price/unit</th>
              <th>Stock </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td style={{ display: "none" }}>{p.id}</td> {/* Hide ID column */}
                <td>{p.product_name}</td>
                <td>{p.unit}</td>
                <td>{p.buying_price}</td>
                <td>{p.selling_price}</td>
                <td>{p.stock}</td>
                <td>
                  <button onClick={() => handleEdit(p)}>Update</button>
                  {p.stock > 0 || p.is_active === 0 ? (
                    <span style={{ color: "gray", fontSize: "12px", marginLeft: "5px" }}>
                      {p.stock > 0 ? "Cannot delete: stock exists" : "Already inactive"}
                    </span>
                  ) : (
                    <button onClick={() => handleDelete(p.id)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>
  );
}