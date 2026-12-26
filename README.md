# IoT Weather Station

[Live Demo](https://esp32-iot-weather-station.vercel.app/)

![Build Status](https://img.shields.io/badge/status-active-brightgreen)
![Language](https://img.shields.io/badge/language-TypeScript%20%7C%20Python%20%7C%20C%2B%2B-blue)
![License](https://img.shields.io/badge/license-MIT-green)

The **IoT Weather Station** is an end-to-end environmental monitoring system designed to bridge physical hardware with modern cloud-based data analytics. By integrating low-power ESP32 microcontrollers with a high-performance web architecture, this project delivers real-time telemetry, historical analysis, and predictive insights.

---

## 🏗️ Core Concept

The system follows a modular pipeline:

1. **Data Acquisition**: Custom hardware based on the ESP32 platform samples ambient temperature, humidity, atmospheric pressure, light levels, and volatile organic compounds (VOCs).
2. **Connectivity**: Data is transmitted securely to a cloud-based infrastructure, leveraging optimized protocols to minimize power consumption and maximize data reliability.
3. **Storage**: A scalable PostgreSQL database (via Supabase) acts as the central source of truth for both live sensor streams and long-term historical records.
4. **Processing & Intelligence**: An integrated AI engine processes historical datasets to perform trend analysis and generate weather forecasts, bridging the gap between raw data and actionable intelligence.
5. **Visualization**: A responsive, high-performance web dashboard provides stakeholders with intuitive charts, real-time status updates, and interactive data filtering.

---

## 🧩 System Components

### Hardware Infrastructure

The physical layer utilizes the **ESP32** microcontroller, chosen for its built-in Wi-Fi and Bluetooth capabilities, combined with an array of precise sensors. The firmware is optimized for battery-operated deployments, implementing advanced deep-sleep strategies to extend lifespan without compromising data frequency. Physical enclosure designs are available for 3D printing to ensure robust deployment in various environments.

### API & Data Service Layer

The backend serves as the orchestration layer between the hardware sensors and the user-facing dashboard. Built on Node.js and Express, it provides secure, authenticated endpoints that handle data validation, sanitization, and relay to the database. It enforces strict security standards, including rate limiting and CORS policies, to ensure the integrity of the data ecosystem.

### AI Prediction & Analytics

At the heart of the system's intelligence is a machine learning pipeline. By utilizing Python and robust scientific libraries, the engine transforms historical sensor data into predictive models. These models detect environmental patterns and provide automated forecasts, offering insights that go beyond simple data logging.

### Frontend Dashboard

The user interface is crafted to provide a seamless and engaging experience. Developed using **React, Vite, and TypeScript**, the dashboard utilizes reactive state management to render real-time telemetry updates. The design focuses on performance and accessibility, ensuring complex environmental data is visualized clearly through interactive charting libraries.

---

## 🛠️ Technology Stack

- **Hardware**: ESP32, BMP280 (Pressure/Temp), SGP40 (VOCs), DHT11 (Humidity), HW-486 (Light).
- **Backend**: Node.js, Express, TypeScript, Supabase (PostgreSQL).
- **Frontend**: React, Vite, Tailwind CSS, Chart.js.
- **Machine Learning**: Python, FastAPI, Scikit-learn, Pandas.
- **Operations**: Vercel (Deployment), GitHub Actions (CI/CD).

---

## 📖 Project Resources

For detailed technical guides, setup procedures, and configuration requirements, please consult the resources located in the `docs/` directory:

- **[API Documentation](docs/API.md)**: Detailed endpoint specifications and authentication guides.
- **[Environment Variables](docs/ENVIRONMENT_VARIABLES.md)**: Configuration guide for required secrets and API keys.
- **[Deployment Guide](docs/DEPLOYMENT.md)**: Steps for cloud deployment and CI/CD pipelines.

---

## 🚀 Getting Started

This project is organized into distinct domains to ensure separation of concerns. To begin development, ensure you have the necessary environment variables set (see `docs/ENVIRONMENT_VARIABLES.md`) and install dependencies for the respective components. Each domain contains localized configurations tailored to its specific technology stack, allowing for independent development and deployment cycles.
