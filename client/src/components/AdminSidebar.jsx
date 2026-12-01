import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  const links = [
    { name: "Dashboard", path: "/admin-dashboard", icon: "📊" },
    { name: "User Management", path: "/admin/users", icon: "👥" },
    { name: "Health Alerts", path: "/admin/health", icon: "🏥" },
    { name: "Government Advisories", path: "/admin/advisories", icon: "📢" },
    { name: "Political Risks", path: "/admin/political-risk", icon: "🏛️" },
    { name: "Disaster Risks", path: "/admin/disaster-risks", icon: "🌪️" },
    { name: "Risk History", path: "/risk-history", icon: "📈" },
    { name: "Safety Reports", path: "/admin/safety-reports", icon: "🛡️" }
  ];

  return (
    <aside className="admin-sidebar">

      <div className="admin-sidebar-logo">
        <h2>🌍 TravelSafe</h2>
        <p>Administration Panel</p>
      </div>

      <nav className="admin-sidebar-nav">
        <h4>MAIN MENU</h4>

        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>{link.icon}</span>
            {link.name}
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <NavLink to="/" className="admin-nav-link">
          <span>🏠</span>
          Visit Website
        </NavLink>

        <button onClick={handleLogout} className="admin-logout-btn">
          <span>🚪</span>
          Logout
        </button>
      </div>

    </aside>
  );
}

export default AdminSidebar;