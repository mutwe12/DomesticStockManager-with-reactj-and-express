// src/components/Footer.js
import React from "react";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#1e293b",
        color: "white",
        padding: "15px",
        textAlign: "center",
        fontSize: "14px",
        position: "fixed",
        bottom: 0,
        width: "100%",
        boxShadow: "0 -2px 5px rgba(0,0,0,0.1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "5px",
      }}
    >
      <div>© {new Date().getFullYear()} girubuzima. All rights reserved.</div>
      <div style={{ fontSize: "12px", fontStyle: "italic" }}>
        Developed by Mutwe for ❤️
      </div>
    </footer>
  );
}
