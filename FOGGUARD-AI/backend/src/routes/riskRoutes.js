
const express = require("express");
const router = express.Router();

const riskController = require("../controllers/riskController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { cedarAuthorization } = require("../authorization/cedarAuthorization");

// Preserve full API path for Cedar HTTP path matching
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

const authorizeRisk = withFullPath(cedarAuthorization.middleware);

// Protected Fog Risk API with Cedar authorization
router.post(
  "/",
  authenticateToken,
  authorizeRisk,
  riskController.getFogRisk
);

module.exports = router;
