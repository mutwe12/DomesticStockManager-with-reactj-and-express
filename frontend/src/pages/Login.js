import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://girubuzima.co.rw/api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // ✅ loading state
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      return alert("Shyiramo username na password");
    }

    try {
      setLoading(true); // start loading

      const res = await axios.post(`${API}/login.php`, { username, password });

      if (res.data.success) {
        const user = res.data.user;
        localStorage.setItem("user", JSON.stringify(user));
        if (onLogin) onLogin(user);

        navigate(user.role === "admin" ? "/dashboard" : "/pos");
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Ntibyashobotse kwinjira");
    } finally {
      setLoading(false); // stop loading
    }
  };

  return (
    <div style={{
      display:"flex",
      justifyContent:"center",
      alignItems:"center",
      height:"100vh",
      backgroundColor:"#f3f4f6"
    }}>
      <div style={{
        background:"white",
        padding:"40px",
        borderRadius:"10px",
        boxShadow:"0 4px 12px rgba(0,0,0,0.1)",
        width:"300px",
        textAlign:"center",
        position:"relative"
      }}>
        <h2 style={{ marginBottom:"20px" }}>Injira</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={e=>setUsername(e.target.value)}
            style={{ width:"100%", padding:"10px", marginBottom:"15px", borderRadius:"5px", border:"1px solid #ccc" }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e=>setPassword(e.target.value)}
            style={{ width:"100%", padding:"10px", marginBottom:"20px", borderRadius:"5px", border:"1px solid #ccc" }}
          />
          <button
            type="submit"
            disabled={loading} // ✅ disable while loading
            style={{
              width:"100%",
              padding:"10px",
              backgroundColor:"#009d8e",
              color:"white",
              border:"none",
              borderRadius:"5px",
              cursor:loading ? "not-allowed" : "pointer",
              position:"relative"
            }}
          >
            {loading ? "Birimo kwinjira..." : "Injira"}
            {loading && <span className="spinner-button"></span>} {/* spinner */}
          </button>
        </form>

        {/* Overlay spinner */}
        {loading && (
          <div className="overlay-spinner">
            <div className="spinner"></div>
          </div>
        )}
      </div>

      <style>
        {`
          .spinner {
            width:40px;
            height:40px;
            border:4px solid #ccc;
            border-top:4px solid #009d8e;
            border-radius:50%;
            animation:spin 1s linear infinite;
            margin:auto;
          }

          .overlay-spinner {
            position:absolute;
            top:0;
            left:0;
            right:0;
            bottom:0;
            background: rgba(255,255,255,0.7);
            display:flex;
            justify-content:center;
            align-items:center;
            border-radius:10px;
          }

          .spinner-button {
            width:16px;
            height:16px;
            border:2px solid white;
            border-top:2px solid #66ffd5;
            border-radius:50%;
            animation:spin 1s linear infinite;
            display:inline-block;
            margin-left:8px;
            vertical-align:middle;
          }

          @keyframes spin {
            0%{ transform:rotate(0deg); }
            100%{ transform:rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}