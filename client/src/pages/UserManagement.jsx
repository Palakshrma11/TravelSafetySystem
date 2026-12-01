import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/UserManagement.css";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await API.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setUsers(response.data.users || []);
    } catch (err) {
      console.error("Fetch Users Error:", err);
      setError(
        err.response?.data?.message || "Unable to fetch users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleUserStatus = async (user) => {
    const newStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${user.name}?`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      await API.patch(
        `/users/${user._id}/status`,
        { isActive: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("User status updated successfully!");
      fetchUsers();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update user status."
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText)
    );
  });

  return (
    <>
      <AdminSidebar />

      <div className="user-management">

        {loading ? (
          <h2>Loading Users...</h2>
        ) : (
          <>
            <div className="user-management-header">
              <div>
                <h1>User Management</h1>
                <p>View and manage registered TravelSafe users.</p>
              </div>

              <button onClick={fetchUsers}>Refresh Users</button>
            </div>

            <div className="user-management-summary">
              <div>
                <h3>Total Users</h3>
                <p>{users.length}</p>
              </div>

              <div>
                <h3>Active Users</h3>
                <p>{users.filter(user => user.isActive).length}</p>
              </div>

              <div>
                <h3>Inactive Users</h3>
                <p>{users.filter(user => !user.isActive).length}</p>
              </div>
            </div>

            <div className="user-search-box">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {error && <p className="user-error">{error}</p>}

            <div className="users-table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6">No users found.</td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>

                        <td>
                          <span className={user.isActive ? "status-active" : "status-inactive"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>

                        <td>
                          <button
                            className={user.isActive ? "deactivate-btn" : "activate-btn"}
                            onClick={() => toggleUserStatus(user)}
                            disabled={user.role === "admin"}
                          >
                            {user.role === "admin"
                              ? "Admin Account"
                              : user.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

      </div>
    </>
  );
}

export default UserManagement;