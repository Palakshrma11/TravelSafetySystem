import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminSafetyReports.css";

function AdminSafetyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchReports = async () => {
    try {
      setLoading(true);

      const response = await API.get("/safety-reports/all", {
        headers: getHeaders()
      });

      setReports(response.data.reports || []);
    } catch (error) {
      console.error("Fetch safety reports error:", error);
      setMessage(
        error.response?.data?.message || "Unable to load safety reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleFieldChange = (id, field, value) => {
    setReports((previousReports) =>
      previousReports.map((report) =>
        report._id === id
          ? { ...report, [field]: value }
          : report
      )
    );
  };

  const updateReport = async (report) => {
    try {
      await API.put(
        `/safety-reports/${report._id}`,
        {
          status: report.status,
          severity: report.severity,
          adminRemarks: report.adminRemarks
        },
        { headers: getHeaders() }
      );

      setMessage("Safety report updated successfully!");
      fetchReports();
    } catch (error) {
      console.error("Update report error:", error);
      setMessage(
        error.response?.data?.message || "Unable to update report."
      );
    }
  };

  const deleteReport = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this safety report?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/safety-reports/${id}`, {
        headers: getHeaders()
      });

      setReports((previousReports) =>
        previousReports.filter((report) => report._id !== id)
      );

      setMessage("Safety report deleted successfully!");
    } catch (error) {
      console.error("Delete report error:", error);
      setMessage(
        error.response?.data?.message || "Unable to delete report."
      );
    }
  };

  return (
    <div className="admin-safety-layout">
      <AdminSidebar />

      <main className="admin-safety-page">

        <div className="admin-safety-header">
          <h1>Safety Reports Management</h1>
          <p>Review and manage community-submitted safety reports.</p>
        </div>

        {message && (
          <div className="admin-safety-message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <div className="admin-safety-summary">
          <div className="admin-safety-stat">
            <h3>{reports.length}</h3>
            <p>Total Reports</p>
          </div>

          <div className="admin-safety-stat">
            <h3>
              {reports.filter((r) => r.status === "Pending").length}
            </h3>
            <p>Pending</p>
          </div>

          <div className="admin-safety-stat">
            <h3>
              {reports.filter((r) => r.status === "Under Review").length}
            </h3>
            <p>Under Review</p>
          </div>

          <div className="admin-safety-stat">
            <h3>
              {reports.filter((r) => r.status === "Resolved").length}
            </h3>
            <p>Resolved</p>
          </div>
        </div>

        <div className="admin-safety-reports-container">
          <h2>Submitted Reports</h2>

          {loading ? (
            <p>Loading safety reports...</p>
          ) : reports.length === 0 ? (
            <p className="admin-no-reports">
              No safety reports have been submitted yet.
            </p>
          ) : (
            <div className="admin-safety-report-list">

              {reports.map((report) => (
                <div className="admin-safety-report-card" key={report._id}>

                  <div className="admin-safety-report-heading">
                    <div>
                      <h3>{report.title}</h3>
                      <span>{report.reportType}</span>
                    </div>

                    <span className="admin-report-date">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="admin-report-details">
                    <p>
                      <strong>Submitted By:</strong>{" "}
                      {report.user?.name || "Unknown User"}
                    </p>

                    <p>
                      <strong>Email:</strong>{" "}
                      {report.user?.email || "Not available"}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {report.location ? `${report.location}, ` : ""}
                      {report.city}, {report.country}
                    </p>

                    <p>
                      <strong>Description:</strong> {report.description}
                    </p>
                  </div>

                  <div className="admin-report-controls">

                    <div>
                      <label>Report Status</label>
                      <select
                        value={report.status}
                        onChange={(e) =>
                          handleFieldChange(
                            report._id,
                            "status",
                            e.target.value
                          )
                        }
                      >
                        <option>Pending</option>
                        <option>Under Review</option>
                        <option>Resolved</option>
                        <option>Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label>Severity</label>
                      <select
                        value={report.severity}
                        onChange={(e) =>
                          handleFieldChange(
                            report._id,
                            "severity",
                            e.target.value
                          )
                        }
                      >
                        <option>Low</option>
                        <option>Moderate</option>
                        <option>High</option>
                        <option>Critical</option>
                      </select>
                    </div>

                  </div>

                  <div className="admin-report-remarks">
                    <label>Admin Remarks</label>
                    <textarea
                      rows="3"
                      placeholder="Enter review remarks..."
                      value={report.adminRemarks || ""}
                      onChange={(e) =>
                        handleFieldChange(
                          report._id,
                          "adminRemarks",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  <div className="admin-report-actions">
                    <button
                      className="admin-report-save"
                      onClick={() => updateReport(report)}
                    >
                      Save Changes
                    </button>

                    <button
                      className="admin-report-delete"
                      onClick={() => deleteReport(report._id)}
                    >
                      Delete Report
                    </button>
                  </div>

                </div>
              ))}

            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default AdminSafetyReports;