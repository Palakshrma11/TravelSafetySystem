import React, { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminPoliticalRisk.css";

function AdminPoliticalRisk() {
  const [risks, setRisks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    country: "",
    title: "",
    riskLevel: "Low",
    description: "",
    factors: "",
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

  const fetchRisks = async () => {
    try {
      const response = await API.get("/political-risks");
      setRisks(response.data.risks || []);
    } catch (error) {
      console.error("Fetch political risks error:", error);
      setMessage("Unable to load political risk records.");
    }
  };

  useEffect(() => {
    fetchRisks();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      country: "",
      title: "",
      riskLevel: "Low",
      description: "",
      factors: "",
      recommendations: "",
      sourceName: "",
      sourceUrl: "",
      expiresAt: ""
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        factors: formData.factors.split(",").map(item => item.trim()).filter(Boolean),
        recommendations: formData.recommendations.split(",").map(item => item.trim()).filter(Boolean),
        expiresAt: formData.expiresAt || null
      };

      if (editingId) {
        await API.put(`/political-risks/${editingId}`, data, getConfig());
        setMessage("Political risk updated successfully!");
      } else {
        await API.post("/political-risks", data, getConfig());
        setMessage("Political risk added successfully!");
      }

      resetForm();
      fetchRisks();

    } catch (error) {
      console.error("Save political risk error:", error);
      setMessage(error.response?.data?.message || "Unable to save political risk.");
    }
  };

  const handleEdit = (risk) => {
    setEditingId(risk._id);

    setFormData({
      country: risk.country || "",
      title: risk.title || "",
      riskLevel: risk.riskLevel || "Low",
      description: risk.description || "",
      factors: risk.factors?.join(", ") || "",
      recommendations: risk.recommendations?.join(", ") || "",
      sourceName: risk.sourceName || "",
      sourceUrl: risk.sourceUrl || "",
      expiresAt: risk.expiresAt
        ? new Date(risk.expiresAt).toISOString().split("T")[0]
        : ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      await API.delete(`/political-risks/${id}`, getConfig());
      setMessage("Political risk deleted successfully!");
      fetchRisks();
    } catch (error) {
      console.error("Delete political risk error:", error);
      setMessage("Unable to delete political risk.");
    }
  };

  return (
    <>
      <AdminSidebar />

      <div className="admin-political-risk-page">

        <header className="admin-political-header">
          <span>TRAVELSAFE ADMIN PANEL</span>
          <h1>Political Risk Management</h1>
          <p>Manage country-wise political risk information.</p>
        </header>

        {message && (
          <div className="admin-political-message">
            {message}
          </div>
        )}

        <form className="admin-political-form" onSubmit={handleSubmit}>

          <h2>
            {editingId ? "Edit Political Risk" : "Add Political Risk"}
          </h2>

          <label>Country</label>
          <input type="text" name="country" placeholder="Enter country"
            value={formData.country} onChange={handleChange} required />

          <label>Risk Title</label>
          <input type="text" name="title" placeholder="Enter risk title"
            value={formData.title} onChange={handleChange} required />

          <label>Risk Level</label>
          <select name="riskLevel" value={formData.riskLevel} onChange={handleChange}>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>

          <label>Description</label>
          <textarea name="description" placeholder="Describe the political risk"
            value={formData.description} onChange={handleChange} required />

          <label>Political Factors</label>
          <textarea name="factors" placeholder="Enter factors separated by commas"
            value={formData.factors} onChange={handleChange} />

          <label>Safety Recommendations</label>
          <textarea name="recommendations" placeholder="Enter recommendations separated by commas"
            value={formData.recommendations} onChange={handleChange} />

          <label>Source Name</label>
          <input type="text" name="sourceName" placeholder="Enter source name"
            value={formData.sourceName} onChange={handleChange} />

          <label>Source URL</label>
          <input type="url" name="sourceUrl" placeholder="https://example.com"
            value={formData.sourceUrl} onChange={handleChange} />

          <label>Expiry Date (Optional)</label>
          <input type="date" name="expiresAt"
            value={formData.expiresAt} onChange={handleChange} />

          <div className="admin-political-actions">
            <button type="submit">
              {editingId ? "Update Risk" : "Add Political Risk"}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>

        </form>

        <section className="admin-political-list">

          <h2>Existing Political Risk Records</h2>

          {risks.length === 0 ? (
            <p className="admin-political-empty">
              No political risk records available.
            </p>
          ) : (
            <div className="admin-political-grid">

              {risks.map((risk) => (
                <div className="admin-political-card" key={risk._id}>

                  <span className={`political-badge ${risk.riskLevel.toLowerCase()}`}>
                    {risk.riskLevel} Risk
                  </span>

                  <h3>{risk.title}</h3>
                  <p><strong>Country:</strong> {risk.country}</p>
                  <p>{risk.description}</p>

                  <h4>Political Factors</h4>
                  <p>{risk.factors?.join(", ") || "Not specified"}</p>

                  <h4>Recommendations</h4>
                  <ul>
                    {risk.recommendations?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>

                  {risk.sourceUrl && (
                    <a href={risk.sourceUrl} target="_blank" rel="noreferrer">
                      View Source →
                    </a>
                  )}

                  <div className="admin-political-card-actions">
                    <button onClick={() => handleEdit(risk)}>Edit</button>
                    <button onClick={() => handleDelete(risk._id)}>Delete</button>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </>
  );
}

export default AdminPoliticalRisk;