
const {
  generateAlert,
  getAllAlerts,
  markAlertAsRead,
  markAllAlertsAsRead
} = require("../services/alertService");

// Generate a new alert
const createAlert = (req, res) => {
  try {
    const { riskData, location } = req.body;

    if (!riskData || !riskData.level) {
      return res.status(400).json({
        success: false,
        message: "Valid riskData is required."
      });
    }

    const alert = generateAlert(riskData, location);

    return res.status(201).json({
      success: true,
      message: "Alert generated successfully.",
      data: alert
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get all alerts
const getAlerts = (req, res) => {
  const alerts = getAllAlerts();

  return res.status(200).json({
    success: true,
    totalAlerts: alerts.length,
    unreadAlerts: alerts.filter(alert => !alert.isRead).length,
    data: alerts
  });
};

// Mark one alert as read
const readAlert = (req, res) => {
  const alert = markAlertAsRead(req.params.id);

  if (!alert) {
    return res.status(404).json({
      success: false,
      message: "Alert not found."
    });
  }

  return res.status(200).json({
    success: true,
    message: "Alert marked as read.",
    data: alert
  });
};

// Mark all alerts as read
const readAllAlerts = (req, res) => {
  const alerts = markAllAlertsAsRead();

  return res.status(200).json({
    success: true,
    message: "All alerts marked as read.",
    data: alerts
  });
};

module.exports = {
  createAlert,
  getAlerts,
  readAlert,
  readAllAlerts
};
