import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import "../styles/AlertSettings.css";

function AlertSettings() {
  const [preferences, setPreferences] = useState({
    emailEnabled: false,
    weatherAlerts: true,
    healthAlerts: true,
    politicalAlerts: true,
    disasterAlerts: true,
    advisoryAlerts: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await API.get("/notifications/preferences", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data.alertPreferences) {
          setPreferences((previous) => ({
            ...previous,
            ...response.data.alertPreferences
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load alert preferences."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPreferences();
    } else {
      setError("Please login to manage your alert settings.");
      setLoading(false);
    }
  }, [token]);

  const handleToggle = (field) => {
    setPreferences((previous) => ({
      ...previous,
      [field]: !previous[field]
    }));

    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await API.patch(
        "/notifications/preferences",
        preferences,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPreferences((previous) => ({
        ...previous,
        ...response.data.alertPreferences
      }));

      setMessage("Alert preferences saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save alert preferences."
      );
    } finally {
      setSaving(false);
    }
  };

  const alertOptions = [
    {
      key: "weatherAlerts",
      title: "Weather Alerts",
      description: "Receive alerts about extreme weather conditions.",
      icon: "🌦️"
    },
    {
      key: "healthAlerts",
      title: "Health Alerts",
      description: "Receive disease outbreaks and health advisories.",
      icon: "🏥"
    },
    {
      key: "politicalAlerts",
      title: "Political Risk Alerts",
      description: "Stay informed about political instability.",
      icon: "🏛️"
    },
    {
      key: "disasterAlerts",
      title: "Natural Disaster Alerts",
      description: "Get warnings about floods, earthquakes and storms.",
      icon: "🌪️"
    },
    {
      key: "advisoryAlerts",
      title: "Government Advisories",
      description: "Receive important government travel warnings.",
      icon: "📢"
    }
  ];

  if (loading) {
    return <div className="alert-settings-loading">Loading settings...</div>;
  }

  return (
    <div className="alert-settings-page">
      <div className="alert-settings-container">

        <div className="alert-settings-header">
          <h1>🔔 Alert Subscription Settings</h1>
          <p>Manage your TravelSafe notifications and stay informed.</p>
        </div>

        <div className="email-settings-card">
          <div>
            <h3>📧 Email Notifications</h3>
            <p>Receive travel safety alerts directly in your email inbox.</p>
          </div>

          <label className="alert-switch">
            <input
              type="checkbox"
              checked={preferences.emailEnabled}
              onChange={() => handleToggle("emailEnabled")}
            />
            <span className="alert-slider"></span>
          </label>
        </div>

        <div className="alert-options-card">
          <h2>Choose Your Alert Categories</h2>
          <p className="alert-options-subtitle">
            Select which types of travel alerts you want to receive.
          </p>

          {alertOptions.map((option) => (
            <div className="alert-option" key={option.key}>
              <div className="alert-option-info">
                <span className="alert-option-icon">{option.icon}</span>

                <div>
                  <h3>{option.title}</h3>
                  <p>{option.description}</p>
                </div>
              </div>

              <label className="alert-switch">
                <input
                  type="checkbox"
                  checked={preferences[option.key]}
                  onChange={() => handleToggle(option.key)}
                />
                <span className="alert-slider"></span>
              </label>
            </div>
          ))}
        </div>

        {message && <div className="alert-success">{message}</div>}
        {error && <div className="alert-error">{error}</div>}

        <button
          className="save-alert-settings"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Preferences"}
        </button>

      </div>
    </div>
  );
}

export default AlertSettings;