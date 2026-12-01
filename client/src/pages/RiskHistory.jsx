import React, { useState } from "react";
import API from "../api/axios.js";
import RiskTrendChart from "../components/RiskTrendChart.jsx";
import RiskReport from "../components/RiskReport.jsx";
import AdminSidebar from "../components/AdminSidebar.jsx";
import "../styles/RiskHistory.css";

function RiskHistory() {
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
const isAdmin = currentUser?.role === "admin";

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchRiskHistory = async (e) => {
    e.preventDefault();

    if (!country.trim()) {
      setError("Please enter a destination country.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);

      const response = await API.get("/risk-history", {
        params: {
          country: country.trim(),
          city: city.trim() || undefined
        }
      });

      setHistory(response.data.history || []);

    } catch (err) {
      console.error("Risk History Error:", err);

      setHistory([]);
      setError(
        err.response?.data?.message ||
        "Unable to fetch risk history."
      );

    } finally {
      setLoading(false);
    }
  };

  const getRiskClass = (risk) => {
    return risk?.toLowerCase().replace(/\s+/g, "-") || "unknown";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

 return (
  <>
    {isAdmin && <AdminSidebar />}

    <div className={isAdmin ? "risk-history-page admin-layout" : "risk-history-page"}>

      <div className="risk-history-header">
        <h1>Risk History & Tracking</h1>
        <p>
          Track previous destination risk assessments
          and monitor changes in travel safety.
        </p>
      </div>

      <div className="risk-history-search">
        <form onSubmit={fetchRiskHistory}>

          <div className="risk-history-input-group">
            <label>Destination Country</label>

            <input
              type="text"
              placeholder="Enter country (e.g. India)"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>

          <div className="risk-history-input-group">
            <label>Destination City</label>

            <input
              type="text"
              placeholder="Enter city (e.g. Delhi)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "View Risk History"}
          </button>

        </form>
      </div>

      {error && (
        <div className="risk-history-error">
          {error}
        </div>
      )}

      {loading && (
        <p className="risk-history-message">
          Loading risk history...
        </p>
      )}

      {!loading && searched && history.length === 0 && !error && (
        <div className="risk-history-empty">
          <h3>No Risk History Found</h3>
          <p>
            No previous assessments are available
            for this destination.
          </p>
        </div>
      )}

      {!loading && history.length > 0 && (
        <div className="risk-history-results">

          <div className="risk-history-summary">
            <h2>Previous Assessments</h2>

            <span>
              {history.length} Records Found
            </span>
          </div>

          {/* Risk Trend Graph */}
          <RiskTrendChart history={history} />

          {/* Download PDF Report */}
          <RiskReport
            assessment={history[0]}
            history={history}
          />

          <div className="risk-history-list">

            {history.map((record) => (

              <div
                className="risk-history-card"
                key={record._id}
              >

                <div className="risk-history-card-top">

                  <div>
                    <h3>
                      {record.city}, {record.country}
                    </h3>

                    <p>
                      {formatDate(record.recordedAt)}
                    </p>
                  </div>

                  <span
                    className={`risk-history-badge ${getRiskClass(
                      record.overallRisk
                    )}`}
                  >
                    {record.overallRisk}
                  </span>

                </div>

                <div className="risk-history-score">

                  <div>
                    <span>Risk Score</span>

                    <h2>
                      {record.riskScore !== null
                        ? `${record.riskScore}/100`
                        : "Not Available"}
                    </h2>
                  </div>

                  <div>
                    <span>Categories Assessed</span>
                    <h2>{record.assessedCategories}/5</h2>
                  </div>

                </div>

                <div className="risk-history-breakdown">

                  <h4>Category Breakdown</h4>

                  {record.breakdown?.map((item, index) => (

                    <div
                      className="risk-history-category"
                      key={index}
                    >

                      <div>
                        <span>{item.category}</span>

                        <strong
                          className={`category-risk ${getRiskClass(
                            item.riskLevel
                          )}`}
                        >
                          {item.riskLevel}
                        </strong>
                      </div>

                      <div className="risk-history-progress">
                        <div
                          className="risk-history-progress-fill"
                          style={{
                            width: `${item.categoryScore ?? 0}%`
                          }}
                        />
                      </div>

                      <small>
                        Weight: {item.weight}% | Score:{" "}
                        {item.categoryScore !== null
                          ? `${item.categoryScore}/100`
                          : "No Data"}
                      </small>

                    </div>

                  ))}

                </div>

                {record.weatherDetails && (
                  <div className="risk-history-weather">

                    <h4>Weather Details</h4>

                    <p>
                      Risk: {record.weatherDetails.riskLevel}
                    </p>

                    <p>
                      Temperature: {record.weatherDetails.temperature}°C
                    </p>

                    <p>
                      Condition: {record.weatherDetails.condition}
                    </p>

                  </div>
                )}

                <div className="risk-history-footer">
                  Assessment Type: {record.assessmentType}
                </div>

              </div>

            ))}

          </div>

        </div>
      )}

          </div>
  </>
  );
}

export default RiskHistory;