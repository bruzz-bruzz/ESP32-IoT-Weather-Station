# IoT Weather Station

[Live Demo](https://esp32-iot-weather-station.vercel.app/)

![Build Status](https://img.shields.io/badge/status-active-brightgreen)
![Language](https://img.shields.io/badge/language-TypeScript%20%7C%20Python%20%7C%20C%2B%2B-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Docker Ready](https://img.shields.io/badge/docker-supported-blue)

The **IoT Weather Station** is an end-to-end environmental monitoring system bridging physical ESP32 hardware with a cloud-based web architecture. It delivers real-time telemetry, historical analysis, and predictive insights via a modern React dashboard.

---

## Contents

- [Core Concept](#core-concept)
- [System Components](#system-components)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Project Resources](#project-resources)
- [License](#license)

---

## Core Concept

The system follows a modular pipeline:

1. **Data Acquisition**: Custom ESP32 hardware monitors ambient temperature, humidity, pressure, light, and VOCs.
2. **Connectivity**: Data is transmitted securely to a cloud-based infrastructure.
3. **Storage**: Supabase (PostgreSQL) acts as the central source of truth for all telemetry.
4. **Processing & Intelligence**: An integrated AI engine generates weather forecasts from historical data.
5. **Visualization**: A responsive React/Vite dashboard provides actionable insights.

---

## System Components

| Component     | Description                                                       |
| :------------ | :---------------------------------------------------------------- |
| **Hardware**  | ESP32-based sensor node optimized for low-power operation.        |
| **Backend**   | Node.js + Express API handling data ingestion and authentication. |
| **AI Engine** | Python/Scikit-learn service for predictive weather modeling.      |
| **Frontend**  | React + Vite dashboard.                                           |

---

## Technology Stack

- **Hardware**: ESP32, BMP280, SGP40, DHT11, HW-486.
- **Backend**: Node.js, Express, TypeScript, Supabase (PostgreSQL).
- **Frontend**: React, Vite, Tailwind CSS, Chart.js, React-cookie.
- **Machine Learning**: Python, FastAPI, Scikit-learn, Pandas.
- **Infrastructure**: Docker, Vercel, GitHub Actions.

---

## Project Structure

\\\ ext
.
+-- .github/ # GitHub Actions workflows
+-- AI/ # AI Engine (Python FastAPI/scikit-learn)
+-- archiver/ # Archival scripts/data
+-- backend/ # Backend (Node.js/Express/TypeScript)
+-- docs/ # Documentation
+-- ESP32/ # Firmware & 3D Prints
+-- frontend/ # Frontend (React/Vite/Tailwind)
+-- tests/ # Automated test suite
+-- docker-compose.yml
+-- Dockerfile
+-- README.md
\\\

## Getting Started

You can spin up the entire environment (Frontend, Backend, and AI Service) using Docker Compose:

\\\ash
docker-compose up --build
\\\

## Project Resources

Please consult the docs/ directory for detailed setup:

- **[API Documentation](docs/API.md)**: Endpoint specifications.
- **[Environment Variables](docs/ENVIRONMENT_VARIABLES.md)**: Configuration secrets.
- **[Deployment Guide](docs/DEPLOYMENT.md)**: Cloud deployment steps.

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
