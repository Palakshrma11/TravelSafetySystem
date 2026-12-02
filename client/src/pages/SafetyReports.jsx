import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import "../styles/SafetyReports.css";


function SafetyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    reportType: "Unsafe Location",
    country: "",
    city: "",
    location: "",
    description: "",
    severity: "Moderate"
  });

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchReports = async () => {
    try {
      setLoading(true);

      const response = await API.get("/safety-reports/my-reports", {
        headers: getHeaders()
      });

      setReports(response.data.reports || []);
    } catch (error) {
      console.error("Fetch reports error:", error);
      setMessage(
        error.response?.data?.message || "Unable to load your reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await API.post(
        "/safety-reports",
        form,
        { headers: getHeaders() }
      );

      setMessage(response.data.message || "Safety report submitted successfully!");

      setForm({
        title: "",
        reportType: "Unsafe Location",
        country: "",
        city: "",
        location: "",
        description: "",
        severity: "Moderate"
      });

      fetchReports();
    } catch (error) {
      console.error("Submit report error:", error);

      setMessage(
        error.response?.data?.message || "Unable to submit safety report."
      );
    }
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div className="safety-reports-page">

      <div className="safety-reports-header">
        <h1>Community Safety Reports</h1>
        <p>
          Report unsafe situations and help other travelers stay informed.
        </p>
      </div>

      <div className="safety-report-notice">
        <strong>Important:</strong> Reports are submitted by users and are
        unverified until reviewed by an administrator. For immediate danger,
        contact local emergency services.
      </div>

      {message && (
        <div className="safety-report-message">
          {message}
        </div>
      )}

      <div className="safety-report-form-card">
        <h2>Submit a Safety Report</h2>

        <form onSubmit={handleSubmit}>

          <div className="safety-form-grid">

            <div className="safety-form-group">
              <label>Report Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Enter report title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="safety-form-group">
              <label>Report Type *</label>
              <select
                name="reportType"
                value={form.reportType}
                onChange={handleChange}
                required
              >
                <option>Unsafe Location</option>
                <option>Suspicious Activity</option>
                <option>Accident</option>
                <option>Natural Disaster</option>
                <option>Harassment</option>
                <option>Other</option>
              </select>
            </div>

            <div className="safety-form-group">
              <label>Country *</label>
              <input
                type="text"
                name="country"
                placeholder="Enter country"
                value={form.country}
                onChange={handleChange}
                required
              />
            </div>

            <div className="safety-form-group">
              <label>City *</label>
              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="safety-form-group">
              <label>Specific Location</label>
              <input
                type="text"
                name="location"
                placeholder="Area, street or landmark"
                value={form.location}
                onChange={handleChange}
              />
            </div>

            <div className="safety-form-group">
              <label>Severity</label>
              <select
                name="severity"
                value={form.severity}
                onChange={handleChange}
              >
                <option>Low</option>
                <option>Moderate</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>

          </div>

          <div className="safety-form-group">
            <label>Description *</label>
            <textarea
              name="description"
              placeholder="Describe the incident or safety concern..."
              value={form.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </div>

          <button type="submit" className="safety-submit-btn">
            Submit Safety Report
          </button>

        </form>
      </div>

      <div className="my-safety-reports">
        <h2>My Submitted Reports</h2>

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <div className="no-safety-reports">
            <p>You haven't submitted any safety reports yet.</p>
          </div>
        ) : (
          <div className="safety-report-list">

            {reports.map((report) => (
              <div className="safety-report-card" key={report._id}>

                <div className="safety-report-card-top">
                  <h3>{report.title}</h3>

                  <span className={`report-status ${getStatusClass(report.status)}`}>
                    {report.status}
                  </span>
                </div>

                <p><strong>Type:</strong> {report.reportType}</p>
                <p><strong>Location:</strong> {report.city}, {report.country}</p>

                {report.location && (
                  <p><strong>Specific Area:</strong> {report.location}</p>
                )}

                <p><strong>Severity:</strong> {report.severity}</p>
                <p className="report-description">{report.description}</p>

                {report.adminRemarks && (
                  <p className="admin-remarks">
                    <strong>Admin Remarks:</strong> {report.adminRemarks}
                  </p>
                )}

                <small>
                  Submitted: {new Date(report.createdAt).toLocaleDateString()}
                </small>

              </div>
            ))}

          </div>
        )}
      </div>

    </div>
  );
}

export default SafetyReports;