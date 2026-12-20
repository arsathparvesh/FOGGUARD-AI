
const fs = require("fs");
const path = require("path");

const ALERTS_FILE = path.join(__dirname, "../../data/alerts.json");

function readAlerts() {
  try {
    if (!fs.existsSync(ALERTS_FILE)) {
      fs.writeFileSync(ALERTS_FILE, "[]", "utf8");
    }

    const data = fs.readFileSync(ALERTS_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (error) {
    console.error("Error reading alerts:", error.message);
    return [];
  }
}

function saveAlerts(alerts) {
  fs.writeFileSync(
    ALERTS_FILE,
    JSON.stringify(alerts, null, 2),
    "utf8"
  );
}

function generateAlert(riskData, location = "Unknown Location") {
  if (!riskData || !riskData.level) {
    throw new Error("Valid risk data is required.");
  }

  const alertDetails = {
    Critical: {
      title: "Critical Fog Alert",
      message: `Extremely dangerous visibility conditions reported near ${location}.`,
      severity: "critical"
    },
    High: {
      title: "High Fog Warning",
      message: `High fog risk detected near ${location}.`,
      severity: "high"
    },
    Moderate: {
      title: "Fog Advisory",
      message: `Moderate fog conditions detected near ${location}.`,
      severity: "warning"
    },
    Low: {
      title: "Weather Update",
      message: `Current fog risk is low near ${location}.`,
      severity: "info"
    }
  };

  const details = alertDetails[riskData.level];

  if (!details) {
    throw new Error("Invalid risk level.");
  }

  const alerts = readAlerts();

  const alert = {
    id: `ALERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: details.title,
    message: details.message,
    location,
    severity: details.severity,
    riskScore: riskData.score,
    isRead: false,
    createdAt: new Date().toISOString()
  };

  alerts.unshift(alert);
  saveAlerts(alerts);

  return alert;
}

function getAllAlerts() {
  return readAlerts();
}

function markAlertAsRead(alertId) {
  const alerts = readAlerts();
  const alert = alerts.find(item => item.id === alertId);

  if (!alert) {
    return null;
  }

  alert.isRead = true;
  saveAlerts(alerts);

  return alert;
}

function markAllAlertsAsRead() {
  const alerts = readAlerts();

  alerts.forEach(alert => {
    alert.isRead = true;
  });

  saveAlerts(alerts);

  return alerts;
}

module.exports = {
  generateAlert,
  getAllAlerts,
  markAlertAsRead,
  markAllAlertsAsRead
};
