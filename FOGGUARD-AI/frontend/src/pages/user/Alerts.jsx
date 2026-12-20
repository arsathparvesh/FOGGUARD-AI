
import React, { useEffect, useMemo, useState } from "react";

import {
  Bell,
  AlertTriangle,
  CloudFog,
  CloudRain,
  Route,
  Search,
  CheckCircle,
  Clock,
  Check,
  Info,
  Filter,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../config";
import "../../styles/Alerts.css";

const API_URL = `${API_BASE_URL}/alerts`;

function Alerts() {
  const { token } = useAuth();

  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Convert backend alert into frontend format
  const normalizeAlert = (alert) => {
    const severity = alert.severity || "info";

    let category = "Weather";

    if (severity === "critical" || severity === "high") {
      category = "Fog";
    }

    return {
      ...alert,
      read: Boolean(alert.isRead),
      severity:
        severity.charAt(0).toUpperCase() +
        severity.slice(1),
      category,
      time: new Date(alert.createdAt),
    };
  };

  // GET ALL ALERTS
  const fetchAlerts = async () => {
    if (!token) {
      setError("Authentication required. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load alerts."
        );
      }

      const backendAlerts = Array.isArray(result.data)
        ? result.data
        : [];

      setAlerts(backendAlerts.map(normalizeAlert));
    } catch (err) {
      setError(err.message || "Failed to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [token]);

  // MARK ONE ALERT AS READ
  const markAsRead = async (id) => {
    if (!token || actionLoading) return;

    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(id)}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to mark alert as read."
        );
      }

      setAlerts((previous) =>
        previous.map((alert) =>
          alert.id === id
            ? { ...alert, read: true, isRead: true }
            : alert
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // MARK ALL ALERTS AS READ
  const markAllAsRead = async () => {
    if (!token || actionLoading || unreadCount === 0) return;

    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to mark all alerts as read."
        );
      }

      setAlerts((previous) =>
        previous.map((alert) => ({
          ...alert,
          read: true,
          isRead: true,
        }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // SUMMARY COUNTS
  const unreadCount = alerts.filter(
    (alert) => !alert.read
  ).length;

  const criticalCount = alerts.filter(
    (alert) => alert.severity === "Critical"
  ).length;

  const warningCount = alerts.filter(
    (alert) =>
      alert.severity === "High" ||
      alert.severity === "Warning" ||
      alert.severity === "Moderate"
  ).length;

  // SEARCH AND FILTER
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Unread" && !alert.read) ||
        alert.category === filter ||
        alert.severity === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        alert.title.toLowerCase().includes(searchText) ||
        alert.message.toLowerCase().includes(searchText) ||
        alert.category.toLowerCase().includes(searchText) ||
        (alert.location || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [alerts, filter, search]);

  const getAlertIcon = (category) => {
    if (category === "Fog") return CloudFog;
    if (category === "Weather") return CloudRain;
    if (category === "Route") return Route;
    return Bell;
  };

  const formatTime = (date) => {
    if (!date || Number.isNaN(date.getTime())) {
      return "Unknown time";
    }

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="alerts-page">

      {/* HEADER */}
      <header className="alerts-header">
        <div>
          <p className="alerts-eyebrow">
            FOGGUARD AI / NOTIFICATIONS
          </p>

          <h1>Alerts & Notifications</h1>

          <p>
            Monitor fog warnings, weather updates and
            important route safety notifications.
          </p>
        </div>

        <div className="alerts-header-icon">
          <Bell size={28} />
          {unreadCount > 0 && (
            <span>{unreadCount}</span>
          )}
        </div>
      </header>

      {/* LIVE BACKEND STATUS */}
      <div className="alerts-demo-notice">
        <Info size={21} />
        <p>
          Live notifications are loaded from the FOGGUARD AI backend.
        </p>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alerts-demo-notice" role="alert">
          <AlertTriangle size={21} />
          <p>{error}</p>
          <button type="button" onClick={fetchAlerts}>
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <section className="alerts-summary">

        <article className="alerts-summary-card">
          <div className="alerts-summary-icon blue">
            <Bell size={23} />
          </div>
          <div>
            <p>Total Alerts</p>
            <h2>{alerts.length}</h2>
          </div>
        </article>

        <article className="alerts-summary-card">
          <div className="alerts-summary-icon red">
            <ShieldAlert size={23} />
          </div>
          <div>
            <p>Critical Alerts</p>
            <h2>{criticalCount}</h2>
          </div>
        </article>

        <article className="alerts-summary-card">
          <div className="alerts-summary-icon orange">
            <AlertTriangle size={23} />
          </div>
          <div>
            <p>Warnings</p>
            <h2>{warningCount}</h2>
          </div>
        </article>

        <article className="alerts-summary-card">
          <div className="alerts-summary-icon purple">
            <CheckCircle size={23} />
          </div>
          <div>
            <p>Unread Alerts</p>
            <h2>{unreadCount}</h2>
          </div>
        </article>

      </section>

      {/* ALERT CONTROLS */}
      <section className="alerts-controls">

        <div className="alerts-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search notifications..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="alerts-actions">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || actionLoading}
          >
            <Check size={17} />
            {actionLoading ? "Please wait..." : "Mark all read"}
          </button>
        </div>

      </section>

      {/* FILTERS */}
      <section className="alerts-filter-section">

        <div className="alerts-filter-title">
          <Filter size={17} />
          Filter:
        </div>

        <div className="alerts-filter-buttons">
          {[
            "All",
            "Unread",
            "Critical",
            "High",
            "Moderate",
            "Warning",
            "Fog",
            "Weather",
            "Route",
          ].map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </section>

      {/* ALERT LIST */}
      <section className="alerts-list-section">

        <div className="alerts-list-heading">
          <div>
            <h2>Recent Notifications</h2>
            <p>
              {filteredAlerts.length} notification(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="alerts-empty">
            <Clock size={35} />
            <h3>Loading notifications...</h3>
          </div>
        ) : filteredAlerts.length > 0 ? (

          <div className="alerts-list">

            {filteredAlerts.map((alert) => {
              const Icon = getAlertIcon(alert.category);

              return (
                <article
                  className={`alert-item ${
                    !alert.read ? "unread" : ""
                  }`}
                  key={alert.id}
                >

                  <div
                    className={`alert-item-icon ${
                      alert.severity.toLowerCase()
                    }`}
                  >
                    <Icon size={23} />
                  </div>

                  <div className="alert-item-content">

                    <div className="alert-item-top">
                      <h3>{alert.title}</h3>

                      <span
                        className={`alert-severity ${
                          alert.severity.toLowerCase()
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>

                    <p>{alert.message}</p>

                    <div className="alert-item-meta">
                      <span>
                        <Clock size={14} />
                        {formatTime(alert.time)}
                      </span>

                      <span>{alert.location || alert.category}</span>

                      {!alert.read && (
                        <span className="alert-unread-label">
                          Unread
                        </span>
                      )}
                    </div>

                  </div>

                  <div className="alert-item-action">
                    {!alert.read ? (
                      <button
                        type="button"
                        onClick={() => markAsRead(alert.id)}
                        disabled={actionLoading}
                        title="Mark as read"
                      >
                        <Check size={18} />
                      </button>
                    ) : (
                      <CheckCircle
                        size={19}
                        className="alert-read-icon"
                      />
                    )}
                  </div>

                </article>
              );
            })}

          </div>

        ) : (

          <div className="alerts-empty">
            <Bell size={40} />
            <h3>No notifications found</h3>
            <p>
              Try changing your filter or search term.
            </p>
          </div>

        )}

      </section>

      {/* FOOTER */}
      <div className="alerts-footer">
        <Info size={18} />
        <p>
          These notifications are provided by the FOGGUARD AI backend.
          They are not verified real-time emergency warnings.
          Always follow official weather and road authority instructions.
        </p>
      </div>

    </div>
  );
}

export default Alerts;
