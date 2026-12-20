
const fs = require("fs");
const path = require("path");

const SENSORS_FILE = path.join(__dirname, "../../data/sensors.json");

function readSensors() {
  try {
    if (!fs.existsSync(SENSORS_FILE)) {
      fs.writeFileSync(SENSORS_FILE, "[]", "utf8");
    }

    const data = fs.readFileSync(SENSORS_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (error) {
    console.error("Error reading sensors:", error.message);
    return [];
  }
}

function saveSensors(sensors) {
  fs.writeFileSync(
    SENSORS_FILE,
    JSON.stringify(sensors, null, 2),
    "utf8"
  );
}

function registerSensor(sensorData) {
  if (!sensorData || typeof sensorData !== "object") {
    throw new Error("Valid sensor data is required.");
  }

  const { name, type, location, unit } = sensorData;

  if (!name || !type || !location || !unit) {
    throw new Error("Name, type, location and unit are required.");
  }

  const sensors = readSensors();

  const sensor = {
    id: `SENSOR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    type,
    location,
    unit,
    status: "active",
    latestValue: null,
    lastUpdated: null,
    createdAt: new Date().toISOString()
  };

  sensors.push(sensor);
  saveSensors(sensors);

  return sensor;
}

function getAllSensors() {
  return readSensors();
}

function getSensorById(sensorId) {
  return readSensors().find(sensor => sensor.id === sensorId) || null;
}

function updateSensorReading(sensorId, value) {
  const sensors = readSensors();
  const sensor = sensors.find(item => item.id === sensorId);

  if (!sensor) return null;

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    throw new Error("Sensor reading must be a valid number.");
  }

  sensor.latestValue = numericValue;
  sensor.lastUpdated = new Date().toISOString();

  saveSensors(sensors);
  return sensor;
}

function updateSensorStatus(sensorId, status) {
  const sensors = readSensors();
  const sensor = sensors.find(item => item.id === sensorId);

  if (!sensor) return null;

  const allowedStatuses = ["active", "inactive", "maintenance"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid sensor status.");
  }

  sensor.status = status;
  saveSensors(sensors);

  return sensor;
}

function deleteSensor(sensorId) {
  const sensors = readSensors();
  const index = sensors.findIndex(sensor => sensor.id === sensorId);

  if (index === -1) return false;

  sensors.splice(index, 1);
  saveSensors(sensors);

  return true;
}

module.exports = {
  registerSensor,
  getAllSensors,
  getSensorById,
  updateSensorReading,
  updateSensorStatus,
  deleteSensor
};
