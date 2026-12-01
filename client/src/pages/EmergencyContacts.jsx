import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/EmergencyContacts.css";

function EmergencyContacts() {
  const initialForm = {
    name: "",
    relationship: "",
    contactType: "Personal",
    phone: "",
    email: "",
    country: "",
    isPrimary: false
  };

  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const config = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  };

  // Fetch contacts
  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/emergency-contacts",
        config
      );

      setContacts(response.data.contacts || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load emergency contacts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Add or update contact
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      let response;

      if (editingId) {
        response = await API.put(
          `/emergency-contacts/${editingId}`,
          form,
          config
        );

        setMessage("Emergency contact updated successfully!");
      } else {
        response = await API.post(
          "/emergency-contacts",
          form,
          config
        );

        setMessage("Emergency contact added successfully!");
      }

      if (response.data.success) {
        setForm(initialForm);
        setEditingId(null);
        await fetchContacts();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save emergency contact."
      );
    }
  };

  // Edit contact
  const handleEdit = (contact) => {
    setForm({
      name: contact.name || "",
      relationship: contact.relationship || "",
      contactType: contact.contactType || "Personal",
      phone: contact.phone || "",
      email: contact.email || "",
      country: contact.country || "",
      isPrimary: contact.isPrimary || false
    });

    setEditingId(contact._id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete contact
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this contact?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      await API.delete(
        `/emergency-contacts/${id}`,
        config
      );

      setMessage("Emergency contact deleted successfully!");
      await fetchContacts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete contact."
      );
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setForm(initialForm);
    setEditingId(null);
    setMessage("");
    setError("");
  };

  if (loading) {
    return (
      <div className="emergency-loading">
        Loading Emergency Contacts...
      </div>
    );
  }

  return (
    <div className="emergency-page">

      <div className="emergency-header">
        <h1>Emergency Contacts</h1>
        <p>
          Keep important emergency contact information
          accessible throughout your journey.
        </p>
      </div>

      <div className="emergency-container">

        <div className="emergency-form-card">
          <h2>
            {editingId ? "Update Contact" : "Add Emergency Contact"}
          </h2>

          {message && (
            <div className="emergency-success">
              {message}
            </div>
          )}

          {error && (
            <div className="emergency-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="emergency-form-grid">

              <div className="emergency-field">
                <label>Contact Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter contact name"
                  required
                />
              </div>

              <div className="emergency-field">
                <label>Relationship</label>
                <input
                  type="text"
                  name="relationship"
                  value={form.relationship}
                  onChange={handleChange}
                  placeholder="e.g. Family, Friend"
                />
              </div>

              <div className="emergency-field">
                <label>Contact Type</label>
                <select
                  name="contactType"
                  value={form.contactType}
                  onChange={handleChange}
                >
                  <option value="Personal">Personal</option>
                  <option value="Police">Police</option>
                  <option value="Ambulance">Ambulance</option>
                  <option value="Fire Department">
                    Fire Department
                  </option>
                  <option value="Embassy">Embassy</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="emergency-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="emergency-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>

              <div className="emergency-field">
                <label>Country</label>
                <input
                  type="text"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Enter country"
                />
              </div>

            </div>

            <label className="primary-contact">
              <input
                type="checkbox"
                name="isPrimary"
                checked={form.isPrimary}
                onChange={handleChange}
              />
              Set as primary emergency contact
            </label>

            <div className="emergency-form-buttons">
              <button type="submit" className="save-contact-btn">
                {editingId ? "Update Contact" : "Add Contact"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-contact-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </div>

        <div className="emergency-list-section">

          <h2>Saved Emergency Contacts</h2>

          {contacts.length === 0 ? (
            <div className="no-emergency-contacts">
              <h3>No Emergency Contacts Yet</h3>
              <p>Add your first emergency contact above.</p>
            </div>
          ) : (

            <div className="emergency-contact-grid">

              {contacts.map((contact) => (
                <div
                  className="emergency-contact-card"
                  key={contact._id}
                >

                  <div className="contact-card-header">
                    <div>
                      <h3>{contact.name}</h3>
                      <span>{contact.contactType}</span>
                    </div>

                    {contact.isPrimary && (
                      <span className="primary-badge">
                        Primary
                      </span>
                    )}
                  </div>

                  <div className="contact-details">
                    <p>
                      <strong>Relationship:</strong>{" "}
                      {contact.relationship || "Not specified"}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      <a href={`tel:${contact.phone}`}>
                        {contact.phone}
                      </a>
                    </p>

                    {contact.email && (
                      <p>
                        <strong>Email:</strong>{" "}
                        <a href={`mailto:${contact.email}`}>
                          {contact.email}
                        </a>
                      </p>
                    )}

                    {contact.country && (
                      <p>
                        <strong>Country:</strong> {contact.country}
                      </p>
                    )}
                  </div>

                  <div className="contact-card-actions">
                    <button
                      className="edit-contact-btn"
                      onClick={() => handleEdit(contact)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-contact-btn"
                      onClick={() => handleDelete(contact._id)}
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
    </div>
  );
}

export default EmergencyContacts;