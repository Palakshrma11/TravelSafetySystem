import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/MyNotifications.css";

function MyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.patch(
        `/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchNotifications();
    } catch (err) {
      alert("Unable to mark notification as read.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.patch(
        "/notifications/mark-all-read",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchNotifications();
    } catch (err) {
      alert("Unable to mark all notifications as read.");
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      await API.delete(`/notifications/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchNotifications();
    } catch (err) {
      alert("Unable to delete notification.");
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    
    <div className="notifications-page">
      <div className="notifications-container">

        <div className="notifications-header">
          <div>
            <h1>My Notifications</h1>
            <p>
              Stay updated with important travel safety alerts.
            </p>
            <span className="unread-count">
              {unreadCount} Unread Notifications
            </span>
          </div>

          <button
  onClick={async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.post(
        "/notifications",
        {
          title: "Travel Safety Alert",
          message: "Please check the latest safety information before travelling to Delhi.",
          type: "General",
          severity: "Moderate"
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Notification created successfully!");
      window.location.reload();

    } catch (error) {
      alert(error.response?.data?.message || "Failed to create notification");
    }
  }}
>
  Test Notification
</button>
          
        </div>

        {loading ? (
          <p className="notification-message">Loading notifications...</p>
        ) : error ? (
          <p className="notification-error">{error}</p>
        ) : notifications.length === 0 ? (
          <div className="empty-notifications">
            <h2>🔔 No Notifications Yet</h2>
            <p>
              You will see your travel safety updates here.
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-card ${
                  notification.isRead ? "read" : "unread"
                }`}
              >
                <div className="notification-content">
                  <div className="notification-top">
                    <span className="notification-type">
                      {notification.type}
                    </span>

                    <span
                      className={`notification-severity ${notification.severity?.toLowerCase()}`}
                    >
                      {notification.severity}
                    </span>
                  </div>

                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>

                  <small>
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>
                </div>

                <div className="notification-actions">
                  {!notification.isRead && (
                    <button
                      onClick={() => markAsRead(notification._id)}
                      className="read-btn"
                    >
                      Mark Read
                    </button>
                  )}

                  <button
                    onClick={() => deleteNotification(notification._id)}
                    className="delete-notification-btn"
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
  );
}

export default MyNotifications;