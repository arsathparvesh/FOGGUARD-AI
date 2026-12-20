
const sensorService = require("../services/sensorService");

// =====================================
// REGISTER NEW SENSOR
// POST /api/sensors
// =====================================
const createSensor = async (req, res) => {
  try {
    const sensor = await sensorService.registerSensor(req.body);

    return res.status(201).json({
      success: true,
      message: "Sensor registered successfully.",
      data: sensor
    });
  } catch (error) {
    console.error("[CREATE SENSOR ERROR]", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to register sensor."
    });
  }
};

// =====================================
// GET ALL SENSORS
// GET /api/sensors
// =====================================
const getSensors = async (req, res) => {
  try {
    const sensors = await sensorService.getAllSensors();

    return res.status(200).json({
      success: true,
      totalSensors: sensors.length,
      data: sensors
    });
  } catch (error) {
    console.error("[GET SENSORS ERROR]", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve sensors."
    });
  }
};

// =====================================
// GET SENSOR BY ID
// GET /api/sensors/:id
// =====================================
const getSensor = async (req, res) => {
  try {
    const sensor = await sensorService.getSensorById(req.params.id);

    if (!sensor) {
      return res.status(404).json({
        success: false,
        message: "Sensor not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: sensor
    });
  } catch (error) {
    console.error("[GET SENSOR ERROR]", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve sensor."
    });
  }
};

// =====================================
// UPDATE SENSOR READING
// PATCH /api/sensors/:id/reading
// =====================================
const updateReading = async (req, res) => {
  try {
    const { value } = req.body;

    if (value === undefined || value === null || value === "") {
      return res.status(400).json({
        success: false,
        message: "Sensor reading value is required."
      });
    }

    const sensor = await sensorService.updateSensorReading(
      req.params.id,
      value
    );

    if (!sensor) {
      return res.status(404).json({
        success: false,
        message: "Sensor not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sensor reading updated successfully.",
      data: sensor
    });
  } catch (error) {
    console.error("[UPDATE SENSOR READING ERROR]", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update sensor reading."
    });
  }
};

// =====================================
// UPDATE SENSOR STATUS
// PATCH /api/sensors/:id/status
// =====================================
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Sensor status is required."
      });
    }

    const sensor = await sensorService.updateSensorStatus(
      req.params.id,
      status
    );

    if (!sensor) {
      return res.status(404).json({
        success: false,
        message: "Sensor not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sensor status updated successfully.",
      data: sensor
    });
  } catch (error) {
    console.error("[UPDATE SENSOR STATUS ERROR]", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update sensor status."
    });
  }
};

// =====================================
// DELETE SENSOR
// DELETE /api/sensors/:id
// =====================================
const removeSensor = async (req, res) => {
  try {
    const deleted = await sensorService.deleteSensor(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Sensor not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sensor deleted successfully."
    });
  } catch (error) {
    console.error("[DELETE SENSOR ERROR]", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete sensor."
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================
module.exports = {
  createSensor,
  getSensors,
  getSensor,
  updateReading,
  updateStatus,
  removeSensor
};
