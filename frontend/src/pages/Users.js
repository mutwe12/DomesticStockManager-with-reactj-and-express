import { useState, useEffect } from "react";
import axios from "axios";

const API = "https://girubuzima.co.rw/api"; // PHP backend base URL

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  // ===============================
  // Fetch All Users
  // ===============================
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users.php`);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching users:", err);
      alert("Ntibyakunze kubona abakozi / users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ===============================
  // Add New User
  // ===============================
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!username || !password) return alert("Shyiramo username na password");

    try {
      await axios.post(`${API}/register.php`, { username, password, role });

      alert("User yashyizweho neza!");
      setUsername("");
      setPassword("");
      setRole("user");
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data || "Ntibyashobotse gushyiraho user");
    }
  };

  // ===============================
  // Edit User Role
  // ===============================
  const handleEdit = async (user) => {
    const newRole = prompt("Shyiramo role nshya (user/admin):", user.role || "user");
    if (!newRole) return;

    try {
      await axios.put(`${API}/update_user.php?id=${user.id}`, { role: newRole });
      alert("Role yahindutse neza!");
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data || "Ntibyashobotse guhindura role");
    }
  };

  // ===============================
  // Delete User
  // ===============================
  const handleDelete = async (id) => {
    if (!window.confirm("Urashaka gusiba uyu user?")) return;

    try {
      await axios.delete(`${API}/delete_user.php?id=${id}`);
      alert("User yasibwe neza!");
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data || "Ntibyashobotse gusiba user");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>User Management</h1>

      {/* Add User Form */}
      <form
        onSubmit={handleAddUser}
        style={{
          marginBottom: 30,
          padding: 15,
          border: "1px solid #ccc",
          borderRadius: 5,
        }}
      >
        <h3>Shyiraho user nshya</h3>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          style={{ marginRight: 10 }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ marginRight: 10 }}
        />

        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          style={{ marginRight: 10 }}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <button type="submit">Shyiraho</button>
      </form>

      {/* Users Table */}
      {loading ? (
        <p>Loading users...</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Role</th>
              <th>Registered At</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  Nta users zibonetse
                </td>
              </tr>
            ) : (
              users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.role || "user"}</td>
                  <td>{u.created_at ? new Date(u.created_at).toLocaleString() : "N/A"}</td>
                  <td>
                    <button onClick={() => handleEdit(u)}>Hindura Role</button>
                    <button onClick={() => handleDelete(u.id)} style={{ marginLeft: 10 }}>
                      Siba
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Users;