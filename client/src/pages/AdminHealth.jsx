import React, { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminHealth.css";

function AdminHealth() {
  const [alerts, setAlerts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    country: "",
    disease: "",
    riskLevel: "Low",
    description: "",
    symptoms: "",
    recommendations: "",
    sourceName: "",
    sourceUrl: "",
    expiresAt: ""
  });

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

  const fetchAlerts = async () => {
    try {
      const response = await API.get("/health");
      setAlerts(response.data.alerts || []);
    } catch (error) {
      setMessage("Unable to load health alerts.");
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setEditingId(null);

    setFormData({
      country: "",
      disease: "",
      riskLevel: "Low",
      description: "",
      symptoms: "",
      recommendations: "",
      sourceName: "",
      sourceUrl: "",
      expiresAt: ""
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        symptoms: formData.symptoms.split(",").map(item => item.trim()).filter(Boolean),
        recommendations: formData.recommendations.split(",").map(item => item.trim()).filter(Boolean),
        expiresAt: formData.expiresAt || null
      };

      if (editingId) {
        await API.put(`/health/${editingId}`, data, getConfig());
        setMessage("Health alert updated successfully!");
      } else {
        await API.post("/health", data, getConfig());
        setMessage("Health alert added successfully!");
      }

      resetForm();
      fetchAlerts();

    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong.");
    }
  };

  const handleEdit = (alert) => {
    setEditingId(alert._id);

    setFormData({
      country: alert.country || "",
      disease: alert.disease || "",
      riskLevel: alert.riskLevel || "Low",
      description: alert.description || "",
      symptoms: (alert.symptoms || []).join(", "),
      recommendations: (alert.recommendations || []).join(", "),
      sourceName: alert.sourceName || "",
      sourceUrl: alert.sourceUrl || "",
      expiresAt: alert.expiresAt
        ? new Date(alert.expiresAt).toISOString().slice(0, 10)
        : ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this alert?")) return;

    try {
      await API.delete(`/health/${id}`, getConfig());
      setMessage("Health alert deleted successfully!");
      fetchAlerts();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete alert.");
    }
  };

  return (
    <>
      <AdminSidebar />

      <div className="admin-health-page">

        <div className="admin-health-header">
          <h1>Health Alert Management</h1>
          <p>Manage destination health and disease alerts.</p>
        </div>

        {message && (
          <p className="admin-health-message">{message}</p>
        )}

        <form onSubmit={handleSubmit} className="admin-health-form">

          <h2>{editingId ? "Edit Health Alert" : "Add New Health Alert"}</h2>

          <input name="country" placeholder="Country" value={formData.country} onChange={handleChange} required />

          <input name="disease" placeholder="Disease Name" value={formData.disease} onChange={handleChange} required />

          <select name="riskLevel" value={formData.riskLevel} onChange={handleChange}>
            <option value="Low">Low Risk</option>
            <option value="Moderate">Moderate Risk</option>
            <option value="High">High Risk</option>
          </select>

          <textarea name="description" placeholder="Alert Description" value={formData.description} onChange={handleChange} required />

          <input name="symptoms" placeholder="Symptoms (comma separated)" value={formData.symptoms} onChange={handleChange} />

          <input name="recommendations" placeholder="Recommendations (comma separated)" value={formData.recommendations} onChange={handleChange} />

          <input name="sourceName" placeholder="Source Name" value={formData.sourceName} onChange={handleChange} />

          <input name="sourceUrl" placeholder="Source URL" value={formData.sourceUrl} onChange={handleChange} />

          <label>Expiry Date (Optional)</label>

          <input type="date" name="expiresAt" value={formData.expiresAt} onChange={handleChange} />

          <div className="admin-health-actions">
            <button type="submit" className="admin-health-btn">
              {editingId ? "Update Alert" : "Add Alert"}
            </button>

            {editingId && (
              <button type="button" className="admin-health-btn cancel" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>

        </form>

        <div className="admin-health-list">

          <h2>All Health Alerts ({alerts.length})</h2>

          {alerts.length === 0 && (
            <div className="admin-health-empty">
              No health alerts added yet.
            </div>
          )}

          {alerts.map((alert) => (
            <div key={alert._id} className="admin-health-card">

              <h3>{alert.disease} - {alert.country}</h3>

              <span className={`risk-badge ${alert.riskLevel.toLowerCase()}`}>
                {alert.riskLevel} Risk
              </span>

              <p>{alert.description}</p>

              <p><strong>Symptoms:</strong> {(alert.symptoms || []).join(", ") || "Not specified"}</p>

              <p><strong>Recommendations:</strong> {(alert.recommendations || []).join(", ") || "Not specified"}</p>

              <button onClick={() => handleEdit(alert)}>
                Edit
              </button>

              <button onClick={() => handleDelete(alert._id)}>
                Delete
              </button>

            </div>
          ))}

        </div>

      </div>
    </>
  );
}

export default AdminHealth;