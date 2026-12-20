
const express = require("express");
const router = express.Router();

const routeController = require("../controllers/routeController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { cedarAuthorization } = require("../authorization/cedarAuthorization");

// Preserve the full API path for Cedar HTTP path matching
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

const authorizeRoute = withFullPath(cedarAuthorization.middleware);

// Protected Route Safety API with Cedar authorization
router.post(
  "/check",
  authenticateToken,
  authorizeRoute,
  routeController.checkRouteSafety
);

module.exports = router;
