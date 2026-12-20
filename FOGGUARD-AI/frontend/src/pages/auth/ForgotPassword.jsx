
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/Login.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    // Demo mode only: no real password reset is performed.
    setSuccess(
      "Demo mode: Your email was accepted for testing. Actual password reset will work after AWS Cognito integration."
    );
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <h1>FOGGUARD AI</h1>
          <p>AI-Powered Fog Detection & Road Safety</p>
        </div>

        <h2>Forgot Password?</h2>

        <p className="login-subtitle">
          Enter your registered email address to
          request password reset instructions.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="register-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
          >
            Reset Password
          </button>

        </form>

        <p className="register-link">
          Remember your password?{" "}
          <Link to="/login">Back to Login</Link>
        </p>

      </div>
    </div>
  );
}

export default ForgotPassword;
