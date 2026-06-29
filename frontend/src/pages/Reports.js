import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import * as XLSX from "xlsx";

const API = process.env.REACT_APP_API_URL || "https://girubuzima.co.rw/api";

function Reports() {
  const [sales, setSales] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalProductsSold, setTotalProductsSold] = useState(0);
  const [soldPerProduct, setSoldPerProduct] = useState([]);

  const [stockTransactions, setStockTransactions] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ===============================
  // Fetch Sales Data
  // ===============================
  const fetchSales = async () => {
    try {
      const res = await axios.get(`${API}/sales.php`);
      let data = Array.isArray(res.data) ? res.data : [];

      // Convert dates
      data = data.map(s => {
        const dateObj = s.date ? new Date(s.date.replace(" ", "T")) : null;
        return {
          ...s,
          quantity: Number(s.quantity || 0),
          price: Number(s.price || 0),
          total: Number(s.total || 0),
          buying_price: Number(s.buying_price || 0),
          dateTimeStr: dateObj ? dateObj.toLocaleString("en-GB", { hour12: false }) : "",
          dateOnly: s.date ? s.date.split(" ")[0] : ""
        };
      });

      // Apply date filters
      if (fromDate) data = data.filter(s => s.dateOnly >= fromDate);
      if (toDate) data = data.filter(s => s.dateOnly <= toDate);

      setSales(data);

      // Calculate totals
      let revenueSum = 0, profitSum = 0, productsSum = 0;
      const productMap = {};

      data.forEach(s => {
        const profit = s.total - s.buying_price * s.quantity;
        revenueSum += s.total;
        profitSum += profit;
        productsSum += s.quantity;

        if (!productMap[s.product_name]) {
          productMap[s.product_name] = { quantity: 0, revenue: 0, profit: 0 };
        }
        productMap[s.product_name].quantity += s.quantity;
        productMap[s.product_name].revenue += s.total;
        productMap[s.product_name].profit += profit;
      });

      setTotalRevenue(revenueSum);
      setTotalProfit(profitSum);
      setTotalProductsSold(productsSum);

      setSoldPerProduct(
        Object.keys(productMap).map(name => ({
          product_name: name,
          quantity_sold: productMap[name].quantity,
          revenue_generated: productMap[name].revenue,
          profit_generated: productMap[name].profit
        }))
      );

      // Chart
      const grouped = {};
      data.forEach(s => {
        const date = s.dateOnly || "Unknown";
        const profit = s.total - s.buying_price * s.quantity;
        if (!grouped[date]) grouped[date] = { revenue: 0, profit: 0 };
        grouped[date].revenue += s.total;
        grouped[date].profit += profit;
      });

      setChartData(
        Object.keys(grouped).map(date => ({
          date,
          revenue: grouped[date].revenue,
          profit: grouped[date].profit
        }))
      );

    } catch (err) {
      console.error("Error fetching sales:", err);
      setSales([]);
      setChartData([]);
      setTotalRevenue(0);
      setTotalProfit(0);
      setTotalProductsSold(0);
      setSoldPerProduct([]);
    }
  };

  // ===============================
  // Fetch Stock Transactions
  // ===============================
  const fetchStockTransactions = async () => {
    try {
      const res = await axios.get(`${API}/stock_report.php`);
      const data = Array.isArray(res.data) ? res.data : [];
      setStockTransactions(data);
    } catch (err) {
      console.error("Error fetching stock transactions:", err);
      setStockTransactions([]);
    }
  };

  useEffect(() => {
    fetchSales();
    fetchStockTransactions();
  }, [fromDate, toDate]);

  const handleToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setFromDate(today);
    setToDate(today);
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // Sold per product sheet
    const wsData = [["Product", "Quantity Sold", "Revenue", "Profit"]];
    soldPerProduct.forEach(p => {
      wsData.push([
        p.product_name,
        p.quantity_sold,
        p.revenue_generated.toFixed(2),
        p.profit_generated.toFixed(2)
      ]);
    });
    wsData.push(["GRAND TOTAL", totalProductsSold, totalRevenue.toFixed(2), totalProfit.toFixed(2)]);
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, "Sales_Report");

    // Stock Transactions sheet
    const wsStock = XLSX.utils.json_to_sheet(stockTransactions);
    XLSX.utils.book_append_sheet(wb, wsStock, "Stock_Transactions");

    XLSX.writeFile(wb, "Reports.xlsx");
  };

  const printReport = () => window.print();

  return (
    <div style={{ padding: 20 }}>
      <h1>Reports</h1>

      <div style={{ marginBottom: 20 }}>
        <label>From: </label>
        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <label style={{ marginLeft: 10 }}>To: </label>
        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        <button style={{ marginLeft: 10 }} onClick={handleToday}>Today</button>
        <button style={{ marginLeft: 10 }} onClick={exportToExcel}>Export Excel</button>
        <button style={{ marginLeft: 10 }} onClick={printReport}>Print</button>
      </div>

      {/* Totals */}
      <h2>Total Revenue: {totalRevenue.toFixed(2)}</h2>
      <h2>Total Profit: {totalProfit.toFixed(2)}</h2>
      <h2>Total Products Sold: {totalProductsSold}</h2>

      {/* Revenue & Profit Chart */}
      <h3>Daily Revenue & Profit</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="revenue" fill="#009d8e" name="Revenue" />
          <Bar dataKey="profit" fill="#f59e0b" name="Profit" />
        </BarChart>
      </ResponsiveContainer>

      {/* Sales Table */}
      <h3>Sales Table</h3>
      <table border="1" cellPadding="5" style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Total</th>
            <th>Profit</th>
            <th>Date & Time</th>
          </tr>
        </thead>
        <tbody>
          {sales.length === 0 ? (
            <tr><td colSpan="7" style={{ textAlign: "center" }}>No sales data</td></tr>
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

      {/* Sold per product */}
      <h3>Total Sold Per Product</h3>
      <table border="1" cellPadding="5" style={{ width: "80%", marginTop: 10 }}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Quantity Sold</th>
            <th>Revenue</th>
            <th>Profit</th>
          </tr>
        </thead>
        <tbody>
          {soldPerProduct.map(p => (
            <tr key={p.product_name}>
              <td>{p.product_name}</td>
              <td>{p.quantity_sold}</td>
              <td>{p.revenue_generated.toFixed(2)}</td>
              <td>{p.profit_generated.toFixed(2)}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: "bold", backgroundColor: "#f3f4f6" }}>
            <td>GRAND TOTAL</td>
            <td>{totalProductsSold}</td>
            <td>{totalRevenue.toFixed(2)}</td>
            <td>{totalProfit.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      {/* Stock Transactions */}
      <h3>Stock Transactions</h3>
      <table border="1" cellPadding="5" style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Product</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Date & Time</th>
          </tr>
        </thead>
        <tbody>
          {stockTransactions.length === 0 ? (
            <tr><td colSpan="5" style={{ textAlign: "center" }}>No stock transactions</td></tr>
          ) : (
            stockTransactions.map(tx => (
              <tr key={tx.id}>
                <td>{tx.id}</td>
                <td>{tx.product_name}</td>
                <td>{tx.type}</td>
                <td>{tx.quantity}</td>
                <td>{new Date(tx.date.replace(" ", "T")).toLocaleString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

    </div>
  );
}

export default Reports;