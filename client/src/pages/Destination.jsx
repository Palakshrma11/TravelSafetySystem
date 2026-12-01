import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import API from "../api/axios.js";
import "../styles/Destination.css";

function Destination() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const city = params.get("city") || "";

  // WEATHER STATES
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // HEALTH STATES
  const [healthAlerts, setHealthAlerts] = useState([]);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState("");
  const [healthCountry, setHealthCountry] = useState("");

  // ADVISORY STATES
  const [advisories, setAdvisories] = useState([]);
  const [advisoryLoading, setAdvisoryLoading] = useState(false);
  const [advisoryError, setAdvisoryError] = useState("");

  // POLITICAL RISK STATES
  const [politicalRisks, setPoliticalRisks] = useState([]);
  const [politicalLoading, setPoliticalLoading] = useState(false);
  const [politicalError, setPoliticalError] = useState("");

  // NATURAL DISASTER STATES
  const [disasterRisks, setDisasterRisks] = useState([]);
  const [disasterLoading, setDisasterLoading] = useState(false);
  const [disasterError, setDisasterError] = useState("");

  // OVERALL RISK ASSESSMENT STATES
const [riskAssessment, setRiskAssessment] = useState(null);
const [riskAssessmentLoading, setRiskAssessmentLoading] = useState(false);
const [riskAssessmentError, setRiskAssessmentError] = useState("");

  useEffect(() => {
    const fetchDestinationData = async () => {
      if (!city.trim()) {
        setError("Please select a destination.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setWeather(null);

        setHealthAlerts([]);
        setHealthError("");
        setHealthCountry("");

        setAdvisories([]);
        setAdvisoryError("");

        setPoliticalRisks([]);
        setPoliticalError("");

        setDisasterRisks([]);
        setDisasterError("");

        // FETCH WEATHER
        const response = await API.get("/weather", {
          params: { city }
        });

        setWeather(response.data);

        // CONVERT COUNTRY CODE INTO COUNTRY NAME
        const countryCode = response.data.country;

        let countryName = countryCode;

        if (countryCode) {
          try {
            countryName = new Intl.DisplayNames(
              ["en"],
              { type: "region" }
            ).of(countryCode.toUpperCase());
          } catch (countryError) {
            console.error("Country conversion error:", countryError);
          }
        }

        setHealthCountry(countryName || city);

        // Fetch Overall Destination Risk Assessment
try {
  setRiskAssessmentLoading(true);
  setRiskAssessmentError("");

  const riskResponse = await API.get("/risk-assessment", {
    params: {
      country: countryName,
      city: city
    }
  });

  setRiskAssessment(riskResponse.data);
} catch (error) {
  console.error("Risk Assessment Error:", error);

  setRiskAssessmentError(
    "Unable to load overall risk assessment."
  );
} finally {
  setRiskAssessmentLoading(false);
}

        // FETCH HEALTH ALERTS
        try {
          setHealthLoading(true);

          const healthResponse = await API.get("/health", {
            params: { country: countryName }
          });

          setHealthAlerts(healthResponse.data.alerts || []);

        } catch (healthErr) {
          console.error("Health API Error:", healthErr);
          setHealthError("Unable to load health information.");
        } finally {
          setHealthLoading(false);
        }

        // FETCH GOVERNMENT TRAVEL ADVISORIES
        try {
          setAdvisoryLoading(true);

          const advisoryResponse = await API.get("/advisories", {
            params: { country: countryName }
          });

          setAdvisories(advisoryResponse.data.advisories || []);

        } catch (advisoryErr) {
          console.error("Advisory API Error:", advisoryErr);
          setAdvisoryError(
            "Unable to load government travel advisories."
          );
        } finally {
          setAdvisoryLoading(false);
        }

        // FETCH POLITICAL RISKS
        try {
          setPoliticalLoading(true);

          const politicalResponse = await API.get("/political-risks", {
            params: { country: countryName }
          });

          console.log(
            "Political API Response:",
            politicalResponse.data
          );

          setPoliticalRisks(politicalResponse.data.risks || []);

        } catch (politicalErr) {
          console.error("Political Risk API Error:", politicalErr);

          setPoliticalError(
            "Unable to load political risk information."
          );
        } finally {
          setPoliticalLoading(false);
        }

        // FETCH NATURAL DISASTER RISKS
        try {
          setDisasterLoading(true);
          const disasterResponse = await API.get("/disaster-risks", {
            params: {
              country: countryName,
              city: city
            }
          });

          console.log(
            "Disaster API Response:",
            disasterResponse.data
          );

          setDisasterRisks(disasterResponse.data.risks || []);

        } catch (disasterErr) {
          console.error("Disaster Risk API Error:", disasterErr);

          setDisasterError(
            "Unable to load natural disaster information."
          );
        } finally {
          setDisasterLoading(false);
        }

      } catch (err) {
        console.error("Destination error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to fetch destination information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDestinationData();
  }, [city]);

  return (
    <div className="destination-page">

      {/* NAVBAR */}
      <nav className="destination-navbar">
        <Link to="/" className="destination-logo">
          ✦ TravelSafe
        </Link>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </nav>

      {/* HEADER */}
      <section className="destination-header">
        <span>DESTINATION OVERVIEW</span>

        <h1>Travel Safety for {city}</h1>

        <p>
          Explore destination information and prepare for your journey.
        </p>
      </section>

      <section className="destination-content">

        {/* DESTINATION INFORMATION */}
        <div className="destination-info-card">
          <div className="destination-icon">📍</div>
          <h2>{city}</h2>
          <p>Your selected travel destination.</p>
        </div>

{/* OVERALL DESTINATION RISK ASSESSMENT */}
<div className="risk-section overall-risk-section">
  <h2>🛡️ Overall Destination Risk Assessment</h2>

<p>
  Combined assessment for {city}, based on health,
  government advisories, political risks, natural
  disasters and live weather conditions.
</p>

  {riskAssessmentLoading && (
    <p>Calculating overall destination risk...</p>
  )}

  {riskAssessmentError && (
    <p className="weather-error">{riskAssessmentError}</p>
  )}

  {!riskAssessmentLoading && riskAssessment && (
    <div
      className={`overall-risk-card ${
        riskAssessment.overallRisk?.toLowerCase().replace(/\s+/g, "-")
      }`}
    >
      <div className="overall-risk-main">
        <span>Overall Risk Level</span>

        <h3>{riskAssessment.overallRisk}</h3>

        {riskAssessment.riskScore !== null &&
          riskAssessment.riskScore !== undefined && (
            <p>
              Risk Score: {riskAssessment.riskScore}/
              {riskAssessment.maximumPossibleScore}
            </p>
          )}
      </div>

      <h4>Category-wise Risk Breakdown</h4>

      <div className="overall-risk-grid">
  {riskAssessment.breakdown?.map((item, index) => (
    <div className="overall-risk-item" key={index}>
      <h4>{item.category}</h4>

      <strong
        className={`overall-risk-badge ${
          item.riskLevel.toLowerCase().replace(/\s+/g, "-")
        }`}
      >
        {item.riskLevel}
      </strong>

      <p>Weight: {item.weight}%</p>

      <p>
        Category Score:{" "}
        {item.categoryScore !== null
          ? `${item.categoryScore}/100`
          : "Not Available"}
      </p>

      <p>Records: {item.recordsCount}</p>
    </div>
  ))}
</div>

      <small>
        Assessment Type: {riskAssessment.assessmentType}
      </small>

      <p className="overall-risk-note">
        This is a rule-based assessment using records available
        in the TravelSafe database. Missing records do not mean
        that a destination is risk-free. Always verify current
        information with official authorities.
      </p>
    </div>
  )}
</div>
        {/* LIVE WEATHER */}
        <div className="risk-section">
          <h2>🌦️ Live Weather Information</h2>

          {loading && <p>Loading weather information...</p>}

          {error && (
            <p className="weather-error">{error}</p>
          )}

          {weather && (
            <div className="weather-card">

              <div className="weather-main">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                  alt={weather.description}
                />

                <div>
                  <h3>{weather.temperature}°C</h3>
                  <p>{weather.description}</p>

                  <strong>
                    {weather.city}, {weather.country}
                  </strong>
                </div>
              </div>

              <div className="weather-details">
                <div>
                  <span>🌡️</span>
                  <h4>Feels Like</h4>
                  <p>{weather.feelsLike}°C</p>
                </div>

                <div>
                  <span>💧</span>
                  <h4>Humidity</h4>
                  <p>{weather.humidity}%</p>
                </div>

                <div>
                  <span>💨</span>
                  <h4>Wind Speed</h4>
                  <p>{weather.windSpeed} m/s</p>
                </div>
              </div>

              {weather.weatherRisk && (
                <div
                  className={`weather-risk-card ${weather.weatherRisk.level.toLowerCase()}`}
                >
                  <div className="risk-heading">
                    <span>🛡️</span>

                    <div>
                      <h3>Weather Risk Assessment</h3>
                      <p>Preliminary rule-based assessment</p>
                    </div>
                  </div>

                  <div className="risk-level">
                    <span>Risk Level</span>
                    <strong>{weather.weatherRisk.level}</strong>
                  </div>

                  <div className="risk-score">
                    <span>Risk Score</span>
                    <strong>{weather.weatherRisk.score}/100</strong>
                  </div>

                  <p className="risk-recommendation">
                    💡 {weather.weatherRisk.recommendation}
                  </p>

                  <small>
                    This is an indicative assessment, not an official
                    weather warning. Check local government advisories
                    before travelling.
                  </small>
                </div>
              )}

              <small>
                Last updated:{" "}
                {weather.updatedAt
                  ? new Date(weather.updatedAt).toLocaleString()
                  : "Not available"}
              </small>

            </div>
          )}
        </div>

        {/* HEALTH RISK ASSESSMENT */}
        <div className="risk-section">
          <h2>🏥 Health & Disease Risk Assessment</h2>

          <p>
            Health information for {healthCountry || city}.
          </p>

          {healthLoading && (
            <p>Loading health information...</p>
          )}

          {healthError && (
            <p className="weather-error">{healthError}</p>
          )}

          {!healthLoading &&
            !healthError &&
            healthAlerts.length === 0 && (
              <div className="health-empty">
                <span>ℹ️</span>
                <h3>No Health Alerts in Our Database</h3>

                <p>
                  No active health alerts are currently stored for this
                  country. This does not mean the destination is free
                  from health risks. Check official health advisories
                  before travelling.
                </p>
              </div>
            )}

          <div className="health-grid">
            {healthAlerts.map((alert) => (
              <div className="health-card" key={alert._id}>
                <span>🏥</span>
                <h3>{alert.disease}</h3>

                <strong
                  className={`health-${alert.riskLevel.toLowerCase()}`}
                >
                  {alert.riskLevel} Risk
                </strong>

                <p>{alert.description}</p>

                <h4>Symptoms</h4>
                <p>
                  {alert.symptoms?.join(", ") || "Not specified"}
                </p>

                <h4>Recommendations</h4>
                <ul>
                  {alert.recommendations?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>

                {alert.sourceUrl && (
                  <a
                    href={alert.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Source →
                  </a>
                )}

                <small>
                  Published:{" "}
                  {alert.publishedAt
                    ? new Date(alert.publishedAt).toLocaleDateString()
                    : "Not specified"}
                </small>
              </div>
            ))}
          </div>
        </div>

        {/* GOVERNMENT TRAVEL ADVISORIES */}
        <div className="risk-section">
          <h2>🏛️ Government Travel Advisories</h2>

          <p>
            Travel advisory information for {healthCountry || city}.
          </p>

          {advisoryLoading && (
            <p>Loading government advisories...</p>
          )}

          {advisoryError && (
            <p className="weather-error">{advisoryError}</p>
          )}

          {!advisoryLoading &&
            !advisoryError &&
            advisories.length === 0 && (
              <div className="health-empty">
                <span>ℹ️</span>
                <h3>No Travel Advisories in Our Database</h3>

                <p>
                  No active advisories are currently stored for this
                  country. This does not mean travel is risk-free.
                  Check official government travel advice before
                  making travel decisions.
                </p>
              </div>
            )}

          <div className="advisory-grid">
            {advisories.map((advisory) => (
              <div className="advisory-card" key={advisory._id}>
                <span>🏛️</span>
                <h3>{advisory.title}</h3>

                <strong
                  className={`advisory-${advisory.riskLevel.toLowerCase()}`}
                >
                  {advisory.riskLevel} Risk
                </strong>

                <p>
                  <strong>Country:</strong> {advisory.country}
                </p>

                <p>
                  <strong>Type:</strong> {advisory.advisoryType}
                </p>

                <p>{advisory.description}</p>

                <h4>Safety Instructions</h4>

                {advisory.instructions?.length > 0 ? (
                  <ul>
                    {advisory.instructions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No specific instructions provided.</p>
                )}

                <small>
                  Published:{" "}
                  {advisory.publishedAt
                    ? new Date(advisory.publishedAt).toLocaleDateString()
                    : "Not specified"}
                </small>

                {advisory.sourceUrl && (
                  <p>
                    <a
                      href={advisory.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Advisory Source →
                    </a>
                  </p>
                )}
              </div>
            ))}
          </div>

          <small>
            Advisory records are managed in the TravelSafe database.
            Verify current advice with the relevant official government
            authority before travelling.
          </small>
        </div>

        {/* POLITICAL RISK ASSESSMENT */}
        <div className="risk-section">
          <h2>🌐 Political Risk Assessment</h2>

          <p>
            Political risk information for {healthCountry || city}.
          </p>

          {politicalLoading && (
            <p>Loading political risk information...</p>
          )}

          {politicalError && (
            <p className="weather-error">{politicalError}</p>
          )}

          {!politicalLoading &&
            !politicalError &&
            politicalRisks.length === 0 && (
              <div className="health-empty">
                <span>ℹ️</span>
                <h3>No Political Risk Records in Our Database</h3>

                <p>
                  No active political risk records are currently stored
                  for this country. This does not mean the destination
                  is free from political risks. Check current official
                  government travel advice before travelling.
                </p>
              </div>
            )}

          <div className="political-risk-grid">
            {politicalRisks.map((risk) => (
              <div className="political-risk-card" key={risk._id}>

                <span className="political-icon">🌐</span>

                <h3>{risk.title}</h3>

                <strong
                  className={`political-badge ${risk.riskLevel.toLowerCase()}`}
                >
                  {risk.riskLevel} Risk
                </strong>

                <p>
                  <strong>Country:</strong> {risk.country}
                </p>

                <p>{risk.description}</p>

                <h4>Risk Factors</h4>

                {risk.factors?.length > 0 ? (
                  <ul>
                    {risk.factors.map((factor, index) => (
                      <li key={index}>{factor}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Not specified</p>
                )}

                <h4>Recommendations</h4>

                {risk.recommendations?.length > 0 ? (
                  <ul>
                    {risk.recommendations.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No recommendations provided.</p>
                )}

                <small>
                  Published:{" "}
                  {risk.publishedAt
                    ? new Date(risk.publishedAt).toLocaleDateString()
                    : "Not specified"}
                </small>

                {risk.sourceUrl && (
                  <p>
                    <a
                      href={risk.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Risk Source →
                    </a>
                  </p>
                )}

              </div>
            ))}
          </div>

          <small>
            Political risk records are managed in the TravelSafe database.
            Verify information with reliable official sources before
            making travel decisions.
          </small>
        </div>

        {/* NATURAL DISASTER RISK ASSESSMENT */}
        <div className="risk-section">

          <h2>🌪️ Natural Disaster Risk Assessment</h2>

          <p>
            Natural disaster information for {city}, {healthCountry || "your selected country"}.
          </p>

          {disasterLoading && (
            <p>Loading natural disaster information...</p>
          )}

          {disasterError && (
            <p className="weather-error">{disasterError}</p>
          )}

          {!disasterLoading &&
            !disasterError &&
            disasterRisks.length === 0 && (
              <div className="health-empty">
                <span>ℹ️</span>

                <h3>No Disaster Risk Records in Our Database</h3>

                <p>
                  No active natural disaster records are currently stored
                  for this destination. This does not mean the destination
                  is free from natural disaster risks. Check official
                  disaster management information before travelling.
                </p>
              </div>
            )}

          <div className="disaster-risk-grid">

            {disasterRisks.map((risk) => (
              <div className="disaster-risk-card" key={risk._id}>

                <span className="disaster-icon">🌪️</span>

                <h3>{risk.title}</h3>

                <strong
                  className={`disaster-badge ${risk.riskLevel.toLowerCase()}`}
                >
                  {risk.riskLevel} Risk
                </strong>

                <p>
                  <strong>Country:</strong> {risk.country}
                </p>

                {risk.city && (
                  <p>
                    <strong>City:</strong> {risk.city}
                  </p>
                )}

                <p>
                  <strong>Disaster Type:</strong> {risk.disasterType}
                </p>

                <p>{risk.description}</p>

                <h4>Safety Precautions</h4>

                {risk.precautions?.length > 0 ? (
                  <ul>
                    {risk.precautions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No precautions provided.</p>
                )}

                <small>
                  Published:{" "}
                  {risk.publishedAt
                    ? new Date(risk.publishedAt).toLocaleDateString()
                    : "Not specified"}
                </small>

                {risk.sourceUrl && (
                  <p>
                    <a
                      href={risk.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Risk Source →
                    </a>
                  </p>
                )}

              </div>
            ))}

          </div>

          <small>
            Disaster risk records are managed in the TravelSafe database.
            Verify current warnings with official disaster management authorities.
          </small>

        </div>

      </section>
    </div>
  );
}

export default Destination;