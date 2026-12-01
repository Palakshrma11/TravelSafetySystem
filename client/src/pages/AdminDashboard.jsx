import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios.js";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [statistics, setStatistics] = useState(null);
  const [recentAssessments, setRecentAssessments] = useState([]);
  const [recentSafetyReports, setRecentSafetyReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await API.get("/admin-dashboard/stats", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data.success) {
          setStatistics(response.data.statistics);
          setRecentAssessments(
            response.data.recentRiskAssessments || []
          );
          setRecentSafetyReports(
            response.data.recentSafetyReports || []
          );
        }
      } catch (err) {
        console.error("Dashboard Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const cards = statistics
    ? [
        { title: "Total Users", value: statistics.totalUsers },
        { title: "Total Admins", value: statistics.totalAdmins },
        { title: "Travel Plans", value: statistics.totalTravelPlans },
        { title: "Notifications", value: statistics.totalNotifications },
        { title: "Health Alerts", value: statistics.totalHealthAlerts },
        { title: "Government Advisories", value: statistics.totalAdvisories },
        { title: "Political Risks", value: statistics.totalPoliticalRisks },
        { title: "Disaster Risks", value: statistics.totalDisasterRisks },
        { title: "Risk Assessments", value: statistics.totalRiskAssessments }
      ]
    : [];

  const safetyReportCards = statistics
    ? [
        {
          title: "Total Safety Reports",
          value: statistics.totalSafetyReports,
          status: "total"
        },
        {
          title: "Pending Reports",
          value: statistics.pendingSafetyReports,
          status: "pending"
        },
        {
          title: "Under Review",
          value: statistics.underReviewSafetyReports,
          status: "review"
        },
        {
          title: "Resolved Reports",
          value: statistics.resolvedSafetyReports,
          status: "resolved"
        },
        {
          title: "Rejected Reports",
          value: statistics.rejectedSafetyReports,
          status: "rejected"
        }
      ]
    : [];

  const riskDistribution = statistics?.riskDistribution || {};
  const maxRiskCount = Math.max(
    1,
    ...Object.values(riskDistribution).map(Number)
  );

  return (
    <>
      <AdminSidebar />

      <div className="admin-dashboard">
        {loading ? (
          <h2>Loading Dashboard...</h2>
        ) : error ? (
          <p className="dashboard-error">{error}</p>
        ) : !statistics ? (
          <h2>No dashboard data available.</h2>
        ) : (
          <>
            <div className="dashboard-header">
              <div>
                <h1>Admin Dashboard</h1>
                <p>
                  Welcome to the TravelSafe administration panel.
                </p>
              </div>

              <button onClick={() => window.location.reload()}>
                Refresh Data
              </button>
            </div>

            {/* System Overview */}

            <h2 className="dashboard-section-title">
              System Overview
            </h2>

            <div className="dashboard-stats-grid">
              {cards.map((card) => (
                <div className="dashboard-stat-card" key={card.title}>
                  <h3>{card.title}</h3>
                  <p>{card.value ?? 0}</p>
                </div>
              ))}
            </div>

            {/* Risk Distribution */}

            <h2 className="dashboard-section-title">
              Risk Distribution
            </h2>

            <div className="risk-distribution-grid">
              {Object.entries(riskDistribution).map(([risk, count]) => (
                <div
                  className={`risk-distribution-card ${risk
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                  key={risk}
                >
                  <h3>{risk}</h3>
                  <p>{count}</p>

                  <div className="risk-progress-track">
                    <div
                      className="risk-progress-fill"
                      style={{
                        width: `${(Number(count) / maxRiskCount) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Safety Report Analytics */}

            <h2 className="dashboard-section-title">
              Safety Reports Overview
            </h2>

            <div className="dashboard-stats-grid safety-report-stats">
              {safetyReportCards.map((card) => (
                <div
                  className={`dashboard-stat-card safety-${card.status}`}
                  key={card.status}
                >
                  <h3>{card.title}</h3>
                  <p>{card.value ?? 0}</p>
                </div>
              ))}
            </div>

            {/* Recent Safety Reports */}

            <div className="dashboard-table-heading">
              <h2 className="dashboard-section-title">
                Recent Safety Reports
              </h2>

              <button
                onClick={() => navigate("/admin/safety-reports")}
              >
                View All Reports
              </button>
            </div>

            <div className="recent-assessments-container">
              {recentSafetyReports.length === 0 ? (
                <p>No recent safety reports found.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Report Title</th>
                      <th>Type</th>
                      <th>Location</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Submitted By</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentSafetyReports.map((report) => (
                      <tr key={report._id}>
                        <td>{report.title}</td>
                        <td>{report.reportType}</td>
                        <td>
                          {report.city}, {report.country}
                        </td>
                        <td>{report.severity}</td>
                        <td>{report.status}</td>
                        <td>
                          {report.user?.name || "Unknown"}
                        </td>
                        <td>
                          {report.createdAt
                            ? new Date(report.createdAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Recent Risk Assessments */}

            <h2 className="dashboard-section-title">
              Recent Risk Assessments
            </h2>

            <div className="recent-assessments-container">
              {recentAssessments.length === 0 ? (
                <p>No recent risk assessments found.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Destination</th>
                      <th>Country</th>
                      <th>Risk Level</th>
                      <th>Risk Score</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentAssessments.map((item) => (
                      <tr key={item._id}>
                        <td>{item.city || "N/A"}</td>
                        <td>{item.country}</td>
                        <td>{item.overallRisk}</td>
                        <td>
                          {item.riskScore !== null
                            ? `${item.riskScore}/100`
                            : "N/A"}
                        </td>
                        <td>
                          {item.recordedAt
                            ? new Date(item.recordedAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default AdminDashboard;