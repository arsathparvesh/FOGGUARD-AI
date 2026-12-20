
import React, { useState, useEffect } from "react";

import {
  Radio,
  Thermometer,
  Droplets,
  Wind,
  Eye,
  Activity,
  Info,
  RefreshCw,
  Wifi,
  WifiOff,
  Clock,
  Gauge,
  AlertTriangle,
} from "lucide-react";

import "../../styles/SensorMonitoring.css";

function SensorMonitoring() {
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  // Demo data - no physical sensors connected
  const sensors = [
    {
      id: 1,
      name: "Temperature Sensor",
      type: "Environmental",
      value: "--",
      unit: "°C",
      icon: Thermometer,
      status: "Offline",
      description: "Ambient temperature monitoring",
    },
    {
      id: 2,
      name: "Humidity Sensor",
      type: "Environmental",
      value: "--",
      unit: "%",
      icon: Droplets,
      status: "Offline",
      description: "Atmospheric humidity monitoring",
    },
    {
      id: 3,
      name: "Wind Sensor",
      type: "Environmental",
      value: "--",
      unit: "km/h",
      icon: Wind,
      status: "Offline",
      description: "Wind speed monitoring",
    },
    {
      id: 4,
      name: "Visibility Sensor",
      type: "Road Safety",
      value: "--",
      unit: "km",
      icon: Eye,
      status: "Offline",
      description: "Road visibility monitoring",
    },
  ];

  const connectedSensors = sensors.filter(
    (sensor) => sensor.status === "Online"
  ).length;

  const offlineSensors = sensors.length - connectedSensors;

  const handleRefresh = () => {
    setRefreshing(true);

    setTimeout(() => {
      setLastUpdated(new Date());
      setRefreshing(false);
    }, 800);
  };

  useEffect(() => {
    setLastUpdated(new Date());
  }, []);

  return (
    <div className="sensor-page">

      {/* HEADER */}
      <header className="sensor-header">
        <div>
          <p className="sensor-eyebrow">
            FOGGUARD AI / IOT MONITORING
          </p>

          <h1>Sensor Monitoring</h1>

          <p>
            Monitor environmental sensors and roadside
            conditions from one dashboard.
          </p>
        </div>

        <button
          className="sensor-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "sensor-spin" : ""}
          />
          {refreshing ? "Checking..." : "Refresh Status"}
        </button>
      </header>

      {/* HARDWARE NOTICE */}
      <section className="sensor-info">
        <Info size={23} />

        <div>
          <h3>Hardware Integration Required</h3>

          <p>
            No physical IoT sensors are connected currently.
            Live sensor readings will become available after
            hardware and backend integration.
          </p>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="sensor-summary-grid">

        <article className="sensor-summary-card">
          <div className="sensor-summary-icon blue">
            <Radio size={24} />
          </div>

          <div>
            <p>Total Sensors</p>
            <h2>{sensors.length}</h2>
          </div>
        </article>

        <article className="sensor-summary-card">
          <div className="sensor-summary-icon green">
            <Wifi size={24} />
          </div>

          <div>
            <p>Connected Sensors</p>
            <h2>{connectedSensors}</h2>
          </div>
        </article>

        <article className="sensor-summary-card">
          <div className="sensor-summary-icon red">
            <WifiOff size={24} />
          </div>

          <div>
            <p>Offline Sensors</p>
            <h2>{offlineSensors}</h2>
          </div>
        </article>

        <article className="sensor-summary-card">
          <div className="sensor-summary-icon purple">
            <Activity size={24} />
          </div>

          <div>
            <p>System Status</p>
            <h2 className="sensor-status-text">
              Awaiting Setup
            </h2>
          </div>
        </article>

      </section>

      {/* SENSOR LIST */}
      <section className="sensor-section">

        <div className="sensor-section-header">
          <div>
            <h2>Environmental Sensors</h2>

            <p>
              Current hardware connection status
            </p>
          </div>

          <span className="sensor-count">
            {sensors.length} Sensors
          </span>
        </div>

        <div className="sensor-grid">

          {sensors.map((sensor) => {
            const Icon = sensor.icon;

            return (
              <article
                className="sensor-card"
                key={sensor.id}
              >

                <div className="sensor-card-top">

                  <div className="sensor-card-icon">
                    <Icon size={25} />
                  </div>

                  <span className="sensor-offline">
                    <span className="sensor-status-dot"></span>
                    {sensor.status}
                  </span>

                </div>

                <p className="sensor-type">
                  {sensor.type}
                </p>

                <h3>{sensor.name}</h3>

                <div className="sensor-value">
                  {sensor.value}
                  <span>{sensor.unit}</span>
                </div>

                <p className="sensor-description">
                  {sensor.description}
                </p>

                <div className="sensor-card-footer">
                  <WifiOff size={15} />
                  Hardware not connected
                </div>

              </article>
            );
          })}

        </div>
      </section>

      {/* SYSTEM INFORMATION */}
      <section className="sensor-system-panel">

        <div className="sensor-system-heading">
          <Gauge size={23} />

          <div>
            <h2>Sensor System Information</h2>
            <p>Connection and update information</p>
          </div>
        </div>

        <div className="sensor-system-details">

          <div>
            <span>Connection Status</span>
            <strong className="offline-text">
              <WifiOff size={16} />
              No Hardware Connected
            </strong>
          </div>

          <div>
            <span>Data Source</span>
            <strong>Hardware Integration Pending</strong>
          </div>

          <div>
            <span>Last Status Check</span>
            <strong>
              <Clock size={16} />
              {lastUpdated.toLocaleTimeString()}
            </strong>
          </div>

          <div>
            <span>Data Mode</span>
            <strong>Hardware Pending</strong>
          </div>

        </div>
      </section>

      {/* FOOTER NOTICE */}
      <section className="sensor-footer">
        <AlertTriangle size={21} />

        <p>
          Sensor values are unavailable because physical
          IoT hardware is not connected. No simulated values
          are presented as real sensor measurements.
        </p>
      </section>

    </div>
  );
}

export default SensorMonitoring;
