import EmergencyContact from "../models/EmergencyContact.js";

// Add Emergency Contact
export const addEmergencyContact = async (req, res) => {
  try {
    const {
      name,
      relationship,
      contactType,
      phone,
      email,
      country,
      isPrimary
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and phone number are required."
      });
    }

    // Only one primary contact per user
    if (isPrimary) {
      await EmergencyContact.updateMany(
        { user: req.user.id },
        { $set: { isPrimary: false } }
      );
    }

    const contact = await EmergencyContact.create({
      user: req.user.id,
      name,
      relationship,
      contactType,
      phone,
      email,
      country,
      isPrimary: Boolean(isPrimary)
    });

    res.status(201).json({
      success: true,
      message: "Emergency contact added successfully!",
      contact
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Emergency Contacts
export const getEmergencyContacts = async (req, res) => {
  try {
    const contacts = await EmergencyContact.find({
      user: req.user.id
    }).sort({ isPrimary: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Emergency Contact
export const updateEmergencyContact = async (req, res) => {
  try {
    const {
      name,
      relationship,
      contactType,
      phone,
      email,
      country,
      isPrimary
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and phone number are required."
      });
    }

    const contact = await EmergencyContact.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found."
      });
    }

    if (isPrimary === true) {
      await EmergencyContact.updateMany(
        { user: req.user.id, _id: { $ne: contact._id } },
        { $set: { isPrimary: false } }
      );
    }

    contact.name = name;
    contact.relationship = relationship || "Other";
    contact.contactType = contactType || "Personal";
    contact.phone = phone;
    contact.email = email || "";
    contact.country = country || "";
    contact.isPrimary = Boolean(isPrimary);

    await contact.save();

    res.status(200).json({
      success: true,
      message: "Emergency contact updated successfully!",
      contact
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Emergency Contact
export const deleteEmergencyContact = async (req, res) => {
  try {
    const contact = await EmergencyContact.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Emergency contact deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};