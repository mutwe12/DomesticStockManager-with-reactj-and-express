import { useState } from "react";
import axios from "axios";

const API = "http://10.8.16.66:5000"; // PHP backend URL

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      return alert("Shyiramo username na password");
    }

    try {
      await axios.post(`${API}/register.php`, { username, password, role });
      alert("User yashyizweho neza!");
      setUsername("");
      setPassword("");
      setRole("user");
    } catch (err) {
      console.error(err);
      alert(err.response?.data || "Ntibyashobotse gushyiraho user");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Shyiraho User Nshya</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          marginTop: 20,
          padding: 15,
          border: "1px solid #ccc",
          borderRadius: 5,
        }}
      >
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ marginRight: 10 }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginRight: 10 }}
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ marginRight: 10 }}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <button type="submit">Shyiraho</button>
      </form>
    </div>
  );
}

export default Register;
