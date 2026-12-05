# IoT Weather Station
![IoT Weather Station](https://esp32-iot-weather-station.vercel.app/favicon.svg)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Tech Stack](https://img.shields.io/badge/Stack-React-blue.svg)](https://reactjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Express.js-green.svg)](https://expressjs.com/)

The IoT Weather Station is a comprehensive project that monitors environmental conditions using an ESP32-based hardware setup. It captures data (temperature, humidity, pressure, light intensity, VOCs), stores it in a Supabase database, and presents real-time analytics through a responsive React dashboard. The system features machine learning capabilities to predict future weather patterns based on historical data.

---

## 🏗️ Project Structure

```text
.
├── AI/                     # Machine Learning training & prediction API
├── backend/                # Express API for data retrieval & storage
├── ESP32/                  # Firmware & hardware design
├── frontend/               # React + Vite dashboard
└── docs/                   # Detailed documentation
```

---

## 📋 Component Details

### 🤖 AI Prediction Engine
Predicts future weather patterns using historical sensor data.
- **Key Features:** Trains `RandomForestRegressor` models on live data.
- **Tech:** FastAPI, Scikit-Learn, Joblib.
- [AI README](AI/README.md)

### 🔌 Backend API
Express.js API serving as the bridge between ESP32 and the dashboard.
- **Key Features:** Data storage in Supabase, security (Helmet/CORS), rate limiting.
- [Backend README](backend/README.md)

### 💻 Frontend Dashboard
A modern, responsive React-based interface.
- **Key Features:** Real-time data visualization via `Chart.js`, sensor data tables, and AI prediction interface.
- **Tech:** React, Vite, TypeScript, Tailwind CSS.
- [Frontend README](frontend/README.md)

### 🛠️ ESP32 Firmware
Embedded firmware for environmental monitoring.
- **Hardware:** ESP32, BMP280, SGP40, DHT11, HW-486.
- **Logic:** Low-power design (deep sleep cycles).
- [ESP32 README](ESP32/README.md)

---

## 📚 Documentation
- [API Documentation](docs/API.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## 🚀 Setup & Running Locally
1. Clone the repository: `git clone <repo-url>`
2. Navigate to each directory (`AI`, `backend`, `frontend`) and run `npm install` (or `pip install -r requirements.txt` for AI).
3. Configure the `.env` files based on `docs/ENVIRONMENT_VARIABLES.md`.
4. Launch components individually:
   - **Frontend/Backend:** `npm run dev`
   - **AI API:** `uvicorn main:app --reload`
