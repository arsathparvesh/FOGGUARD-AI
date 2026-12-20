
// FOGGUARD-AI - Cedar Authorization Policies

// ADMIN: Full sensor management
permit (
    principal is Fogguard::User,
    action in [
        Fogguard::Action::"createSensor",
        Fogguard::Action::"viewSensors",
        Fogguard::Action::"viewSensor",
        Fogguard::Action::"updateSensor",
        Fogguard::Action::"updateSensorReading",
        Fogguard::Action::"updateSensorStatus",
        Fogguard::Action::"deleteSensor",
        Fogguard::Action::"createAlert"
    ],
    resource
)
when {
    principal.role == "Admin"
};

// SENSOR MANAGER: View sensors and manage readings/status
permit (
    principal is Fogguard::User,
    action in [
        Fogguard::Action::"viewSensors",
        Fogguard::Action::"viewSensor",
        Fogguard::Action::"updateSensorReading",
        Fogguard::Action::"updateSensorStatus"
    ],
    resource
)
when {
    principal.role == "SensorManager"
};

// USER: View sensors, weather, risk, alerts and locations
permit (
    principal is Fogguard::User,
    action in [
        Fogguard::Action::"viewSensors",
        Fogguard::Action::"viewSensor",
        Fogguard::Action::"viewWeather",
        Fogguard::Action::"viewRisk",
        Fogguard::Action::"viewAlerts",
        Fogguard::Action::"checkRouteSafety",
        Fogguard::Action::"viewDistricts",
        Fogguard::Action::"searchLocations"
    ],
    resource
)
when {
    principal.role == "User"
};

// ALL AUTHENTICATED ROLES: Read alert notifications
permit (
    principal is Fogguard::User,
    action in [
        Fogguard::Action::"viewAlerts",
        Fogguard::Action::"markAllAlertsRead",
        Fogguard::Action::"markAlertRead"
    ],
    resource
)
when {
    principal.role == "Admin" ||
    principal.role == "SensorManager" ||
    principal.role == "User"
};

// ALL AUTHENTICATED ROLES: Weather, fog risk, route safety and location lookup
permit (
    principal is Fogguard::User,
    action in [
        Fogguard::Action::"viewWeather",
        Fogguard::Action::"viewRisk",
        Fogguard::Action::"checkRouteSafety",
        Fogguard::Action::"viewDistricts",
        Fogguard::Action::"searchLocations"
    ],
    resource
)
when {
    principal.role == "Admin" ||
    principal.role == "SensorManager" ||
    principal.role == "User"
};
