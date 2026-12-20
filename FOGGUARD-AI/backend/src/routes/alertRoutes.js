const express = require("express");
const router = express.Router();

const alertController = require("../controllers/alertController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { cedarAuthorization } = require("../authorization/cedarAuthorization");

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

const authorizeAlert = withFullPath(cedarAuthorization.middleware);

router.post("/", authenticateToken, authorizeAlert, alertController.createAlert);
router.get("/", authenticateToken, authorizeAlert, alertController.getAlerts);
router.patch("/read-all", authenticateToken, authorizeAlert, alertController.readAllAlerts);
router.patch("/:id/read", authenticateToken, authorizeAlert, alertController.readAlert);

module.exports = router;