import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import * as XLSX from "xlsx";

const API = process.env.REACT_APP_API_URL || "https://girubuzima.co.rw/api";

export default function SalesReport() {
  const [sales, setSales] = useState([]);
  const [totalsPerProduct, setTotalsPerProduct] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [productChartData, setProductChartData] = useState([]);
  const [totals, setTotals] = useState({ revenue: 0, profit: 0, quantity: 0 });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchSales = async () => {
    try {
      const res = await axios.get(`${API}/sales.php`);
      let data = Array.isArray(res.data.data) ? res.data.data : [];
      let totalsPerProd = Array.isArray(res.data.totals_per_product) ? res.data.totals_per_product : [];

      // Format dates & numbers
      data = data.map(s => {
        const dateObj = s.date ? new Date(s.date.replace(" ", "T")) : null;
        return {
          ...s,
          quantity: Number(s.quantity || 0),
          price: Number(s.price || 0),
          total: Number(s.total || 0),
          buying_price: Number(s.buying_price || 0),
          dateTimeStr: dateObj
            ? dateObj.toLocaleDateString("en-GB") + " " + dateObj.toLocaleTimeString("en-GB", { hour12: false })
            : "",
          dateOnly: s.date ? s.date.split(" ")[0] : ""
        };
      });

      if (fromDate) data = data.filter(s => s.dateOnly >= fromDate);
      if (toDate) data = data.filter(s => s.dateOnly <= toDate);

      // Calculate overall totals
      let revenueSum = 0, profitSum = 0, quantitySum = 0;
      data.forEach(s => {
        const profit = s.total - s.buying_price * s.quantity;
        revenueSum += s.total;
        profitSum += profit;
        quantitySum += s.quantity;
      });

      // Chart data: daily revenue & profit
      const grouped = {};
      data.forEach(s => {
        const date = s.dateOnly || "Unknown";
        const profit = s.total - s.buying_price * s.quantity;
        if (!grouped[date]) grouped[date] = { revenue: 0, profit: 0 };
        grouped[date].revenue += s.total;
        grouped[date].profit += profit;
      });

      // Chart data: product sales quantity
      const prodChartMap = {};
      totalsPerProd.forEach(p => {
        prodChartMap[p.product_name] = p.quantity_sold;
      });
      const prodChartArr = Object.keys(prodChartMap).map(name => ({
        product_name: name,
        quantity_sold: prodChartMap[name]
      }));

      setSales(data);
      setTotalsPerProduct(totalsPerProd);
      setTotals({ revenue: revenueSum, profit: profitSum, quantity: quantitySum });
      setChartData(Object.keys(grouped).map(date => ({ date, revenue: grouped[date].revenue, profit: grouped[date].profit })));
      setProductChartData(prodChartArr);

    } catch (err) {
      console.error("Error fetching sales:", err);
      setSales([]);
      setTotalsPerProduct([]);
      setChartData([]);
      setProductChartData([]);
      setTotals({ revenue: 0, profit: 0, quantity: 0 });
    }
  };

  useEffect(() => {
    fetchSales();
  }, [fromDate, toDate]);

  const handleToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setFromDate(today);
    setToDate(today);
  };

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- Sheet 1: Sales Table ---
    const wsSalesData = [
      ["ID", "Product", "Quantity", "Price", "Total", "Profit", "Date & Time"]
    ];
    sales.forEach(s => wsSalesData.push([
      s.id, s.product_name, s.quantity, s.price.toFixed(2), s.total.toFixed(2),
      (s.total - s.buying_price * s.quantity).toFixed(2), s.dateTimeStr
    ]));
    const wsSales = XLSX.utils.aoa_to_sheet(wsSalesData);
    XLSX.utils.book_append_sheet(wb, wsSales, "Sales");

    // --- Sheet 2: Sales Per Product ---
    const wsPerProdData = [
      ["Product", "Quantity Sold", "Revenue", "Profit"]
    ];
    totalsPerProduct.forEach(p =>
      wsPerProdData.push([
        p.product_name,
        p.quantity_sold,
        p.revenue.toFixed(2),
        p.profit.toFixed(2)
      ])
    );
    wsPerProdData.push([
      "GRAND TOTAL",
      totals.quantity,
      totals.revenue.toFixed(2),
      totals.profit.toFixed(2)
    ]);
    const wsPerProd = XLSX.utils.aoa_to_sheet(wsPerProdData);
    XLSX.utils.book_append_sheet(wb, wsPerProd, "Totals Per Product");

    XLSX.writeFile(wb, "SalesReport.xlsx");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Sales Report</h1>

      <div style={{ marginBottom: 20 }}>
        <label>From:</label>
        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <label style={{ marginLeft: 10 }}>To:</label>
        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        <button onClick={handleToday} style={{ marginLeft: 10 }}>Today</button>
        <button onClick={exportExcel} style={{ marginLeft: 10 }}>Export Excel</button>
      </div>

      <h2>Total Revenue: {totals.revenue.toFixed(2)}</h2>
      <h2>Total Profit: {totals.profit.toFixed(2)}</h2>
      <h2>Total Products Sold: {totals.quantity}</h2>

      <h3>Daily Revenue & Profit</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="revenue" fill="#009d8e" />
          <Bar dataKey="profit" fill="#f59e0b" />
        </BarChart>
      </ResponsiveContainer>

      <h3>Top Selling Products (Quantity)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={productChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="product_name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="quantity_sold" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>

      <h3>All Sales</h3>
      <table border="1" cellPadding="5" style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr>
            <th>ID</th><th>Product</th><th>Quantity</th><th>Price</th><th>Total</th><th>Profit</th><th>Date & Time</th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 ? (
            <tr><td colSpan="7" align="center">No sales data</td></tr>
          ) : (
            sales.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.product_name}</td>
                <td>{s.quantity}</td>
                <td>{s.price.toFixed(2)}</td>
                <td>{s.total.toFixed(2)}</td>
                <td>{(s.total - s.buying_price * s.quantity).toFixed(2)}</td>
                <td>{s.dateTimeStr}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <h3>Sales Per Product</h3>
      <table border="1" cellPadding="5" style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr><th>Product</th><th>Quantity Sold</th><th>Revenue</th><th>Profit</th></tr>
        </thead>
        <tbody>
          {totalsPerProduct.length === 0 ? (
            <tr><td colSpan="4" align="center">No data</td></tr>
          ) : (
            totalsPerProduct.map(p => (
              <tr key={p.product_name}>
                <td>{p.product_name}</td>
                <td>{p.quantity_sold}</td>
                <td>{p.revenue.toFixed(2)}</td>
                <td>{p.profit.toFixed(2)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}