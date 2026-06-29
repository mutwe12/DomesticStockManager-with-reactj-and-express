import { useState, useEffect } from "react";
import axios from "axios";

// ✅ PHP API base URL
const API = "https://girubuzima.co.rw/api";

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState({
    product_id: "",
    product_name: "",
    quantity: "",
    price: 0,
    stock: 0,
    buying_price: 0
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [loadingCheckout, setLoadingCheckout] = useState(false); // ✅ loading state

  // ===== FETCH PRODUCTS =====
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API}/get_products.php`);
      const productsData = Array.isArray(res.data.data) ? res.data.data : [];
      const processed = productsData.map(p => ({
        ...p,
        stock: parseFloat(p.stock),
        selling_price: parseFloat(p.selling_price),
        buying_price: parseFloat(p.buying_price)
      }));
      setProducts(processed);
    } catch (err) {
      console.error("Fetch products error:", err);
      setProducts([]);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ===== UPDATE TOTALS =====
  useEffect(() => {
    let revenue = 0;
    let profit = 0;
    cart.forEach(item => {
      revenue += item.total;
      profit += item.profit;
    });
    setTotalRevenue(revenue);
    setTotalProfit(profit);
  }, [cart]);

  // ===== SELECT PRODUCT =====
  const handleSelect = (e) => {
    const prod = products.find(p => parseInt(p.id) === parseInt(e.target.value));
    if (!prod) return setSelectedProduct({ product_id: "", product_name: "", quantity: "", price: 0, stock: 0, buying_price: 0 });

    setSelectedProduct({
      product_id: prod.id,
      product_name: prod.product_name,
      quantity: "",
      price: prod.selling_price,
      stock: prod.stock,
      buying_price: prod.buying_price
    });
  };

  const handleQuantityChange = (e) => {
    const val = parseFloat(e.target.value);
    setSelectedProduct({ ...selectedProduct, quantity: isNaN(val) ? "" : val });
  };

  const handlePriceChange = (e) => {
    const val = parseFloat(e.target.value);
    setSelectedProduct({ ...selectedProduct, price: isNaN(val) ? "" : val });
  };

  // ===== ADD TO CART =====
  const addToCart = () => {
    const { product_id, product_name, quantity, price, stock, buying_price } = selectedProduct;

    if (!product_id) return alert("Hitamo igicuruzwa");
    if (!quantity || quantity <= 0) return alert("Shyiramo ingano nziza");
    if (quantity > stock) return alert("Ntibihagije muri stock");

    const profit = quantity * (price - buying_price);
    const existingIndex = cart.findIndex(c => c.product_id === product_id);
    let newCart = [...cart];

    if (existingIndex >= 0) {
      const updatedQty = newCart[existingIndex].quantity + quantity;
      if (updatedQty > stock) return alert("Ntibihagije muri stock kugira ngo wongere");
      newCart[existingIndex] = {
        ...newCart[existingIndex],
        quantity: updatedQty,
        total: updatedQty * price,
        profit: updatedQty * (price - buying_price)
      };
    } else {
      newCart.push({ product_id, product_name, quantity, price, total: quantity * price, profit });
    }

    setCart(newCart);

    // ✅ Immediately reduce stock in products list
    setProducts(prev =>
      prev.map(p => p.id === product_id ? { ...p, stock: p.stock - quantity } : p)
    );

    setSelectedProduct({ product_id: "", product_name: "", quantity: "", price: 0, stock: 0, buying_price: 0 });
    setSearchTerm("");
  };

  // ===== REMOVE ITEM =====
  const removeFromCart = (id) => {
    const item = cart.find(c => c.product_id === id);
    if (item) {
      // Restore stock
      setProducts(prev =>
        prev.map(p => p.id === id ? { ...p, stock: p.stock + item.quantity } : p)
      );
    }
    setCart(cart.filter(c => c.product_id !== id));
  };

  // ===== CHECKOUT =====
  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Cart irashaka ibintu");

    try {
      setLoadingCheckout(true); // ✅ start loading

      const res = await axios.post(`${API}/checkout.php`, cart, {
        headers: { "Content-Type": "application/json" }
      });

      if (res.data.success) {
        alert("Ubucuruzi bwanditswe neza!");
        setTotalRevenue(prev => prev + (res.data.totalRevenue || 0));
        setTotalProfit(prev => prev + (res.data.totalProfit || 0));
        setCart([]);
        fetchProducts();
      } else {
        alert(res.data.message || "Gucuruza byanze");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert(err.response?.data?.message || "Gucuruza byanze");
    } finally {
      setLoadingCheckout(false); // ✅ stop loading
    }
  };

  // ===== FILTER PRODUCTS =====
  const filteredProducts = products.filter(p =>
    p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) && p.stock > 0
  );

  return (
    <div style={{ padding: 20 }}>
      <h1>POS (Aho Gucururiza)</h1>

      {/* PRODUCT SELECTION */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Shakisha igicuruzwa..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ width: 200, marginRight: 10 }}
        />
        {filteredProducts.length === 0 ? (
          <span style={{ color: "red" }}>All products are sold out!</span>
        ) : (
          <select value={selectedProduct.product_id} onChange={handleSelect} style={{ marginRight: 10 }}>
            <option value="">--Hitamo--</option>
            {filteredProducts.map(p => (
              <option key={p.id} value={p.id}>
                {p.product_name} (Stock: {p.stock})
              </option>
            ))}
          </select>
        )}
        <input
          type="number"
          step="any"
          min="0"
          value={selectedProduct.quantity}
          onChange={handleQuantityChange}
          style={{ width: 80, marginRight: 10 }}
          placeholder="Qty/price"
        />
        <input
          type="number"
          step="any"
          min="0"
          value={selectedProduct.price}
          onChange={handlePriceChange}
          style={{ width: 80, marginRight: 10 }}
          placeholder="Price"
        />
        <button onClick={addToCart} disabled={filteredProducts.length === 0}>Gurisha</button>
      </div>

      {/* CART */}
      <h2>Ibigurishwa</h2>
      {cart.length === 0 ? (
        <p>Shyiramo ibigiye kugurishwa</p>
      ) : (
        <table border="1" cellPadding="5" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>Izina</th>
              <th>Ingano</th>
              <th>Igiciro</th>
              <th>Total</th>
              <th>Profit</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {cart.map(c => (
              <tr key={c.product_id}>
                <td>{c.product_name}</td>
                <td>{c.quantity}</td>
                <td>{c.price.toFixed(2)}</td>
                <td>{c.total.toFixed(2)}</td>
                <td>{c.profit.toFixed(2)}</td>
                <td><button onClick={() => removeFromCart(c.product_id)}>Kuraho</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <br />
      <button
        onClick={handleCheckout}
        disabled={cart.length === 0 || loadingCheckout}
        style={{ position: "relative", paddingRight: 30 }}
      >
        {loadingCheckout ? "Birimo kurangiza..." : "Kurangiza Ubucuruzi"}
        {loadingCheckout && <span className="spinner-btn"></span>}
      </button>

      {/* TOTALS */}
      <h2>Incamake</h2>
      <p>Ibyacurujwe byose: {totalRevenue.toFixed(2)}</p>
      <p>Inyungu yose: {totalProfit.toFixed(2)}</p>

      <style>{`
        .spinner-btn {
          width:16px;
          height:16px;
          border:2px solid white;
          border-top:2px solid #66ffd5;
          border-radius:50%;
          animation:spin 1s linear infinite;
          display:inline-block;
          position:absolute;
          right:10px;
          top:50%;
          transform:translateY(-50%);
        }

        @keyframes spin {
          0% { transform:rotate(0deg); }
          100% { transform:rotate(360deg); }
        }
      `}</style>
    </div>
  );
}