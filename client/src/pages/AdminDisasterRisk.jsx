import React, { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminDisasterRisk.css";

function AdminDisasterRisk() {
  const [risks, setRisks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const initialForm = {
    country: "",
    city: "",
    disasterType: "Earthquake",
    riskLevel: "Moderate",
    title: "",
    description: "",
    precautions: "",
    sourceName: "",
    sourceUrl: "",
    expiresAt: ""
  };

  const [form, setForm] = useState(initialForm);

  const fetchRisks = async () => {
    try {
      const response = await API.get("/disaster-risks");
      setRisks(response.data.risks || []);
    } catch (error) {
      console.error("FETCH DISASTER RISKS ERROR:", error);
      setMessage("Unable to load disaster risk records.");
    }
  };

  useEffect(() => {
    fetchRisks();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const token = localStorage.getItem("token");

    const data = {
      ...form,
      precautions: form.precautions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      expiresAt: form.expiresAt || null
    };

    try {
      if (editingId) {
        await API.put(`/disaster-risks/${editingId}`, data, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setMessage("Disaster risk updated successfully!");
      } else {
        await API.post("/disaster-risks", data, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setMessage("Disaster risk added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchRisks();
    } catch (error) {
      console.error("SAVE DISASTER RISK ERROR:", error.response?.data || error);
      setMessage(
        error.response?.data?.message ||
        "Unable to save disaster risk. Please check your admin login."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (risk) => {
    setEditingId(risk._id);

    setForm({
      country: risk.country || "",
      city: risk.city || "",
      disasterType: risk.disasterType || "Earthquake",
      riskLevel: risk.riskLevel || "Moderate",
      title: risk.title || "",
      description: risk.description || "",
      precautions: (risk.precautions || []).join(", "),
      sourceName: risk.sourceName || "",
      sourceUrl: risk.sourceUrl || "",
      expiresAt: risk.expiresAt
        ? new Date(risk.expiresAt).toISOString().slice(0, 10)
        : ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this disaster risk record?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await API.delete(`/disaster-risks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setMessage("Disaster risk deleted successfully!");
      await fetchRisks();
    } catch (error) {
      console.error("DELETE DISASTER RISK ERROR:", error);
      setMessage(
        error.response?.data?.message || "Unable to delete disaster risk."
      );
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
  };

return (
  <>
    <AdminSidebar />

    <div className="admin-disaster-page">
      <div className="admin-disaster-header">
        <h1>🌍 Natural Disaster Risk Management</h1>
        <p>Manage earthquake, flood, cyclone and other disaster risk records.</p>
      </div>

      {message && (
        <div className="admin-disaster-message">
          {message}
        </div>
      )}

      <form className="admin-disaster-form" onSubmit={handleSubmit}>

        <h2>{editingId ? "Update Disaster Risk" : "Add New Disaster Risk"}</h2>

        <div className="disaster-form-grid">

          <div>
            <label>Country *</label>
            <input
              type="text"
              name="country"
              value={form.country}
              onChange={handleChange}
              placeholder="e.g. India"
              required
            />
          </div>

          <div>
            <label>City (Optional)</label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="e.g. Delhi"
            />
          </div>

          <div>
            <label>Disaster Type *</label>
            <select
              name="disasterType"
              value={form.disasterType}
              onChange={handleChange}
              required
            >
              <option value="Earthquake">Earthquake</option>
              <option value="Flood">Flood</option>
              <option value="Cyclone">Cyclone</option>
              <option value="Wildfire">Wildfire</option>
              <option value="Landslide">Landslide</option>
              <option value="Tsunami">Tsunami</option>
              <option value="Drought">Drought</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label>Risk Level *</label>
            <select
              name="riskLevel"
              value={form.riskLevel}
              onChange={handleChange}
              required
            >
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="disaster-full-width">
            <label>Risk Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter disaster risk title"
              required
            />
          </div>

          <div className="disaster-full-width">
            <label>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the disaster risk..."
              rows="4"
              required
            />
          </div>

          <div className="disaster-full-width">
            <label>Safety Precautions</label>
            <textarea
              name="precautions"
              value={form.precautions}
              onChange={handleChange}
              placeholder="Separate precautions using commas"
              rows="3"
            />
          </div>

          <div>
            <label>Source Name</label>
            <input
              type="text"
              name="sourceName"
              value={form.sourceName}
              onChange={handleChange}
              placeholder="e.g. Official disaster agency"
            />
          </div>

          <div>
            <label>Source URL</label>
            <input
              type="url"
              name="sourceUrl"
              value={form.sourceUrl}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </div>

          <div>
            <label>Expiry Date (Optional)</label>
            <input
              type="date"
              name="expiresAt"
              value={form.expiresAt}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="disaster-form-buttons">
          <button type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editingId
                ? "Update Risk"
                : "Add Disaster Risk"}
          </button>

          {editingId && (
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>

      </form>

      <div className="admin-disaster-list">

        <h2>Existing Disaster Risk Records ({risks.length})</h2>

        {risks.length === 0 ? (
          <p className="disaster-empty">
            No disaster risk records available.
          </p>
        ) : (
          <div className="disaster-admin-grid">

            {risks.map((risk) => (
              <div className="disaster-admin-card" key={risk._id}>

                <span className={`disaster-admin-badge ${risk.riskLevel?.toLowerCase()}`}>
                  {risk.riskLevel} Risk
                </span>

                <h3>{risk.title}</h3>

                <p><strong>Country:</strong> {risk.country}</p>
                {risk.city && <p><strong>City:</strong> {risk.city}</p>}
                <p><strong>Type:</strong> {risk.disasterType}</p>
                <p>{risk.description}</p>

                {risk.precautions?.length > 0 && (
                  <div>
                    <strong>Precautions:</strong>
                    <ul>
                      {risk.precautions.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="disaster-admin-actions">
                  <button type="button" onClick={() => handleEdit(risk)}>
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(risk._id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>

       </div>
  </>
  );
}
export default AdminDisasterRisk;