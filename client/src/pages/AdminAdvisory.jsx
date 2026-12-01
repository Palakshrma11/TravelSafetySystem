import React, { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminAdvisory.css";

function AdminAdvisory() {
  const [advisories, setAdvisories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    country: "",
    title: "",
    advisoryType: "General Advisory",
    riskLevel: "Low",
    description: "",
    instructions: "",
    sourceName: "",
    sourceUrl: "",
    expiresAt: ""
  });

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

  // Fetch advisories
  const fetchAdvisories = async () => {
    try {
      const response = await API.get("/advisories");
      setAdvisories(response.data.advisories || []);
    } catch (error) {
      setMessage("Unable to load travel advisories.");
    }
  };

  useEffect(() => {
    fetchAdvisories();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Reset form
  const resetForm = () => {
    setEditingId(null);

    setFormData({
      country: "",
      title: "",
      advisoryType: "General Advisory",
      riskLevel: "Low",
      description: "",
      instructions: "",
      sourceName: "",
      sourceUrl: "",
      expiresAt: ""
    });
  };

  // Add or update advisory
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        instructions: formData.instructions
          .split(",")
          .map(item => item.trim())
          .filter(Boolean),
        expiresAt: formData.expiresAt || null
      };

      if (editingId) {
        await API.put(
          `/advisories/${editingId}`,
          data,
          getConfig()
        );

        setMessage("Travel advisory updated successfully!");
      } else {
        await API.post(
          "/advisories",
          data,
          getConfig()
        );

        setMessage("Travel advisory added successfully!");
      }

      resetForm();
      await fetchAdvisories();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Something went wrong."
      );
    }
  };

  // Edit advisory
  const handleEdit = (advisory) => {
    setEditingId(advisory._id);

    setFormData({
      country: advisory.country || "",
      title: advisory.title || "",
      advisoryType: advisory.advisoryType || "General Advisory",
      riskLevel: advisory.riskLevel || "Low",
      description: advisory.description || "",
      instructions: (advisory.instructions || []).join(", "),
      sourceName: advisory.sourceName || "",
      sourceUrl: advisory.sourceUrl || "",
      expiresAt: advisory.expiresAt
        ? new Date(advisory.expiresAt).toISOString().slice(0, 10)
        : ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete advisory
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this advisory?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(
        `/advisories/${id}`,
        getConfig()
      );

      setMessage("Travel advisory deleted successfully!");

      await fetchAdvisories();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete advisory."
      );
    }
  };

  return (
  <>
    <AdminSidebar />

    <div className="admin-advisories-page">

      {/* Keep all your existing Government Advisory content here */}

    </div>
  </>
);

      {/* Header */}
      <div className="admin-advisory-header">
        <h1>Government Travel Advisory</h1>
        <p>
          Manage official travel warnings and destination safety information.
        </p>
      </div>

      {/* Message */}
      {message && (
        <p className="admin-advisory-message">
          {message}
        </p>
      )}

      {/* Advisory Form */}
      <form
        className="admin-advisory-form"
        onSubmit={handleSubmit}
      >

        <h2>
          {editingId ? "Edit Advisory" : "Add New Advisory"}
        </h2>

        <input
          type="text"
          name="country"
          placeholder="Country"
          value={formData.country}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="title"
          placeholder="Advisory Title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <select
          name="advisoryType"
          value={formData.advisoryType}
          onChange={handleChange}
        >
          <option value="General Advisory">
            General Advisory
          </option>

          <option value="Political Instability">
            Political Instability
          </option>

          <option value="Travel Restriction">
            Travel Restriction
          </option>

          <option value="Security Warning">
            Security Warning
          </option>

          <option value="Natural Disaster">
            Natural Disaster
          </option>
        </select>

        <select
          name="riskLevel"
          value={formData.riskLevel}
          onChange={handleChange}
        >
          <option value="Low">Low Risk</option>
          <option value="Moderate">Moderate Risk</option>
          <option value="High">High Risk</option>
        </select>

        <textarea
          name="description"
          placeholder="Advisory Description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="instructions"
          placeholder="Safety Instructions (comma separated)"
          value={formData.instructions}
          onChange={handleChange}
        />

        <input
          type="text"
          name="sourceName"
          placeholder="Official Source Name"
          value={formData.sourceName}
          onChange={handleChange}
        />

        <input
          type="url"
          name="sourceUrl"
          placeholder="Official Source URL"
          value={formData.sourceUrl}
          onChange={handleChange}
        />

        <label>Expiry Date (Optional)</label>

        <input
          type="date"
          name="expiresAt"
          value={formData.expiresAt}
          onChange={handleChange}
        />

        <div className="admin-advisory-actions">

          <button
            type="submit"
            className="admin-advisory-btn"
          >
            {editingId ? "Update Advisory" : "Add Advisory"}
          </button>

          {editingId && (
            <button
              type="button"
              className="admin-advisory-btn cancel"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}

        </div>

      </form>

      {/* Advisory List */}
      <div className="admin-advisory-list">

        <h2>
          All Travel Advisories ({advisories.length})
        </h2>

        {advisories.length === 0 && (
          <div className="admin-advisory-empty">
            <span>🛡️</span>
            <h3>No Travel Advisories Yet</h3>
            <p>Add your first government travel advisory above.</p>
          </div>
        )}

        {advisories.map((advisory) => (

          <div
            key={advisory._id}
            className="admin-advisory-card"
          >

            <h3>{advisory.title}</h3>

            <p>
              <strong>Country:</strong> {advisory.country}
            </p>

            <span
              className={`advisory-badge ${advisory.riskLevel.toLowerCase()}`}
            >
              {advisory.riskLevel} Risk
            </span>

            <p>
              <strong>Advisory Type:</strong>{" "}
              {advisory.advisoryType}
            </p>

            <p>{advisory.description}</p>

            <p>
              <strong>Safety Instructions:</strong>{" "}
              {(advisory.instructions || []).join(", ") || "Not specified"}
            </p>

            <p>
              <strong>Source:</strong>{" "}
              {advisory.sourceName || "Not specified"}
            </p>

            {advisory.sourceUrl && (
              <p>
                <a
                  href={advisory.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Official Source
                </a>
              </p>
            )}

            <div className="admin-advisory-actions">

              <button
                onClick={() => handleEdit(advisory)}
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(advisory._id)}
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>;
}

export default AdminAdvisory;