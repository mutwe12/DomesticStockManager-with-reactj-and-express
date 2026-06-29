import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import * as XLSX from "xlsx";

const API = process.env.REACT_APP_API_URL || "https://girubuzima.co.rw/api";

export default function SalesReport() {
  const [sales, setSales] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [totals, setTotals] = useState({ revenue: 0, profit: 0, quantity: 0 });
  const [soldPerProduct, setSoldPerProduct] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchSales = async () => {
    try {
      const res = await axios.get(`${API}/sales.php`);
      // API returns { data: [...] }
      let data = Array.isArray(res.data.data) ? res.data.data : [];

      // Map numeric fields & format dates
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

      // Apply date filters
      if (fromDate) data = data.filter(s => s.dateOnly >= fromDate);
      if (toDate) data = data.filter(s => s.dateOnly <= toDate);

      setSales(data);

      // Calculate totals & per-product stats
      let revenueSum = 0, profitSum = 0, quantitySum = 0;
      const productMap = {};

      data.forEach(s => {
        const profit = s.total - s.buying_price * s.quantity;
        revenueSum += s.total;
        profitSum += profit;
        quantitySum += s.quantity;

        if (!productMap[s.product_name]) productMap[s.product_name] = { quantity: 0, revenue: 0, profit: 0 };
        productMap[s.product_name].quantity += s.quantity;
        productMap[s.product_name].revenue += s.total;
        productMap[s.product_name].profit += profit;
      });

      setTotals({ revenue: revenueSum, profit: profitSum, quantity: quantitySum });
      setSoldPerProduct(
        Object.keys(productMap).map(name => ({
          product_name: name,
          quantity_sold: productMap[name].quantity,
          revenue_generated: productMap[name].revenue,
          profit_generated: productMap[name].profit
        }))
      );

      // Prepare chart data (daily revenue & profit)
      const grouped = {};
      data.forEach(s => {
        const date = s.dateOnly || "Unknown";
        const profit = s.total - s.buying_price * s.quantity;
        if (!grouped[date]) grouped[date] = { revenue: 0, profit: 0 };
        grouped[date].revenue += s.total;
        grouped[date].profit += profit;
      });

      setChartData(Object.keys(grouped).map(date => ({ date, revenue: grouped[date].revenue, profit: grouped[date].profit })));
    } catch (err) {
      console.error("Error fetching sales:", err);
      setSales([]);
      setChartData([]);
      setTotals({ revenue: 0, profit: 0, quantity: 0 });
      setSoldPerProduct([]);
    }
  };

  useEffect(() => { fetchSales(); }, [fromDate, toDate]);

  const handleToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setFromDate(today);
    setToDate(today);
  };

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Per Product
    const wsData = [["Product", "Quantity Sold", "Revenue", "Profit"]];
    soldPerProduct.forEach(p =>
      wsData.push([p.product_name, p.quantity_sold, p.revenue_generated.toFixed(2), p.profit_generated.toFixed(2)])
    );
    wsData.push(["GRAND TOTAL", totals.quantity, totals.revenue.toFixed(2), totals.profit.toFixed(2)]);
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, "Sales_Per_Product");

    // Sheet 2: Detailed Sales
    const ws2Data = [["ID","Product","Quantity","Price","Total","Profit","Date & Time"]];
    sales.forEach(s =>
      ws2Data.push([
        s.id,
        s.product_name,
        s.quantity,
        s.price.toFixed(2),
        s.total.toFixed(2),
        (s.total - s.buying_price * s.quantity).toFixed(2),
        s.dateTimeStr
      ])
    );
    const ws2 = XLSX.utils.aoa_to_sheet(ws2Data);
    XLSX.utils.book_append_sheet(wb, ws2, "Sales_Detail");

    XLSX.writeFile(wb, "SalesReport.xlsx");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Sales Report</h1>

      {/* Filters */}
      <div style={{ marginBottom: 20 }}>
        <label>From:</label>
        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <label style={{ marginLeft: 10 }}>To:</label>
        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        <button onClick={handleToday} style={{ marginLeft: 10 }}>Today</button>
        <button onClick={exportExcel} style={{ marginLeft: 10 }}>Export Excel</button>
      </div>

      {/* Totals */}
      <h2>Total Revenue: {totals.revenue.toFixed(2)}</h2>
      <h2>Total Profit: {totals.profit.toFixed(2)}</h2>
      <h2>Total Products Sold: {totals.quantity}</h2>

      {/* Chart */}
      <h3>Daily Revenue & Profit</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="revenue" fill="#009d8e" />
          <Bar dataKey="profit" fill="#f59e0b" />
        </BarChart>
      </ResponsiveContainer>

      {/* Sold per product */}
      <h3>Sales Per Product</h3>
      <table border="1" cellPadding="5" style={{ width:"100%", marginTop:10 }}>
        <thead>
          <tr><th>Product</th><th>Quantity Sold</th><th>Revenue</th><th>Profit</th></tr>
        </thead>
        <tbody>
          {soldPerProduct.length === 0 ? <tr><td colSpan="4" style={{textAlign:"center"}}>No data</td></tr>
          : soldPerProduct.map(p => (
            <tr key={p.product_name}>
              <td>{p.product_name}</td>
              <td>{p.quantity_sold}</td>
              <td>{p.revenue_generated.toFixed(2)}</td>
              <td>{p.profit_generated.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Detailed sales table */}
      <h3>Sales Table</h3>
      <table border="1" cellPadding="5" style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr>
            <th>ID</th><th>Product</th><th>Quantity</th><th>Price</th><th>Total</th><th>Profit</th><th>Date & Time</th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 ? <tr><td colSpan="7" style={{ textAlign:"center" }}>No sales data</td></tr>
          : sales.map(s => (
            <tr key={s.id}>
              <td>{s.id}</td>
              <td>{s.product_name}</td>
              <td>{s.quantity}</td>
              <td>{s.price.toFixed(2)}</td>
              <td>{s.total.toFixed(2)}</td>
              <td>{(s.total - s.buying_price * s.quantity).toFixed(2)}</td>
              <td>{s.dateTimeStr}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}