import { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

const API = process.env.REACT_APP_API_URL || "https://girubuzima.co.rw/api";

function StockOutReport() {
  const [transactions, setTransactions] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchStockOut = async () => {
    try {
      const res = await axios.get(`${API}/get_stockout_history.php`);

      // FIX: read data from API
      let data = Array.isArray(res.data.data) ? res.data.data : [];

      data = data.map(tx => ({
        ...tx,
        quantity: Number(tx.quantity || 0),
        dateTimeStr: tx.date
          ? new Date(tx.date.replace(" ", "T")).toLocaleString("en-GB", { hour12: false })
          : "",
        dateOnly: tx.date ? tx.date.split(" ")[0] : ""
      }));

      // Date filter
      if (fromDate) data = data.filter(tx => tx.dateOnly >= fromDate);
      if (toDate) data = data.filter(tx => tx.dateOnly <= toDate);

      setTransactions(data);

    } catch (err) {
      console.error("Error fetching stock out:", err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchStockOut();
  }, [fromDate, toDate]);

  const handleToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setFromDate(today);
    setToDate(today);
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    const ws = XLSX.utils.json_to_sheet(
      transactions.map(tx => ({
        ID: tx.id,
        Product: tx.product_name,
        Quantity: tx.quantity,
        User: tx.user_name,
        Date: tx.dateTimeStr
      }))
    );

    XLSX.utils.book_append_sheet(wb, ws, "StockOut_Report");
    XLSX.writeFile(wb, "StockOutReport.xlsx");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Stock Out Report</h1>

      {/* Filters */}
      <div style={{ marginBottom: 20 }}>
        <label>From:</label>
        <input
          type="date"
          value={fromDate}
          onChange={e => setFromDate(e.target.value)}
        />

        <label style={{ marginLeft: 10 }}>To:</label>
        <input
          type="date"
          value={toDate}
          onChange={e => setToDate(e.target.value)}
        />

        <button style={{ marginLeft: 10 }} onClick={handleToday}>
          Today
        </button>

        <button style={{ marginLeft: 10 }} onClick={exportToExcel}>
          Export Excel
        </button>

        <button style={{ marginLeft: 10 }} onClick={() => window.print()}>
          Print
        </button>
      </div>

      {/* Table */}
      {/* Screen table */}
<table border="1" width="100%">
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
    {transactions.map(tx => (
      <tr key={tx.id}>
        <td style={{ display: "none" }}>{tx.id}</td> {/* hidden */}
        <td>{tx.product_name}</td>
        <td>{tx.quantity}</td>
        <td>{tx.user_name}</td>
        <td>{tx.dateTimeStr}</td>
      </tr>
    ))}
  </tbody>
</table>
    </div>
  );
}

export default StockOutReport;