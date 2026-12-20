
const express = require("express");
const router = express.Router();

// Controllers
const sensorController = require("../controllers/sensorController");

// Authentication
const { authenticateToken } = require("../middleware/authMiddleware");

// Cedar Authorization
const {
  cedarAuthorization
} = require("../authorization/cedarAuthorization");

// Sensor Service
const sensorService = require("../services/sensorService");

// Give Cedar the complete URL instead of the mounted router path
const withFullPath = (middleware) => {
  return (req, res, next) => {
    const originalUrl = req.url;

    req.url = req.originalUrl;

    middleware(req, res, (error) => {
      req.url = originalUrl;
      next(error);
    });
  };
};

// Application-level Cedar authorization
const authorizeApplication = withFullPath(
  cedarAuthorization.middleware
);

// Individual Sensor-level Cedar authorization
const authorizeSensor = withFullPath(
  cedarAuthorization.handlerSpecificMiddleware({
    resourceProvider: async (req) => {
      const sensor = await sensorService.getSensorById(
        req.params.id
      );

      if (!sensor) {
        return null;
      }

      return {
        uid: {
          type: "Fogguard::Sensor",
          id: String(sensor.id)
        },
        attrs: {
          name: sensor.name,
          location: sensor.location
        },
        parents: []
      };
    }
  })
);

// REGISTER NEW SENSOR
// POST /api/sensors
router.post(
  "/",
  authenticateToken,
  authorizeApplication,
  sensorController.createSensor
);

// GET ALL SENSORS
// GET /api/sensors
router.get(
  "/",
  authenticateToken,
  authorizeApplication,
  sensorController.getSensors
);

// GET SENSOR BY ID
// GET /api/sensors/:id
router.get(
  "/:id",
  authenticateToken,
  authorizeSensor,
  sensorController.getSensor
);

// UPDATE SENSOR READING
// PATCH /api/sensors/:id/reading
router.patch(
  "/:id/reading",
  authenticateToken,
  authorizeSensor,
  sensorController.updateReading
);

// UPDATE SENSOR STATUS
// PATCH /api/sensors/:id/status
router.patch(
  "/:id/status",
  authenticateToken,
  authorizeSensor,
  sensorController.updateStatus
);

// DELETE SENSOR
// DELETE /api/sensors/:id
router.delete(
  "/:id",
  authenticateToken,
  authorizeSensor,
  sensorController.removeSensor
);

module.exports = router;
