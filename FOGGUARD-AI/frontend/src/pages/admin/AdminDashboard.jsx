
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Cloud,
  Radio,
  Bell,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  ArrowRight,
  Clock,
  Settings,
  Map,
  AlertTriangle,
  CheckCircle,
  Server,
} from "lucide-react";

import "../../styles/AdminDashboard.css";

const activities = [
  {
    id: 1,
    title: "Weather monitoring module opened",
    detail: "Weather monitoring",
    time: "Recent demo activity",
    icon: Cloud,
  },
  {
    id: 2,
    title: "Sensor status checked",
    detail: "IoT monitoring",
    time: "Recent demo activity",
    icon: Radio,
  },
  {
    id: 3,
    title: "Safety notification reviewed",
    detail: "Alerts management",
    time: "Recent demo activity",
    icon: Bell,
  },
  {
    id: 4,
    title: "Route safety module viewed",
    detail: "Route monitoring",
    time: "Recent demo activity",
    icon: Map,
  },
];

const weatherData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 38 },
  { day: "Thu", value: 78 },
  { day: "Fri", value: 55 },
  { day: "Sat", value: 88 },
  { day: "Sun", value: 60 },
];

function AdminDashboard() {
  const navigate = useNavigate();

  const stats = [
    {
      title: "Total Users",
      value: "Demo",
      description: "Backend connection pending",
      icon: Users,
      color: "blue",
    },
    {
      title: "Weather Service",
      value: "Configured",
      description: "Weather API module",
      icon: Cloud,
      color: "purple",
    },
    {
      title: "Connected Sensors",
      value: "0 / 4",
      description: "Hardware integration pending",
      icon: Radio,
      color: "orange",
    },
    {
      title: "Demo Alerts",
      value: "4",
      description: "Sample notifications",
      icon: Bell,
      color: "red",
    },
  ];

  const quickLinks = [
    {
      title: "Weather Monitoring",
      description: "View weather information",
      icon: Cloud,
      path: "/weather",
    },
    {
      title: "Sensor Monitoring",
      description: "Check IoT sensor status",
      icon: Radio,
      path: "/sensors",
    },
    {
      title: "Alerts Management",
      description: "Review notifications",
      icon: Bell,
      path: "/alerts",
    },
    {
      title: "Safety Tips",
      description: "View safety guidelines",
      icon: ShieldCheck,
      path: "/safety-tips",
    },
    {
      title: "Risk Checker",
      description: "Review fog risk estimates",
      icon: AlertTriangle,
      path: "/risk-checker",
    },
    {
      title: "Route Safety",
      description: "Explore route safety",
      icon: Map,
      path: "/route-safety",
    },
  ];

  return (
    <div className="admin-page">

      {/* HEADER */}
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">
            FOGGUARD AI / ADMINISTRATION
          </p>

          <h1>Admin Dashboard</h1>

          <p>
            Monitor your platform modules and system
            configuration from one place.
          </p>
        </div>

        <div className="admin-header-status">
          <span className="admin-status-dot"></span>
          Demo Environment
        </div>
      </header>

      {/* DEMO NOTICE */}
      <div className="admin-demo-notice">
        <Activity size={21} />

        <p>
          <strong>Demo Dashboard:</strong> Some statistics
          and activity entries are illustrative. Connect
          authentication, database and hardware services
          to display actual platform information.
        </p>
      </div>

      {/* STATISTICS */}
      <section className="admin-stats-grid">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="admin-stat-card" key={stat.title}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>

              <div className="admin-stat-content">
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <span>{stat.description}</span>
              </div>

              <ArrowUpRight
                className="admin-stat-arrow"
                size={19}
              />
            </article>
          );
        })}

      </section>

      {/* SYSTEM OVERVIEW */}
      <section className="admin-section">

        <div className="admin-section-heading">
          <div>
            <h2>System Overview</h2>
            <p>Current integration and service status</p>
          </div>

          <Server size={23} />
        </div>

        <div className="admin-overview-grid">

          <article className="admin-overview-card">
            <div className="admin-overview-title">
              <Cloud size={20} />
              <h3>Weather Service</h3>
            </div>

            <div className="admin-overview-status">
              <span className="admin-status-badge configured">
                Configured
              </span>
            </div>

            <p>
              Weather service module is configured.
              Live data availability depends on API requests.
            </p>

            <button
              type="button"
              onClick={() => navigate("/weather")}
            >
              View Weather <ArrowRight size={16} />
            </button>
          </article>

          <article className="admin-overview-card">
            <div className="admin-overview-title">
              <Radio size={20} />
              <h3>IoT Sensors</h3>
            </div>

            <div className="admin-overview-status">
              <span className="admin-status-badge pending">
                Integration Pending
              </span>
            </div>

            <p>
              No physical sensors are currently connected
              to this demonstration system.
            </p>

            <button
              type="button"
              onClick={() => navigate("/sensors")}
            >
              View Sensors <ArrowRight size={16} />
            </button>
          </article>

          <article className="admin-overview-card">
            <div className="admin-overview-title">
              <Bell size={20} />
              <h3>Notifications</h3>
            </div>

            <div className="admin-overview-status">
              <span className="admin-status-badge demo">
                Demo Data
              </span>
            </div>

            <p>
              Sample notifications are available for
              testing the alerts interface.
            </p>

            <button
              type="button"
              onClick={() => navigate("/alerts")}
            >
              View Alerts <ArrowRight size={16} />
            </button>
          </article>

        </div>
      </section>

      {/* CHART AND ACTIVITIES */}
      <section className="admin-bottom-grid">

        {/* WEATHER CHART */}
        <article className="admin-panel">

          <div className="admin-panel-heading">
            <div>
              <h2>Weather Activity</h2>
              <p>Illustrative weekly activity values</p>
            </div>

            <Cloud size={22} />
          </div>

          <div className="admin-chart">
            {weatherData.map((item) => (
              <div className="admin-chart-column" key={item.day}>
                <span className="admin-chart-value">
                  {item.value}
                </span>

                <div className="admin-chart-track">
                  <div
                    className="admin-chart-bar"
                    style={{ height: `${item.value}%` }}
                  ></div>
                </div>

                <span className="admin-chart-day">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          <p className="admin-chart-note">
            <InfoText />
          </p>

        </article>

        {/* RECENT ACTIVITIES */}
        <article className="admin-panel">

          <div className="admin-panel-heading">
            <div>
              <h2>Recent Activities</h2>
              <p>Illustrative activity entries</p>
            </div>

            <Clock size={22} />
          </div>

          <div className="admin-activity-list">

            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  className="admin-activity-item"
                  key={activity.id}
                >
                  <div className="admin-activity-icon">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h3>{activity.title}</h3>
                    <p>{activity.detail}</p>
                    <span>{activity.time}</span>
                  </div>
                </div>
              );
            })}

          </div>

        </article>

      </section>

      {/* QUICK LINKS */}
      <section className="admin-section">

        <div className="admin-section-heading">
          <div>
            <h2>Quick Management</h2>
            <p>Navigate to platform modules</p>
          </div>

          <Settings size={23} />
        </div>

        <div className="admin-quick-grid">

          {quickLinks.map((link) => {
            const Icon = link.icon;

            return (
              <button
                type="button"
                className="admin-quick-card"
                key={link.path}
                onClick={() => navigate(link.path)}
              >
                <div className="admin-quick-icon">
                  <Icon size={22} />
                </div>

                <div>
                  <h3>{link.title}</h3>
                  <p>{link.description}</p>
                </div>

                <ArrowRight size={18} />
              </button>
            );
          })}

        </div>
      </section>

      {/* FOOTER */}
      <footer className="admin-footer">
        <CheckCircle size={18} />

        <p>
          FOGGUARD AI Admin Panel · Demonstration Interface.
          Actual user management, database records and
          system controls require backend integration.
        </p>
      </footer>

    </div>
  );
}

function InfoText() {
  return (
    <span>
      These chart values are sample visualization data,
      not measured weather conditions.
    </span>
  );
}

export default AdminDashboard;
