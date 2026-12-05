# IoT Weather Station
[Link](https://esp32-iot-weather-station.vercel.app/)

![Build Status](https://img.shields.io/badge/status-active-brightgreen)
![Language](https://img.shields.io/badge/language-TypeScript%20%7C%20Python%20%7C%20C%2B%2B-blue)
![License](https://img.shields.io/badge/license-MIT-green)

The IoT Weather Station is a comprehensive project that monitors environmental conditions using an ESP32-based hardware setup. It captures data (temperature, humidity, pressure, light, VOCs), stores it in a Supabase database, and presents real-time analytics through a responsive React dashboard. The system also features machine learning capabilities to predict future weather patterns based on historical data.

---

## 🏗️ Project Architecture
```text
.
├── AI/                     # Machine Learning model training and inference
├── backend/                # Express API for data retrieval and AI prediction
├── ESP32/                  # Hardware design and firmware
├── frontend/               # React + Vite dashboard for data visualization
└── docs/                   # Detailed project documentation
```

---

## 🔍 Component Details

### 🤖 AI Prediction Engine (`AI/`)
This component uses historical sensor data to train machine learning models (`RandomForestRegressor`) and provides a FastAPI endpoint for predictions.
- **Key Files**: `main.py` (FastAPI app), `builder.py` (Training script), `getData.py` (Data utility).
- **Endpoint**: **POST** `/predict` (Requires API Token via Bearer auth for `/retrain`).

### ⚙️ Backend API (`backend/`)
An Express.js API that bridges the ESP32 sensors and the frontend dashboard using Supabase as the data store.
- **Security**: Implements `helmet`, `CORS`, and rate limiting.
- **Schema**: Expects `sensor` (real-time) and `sensorarchive` (historical) tables.

### ⚛️ Frontend Dashboard (`frontend/`)
A responsive React-based dashboard built with `Vite`, `TypeScript`, and `Tailwind CSS`.
- **Visuals**: Uses `Chart.js` for interactive line graphs.
- **Tech Stack**: React, Vite, Tailwind, Chart.js.

### 🔌 ESP32 Firmware (`ESP32/`)
Hardware firmware designed for low-power IoT monitoring.
- **Sensors**: BMP280, SGP40, DHT11, HW-486.
- **Power Management**: Uses deep sleep cycles (configurable to 15 min intervals).
- **Physical**: Enclosure designs (STL) included for 3D printing.

---

## 📖 Documentation
- [API Documentation](docs/API.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 🚀 Setup & Local Running
Please refer to the `README.md` in each component directory (`AI/`, `backend/`, `frontend/`, `ESP32/`) for specific setup instructions. Ensure all required environment variables are configured as per `docs/ENVIRONMENT_VARIABLES.md`.
