import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/MyTravelPlans.css";

function MyTravelPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    destinationCity: "",
    destinationCountry: "",
    startDate: "",
    endDate: "",
    notes: ""
  });

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await API.get("/travel-plans", getConfig());
      setPlans(response.data.plans || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load travel plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setForm({
      destinationCity: "",
      destinationCountry: "",
      startDate: "",
      endDate: "",
      notes: ""
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (new Date(form.endDate) < new Date(form.startDate)) {
      setMessage("End date cannot be before start date.");
      return;
    }

    try {
      if (editingId) {
        await API.put(`/travel-plans/${editingId}`, form, getConfig());
        setMessage("Travel plan updated successfully!");
      } else {
        await API.post("/travel-plans", form, getConfig());
        setMessage("Travel plan added successfully!");
      }

      resetForm();
      fetchPlans();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong.");
    }
  };

  const handleEdit = (plan) => {
    setEditingId(plan._id);

    setForm({
      destinationCity: plan.destinationCity,
      destinationCountry: plan.destinationCountry,
      startDate: plan.startDate?.slice(0, 10),
      endDate: plan.endDate?.slice(0, 10),
      notes: plan.notes || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this travel plan?")) {
      return;
    }

    try {
      await API.delete(`/travel-plans/${id}`, getConfig());
      setMessage("Travel plan deleted successfully!");
      fetchPlans();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete travel plan.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/travel-plans/${id}`, { status }, getConfig());
      setMessage("Travel status updated!");
      fetchPlans();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update status.");
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="travel-plans-page">
      <header className="travel-plans-header">
        <h1>My Travel Plans ✈️</h1>
        <p>Plan your journeys and keep all your trips organized.</p>
      </header>

      {message && (
        <div className="travel-plans-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <section className="travel-plan-form-section">
        <h2>{editingId ? "Update Travel Plan" : "Create New Travel Plan"}</h2>

        <form onSubmit={handleSubmit} className="travel-plan-form">
          <div className="travel-form-grid">
            <div>
              <label>Destination City *</label>
              <input
                type="text"
                name="destinationCity"
                value={form.destinationCity}
                onChange={handleChange}
                placeholder="e.g. Delhi"
                required
              />
            </div>

            <div>
              <label>Destination Country *</label>
              <input
                type="text"
                name="destinationCountry"
                value={form.destinationCountry}
                onChange={handleChange}
                placeholder="e.g. India"
                required
              />
            </div>

            <div>
              <label>Start Date *</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>End Date *</label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || undefined}
                required
              />
            </div>
          </div>

          <div className="travel-notes-field">
            <label>Travel Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Add your travel details..."
              rows="3"
            />
          </div>

          <div className="travel-form-buttons">
            <button type="submit" className="travel-submit-btn">
              {editingId ? "Update Plan" : "Save Travel Plan"}
            </button>

            {editingId && (
              <button
                type="button"
                className="travel-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="saved-travel-plans">
        <h2>My Saved Trips</h2>

        {loading ? (
          <p className="travel-empty">Loading your travel plans...</p>
        ) : plans.length === 0 ? (
          <div className="travel-empty">
            <span>🌍</span>
            <h3>No Travel Plans Yet</h3>
            <p>Create your first travel plan using the form above.</p>
          </div>
        ) : (
          <div className="travel-plan-grid">
            {plans.map((plan) => (
              <div className="travel-plan-card" key={plan._id}>
                <div className="travel-card-top">
                  <span className="travel-card-icon">✈️</span>
                  <span className={`travel-status ${plan.status.toLowerCase()}`}>
                    {plan.status}
                  </span>
                </div>

                <h3>{plan.destinationCity}</h3>
                <p className="travel-country">{plan.destinationCountry}</p>

                <div className="travel-date-info">
                  <p><strong>Start:</strong> {formatDate(plan.startDate)}</p>
                  <p><strong>End:</strong> {formatDate(plan.endDate)}</p>
                </div>

                {plan.notes && (
                  <p className="travel-card-notes">{plan.notes}</p>
                )}

                <div className="travel-status-control">
                  <label>Trip Status</label>
                  <select
                    value={plan.status}
                    onChange={(e) =>
                      handleStatusChange(plan._id, e.target.value)
                    }
                  >
                    <option value="Planned">Planned</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="travel-card-actions">
                  <button onClick={() => handleEdit(plan)}>Edit</button>
                  <button onClick={() => handleDelete(plan._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MyTravelPlans;