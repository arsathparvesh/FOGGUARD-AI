# FOGGUARD-AI

AI-powered fog detection, weather monitoring and road-safety platform for Tamil Nadu.

- **Frontend:** React 18 + Vite, React Router, Leaflet maps, Recharts
- **Backend:** Node.js + Express 5, JWT authentication, Cedar policy-based authorization
- **Data sources:** Open-Meteo (weather + geocoding), OpenStreetMap / OSRM (routing)

## Requirements

- Node.js 20 or newer
- Internet connection (weather, geocoding and route APIs are online services)

## Run locally

Open **two terminals** in the project folder.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env   (then set JWT_SECRET)
npm start                   # http://localhost:5000
```

**2. Frontend**

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Open the URL shown by Vite, click **Create Account** and log in.

## Create an admin account

Public registration always creates a normal `User`. To create an admin:

```bash
cd backend
npm run create-admin -- "Your Name" admin@example.com "StrongPassword"
```

Log in with that account to open the Admin Dashboard.

## Roles

| Role            | Access                                                        |
| --------------- | ------------------------------------------------------------- |
| `User`          | Weather, fog risk, route safety, sensors (view), alerts       |
| `SensorManager` | Same as User + update sensor readings/status                  |
| `Admin`         | Everything above + register/delete sensors, create alerts, admin dashboard |

Authorization rules live in `backend/src/policies/fogguard.cedar`.

## API overview (all except `/api/auth/*` and `/api/health` need `Authorization: Bearer <token>`)

| Method | Endpoint                          | Purpose                          |
| ------ | --------------------------------- | -------------------------------- |
| POST   | `/api/auth/register`              | Create account                   |
| POST   | `/api/auth/login`                 | Log in, returns JWT              |
| GET    | `/api/weather?latitude=&longitude=` or `?city=` | Current weather + hourly |
| GET    | `/api/locations/search?city=`     | Search places in India           |
| GET    | `/api/locations/districts`        | Tamil Nadu districts             |
| POST   | `/api/risk`                       | Fog risk score from weather data |
| POST   | `/api/routes/check`               | Route start/destination risk     |
| GET/POST | `/api/alerts`                   | List / create alerts             |
| PATCH  | `/api/alerts/:id/read`, `/api/alerts/read-all` | Mark alerts read      |
| GET/POST/PATCH/DELETE | `/api/sensors...`  | Sensor management                |

## Configuration

- `backend/.env` – `PORT`, `JWT_SECRET`, `CLIENT_URL` (see `backend/.env.example`). **Never commit this file.**
- `frontend/.env` – optional `VITE_API_URL` (default `http://localhost:5000/api`).
- Any `localhost` / `127.0.0.1` port is allowed by CORS in development. For a deployed frontend, add its URL to `CLIENT_URL` or `ALLOWED_ORIGINS`.

## Project structure

```
backend/    Express API (controllers, services, routes, Cedar policies, JSON data store)
frontend/   React application
ai-ml/ aws/ database/ docs/ iot/ tests/   planned modules (placeholders)
```

> Note: `backend/data/users.json` (user accounts with password hashes) is git-ignored on purpose.
