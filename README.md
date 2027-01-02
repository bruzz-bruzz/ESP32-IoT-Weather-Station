# IoT Weather Station

[![Test](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/test.yml/badge.svg)](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/test.yml)
[![Lint and Format](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/lint_and_format.yml/badge.svg)](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/lint_and_format.yml)
[![Heartbeat](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/heartbeat.yml/badge.svg)](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/heartbeat.yml)
[![Retrain](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/retrain.yml/badge.svg)](https://github.com/bruzz-bruzz/esp32-iot-weather-station-/actions/workflows/retrain.yml)
[![Language](https://img.shields.io/badge/language-TypeScript%20%7C%20Python%20%7C%20C%2B%2B-blue)](https://github.com/bruzz-bruzz/esp32-iot-weather-station-)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Docker Ready](https://img.shields.io/badge/docker-supported-blue)](https://docs.docker.com/)

---

## 📸 Overview

The **IoT Weather Station** is an end-to-end environmental monitoring system bridging physical ESP32 hardware with a cloud-based web architecture. It delivers real-time telemetry, historical analysis, and predictive insights via a modern React dashboard.

| Dashboard Preview                           | Architecture Diagram                 |
| :------------------------------------------ | :----------------------------------- |
| ![Dashboard](frontend/src/assets/Demo.jpeg) | ![Architecture](ESP32/flowchart.png) |

---

## 🚀 Features

- **Real-time Telemetry**: Live sensor data acquisition (Temp, Humidity, Pressure, VOC, Light).
- **Predictive AI**: Machine learning engine for weather forecasting.
- **Historical Insights**: Interactive charts for trend analysis.
- **Robust Hardware**: ESP32 integration with power-optimized firmware.
- **Secure Cloud**: Supabase-backed data storage with RLS.

---

## 🛠 Getting Started

### Prerequisites

- [Docker](https://www.docker.com/get-started/) and [Docker Compose](https://docs.docker.com/compose/install/).
- [Arduino IDE](https://www.arduino.cc/en/software) (for flashing ESP32).
- Node.js (v18+) and Python (3.14+).

### Quick Start (Docker)

1. **Clone the repository**:
   ```bash
   git clone https://github.com/bruzz-bruzz/ESP32-IoT-Weather-Station.git
   cd iotWeatherStation
   ```
2. **Configure Environment**:
   Copy `.env.example` to `.env` in the root and required subdirectories (see [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md)).
3. **Launch**:
   ```bash
   docker-compose up --build
   ```
   The dashboard will be available at `http://localhost:5173`.

### ESP32 Firmware

See the [ESP32/README.md](ESP32/README.md) for detailed wiring diagrams, dependency installation, and flashing instructions.

---

## 🧪 Testing

Run the automated test suite to ensure system integrity:

```bash
pytest tests/test_all.py
```

_(Requires `pip install -r requirements.txt` and proper environment variables)_

---

## 📖 Documentation

- [**API Documentation**](docs/API.md): Full REST API specifications.
- [**Environment Variables**](docs/ENVIRONMENT_VARIABLES.md): Required secrets and configuration.
- [**Deployment Guide**](docs/DEPLOYMENT.md): Deployment steps for cloud hosting.

---

## 🛡 Security & Configuration

Data is transmitted securely to the Supabase backend. All device interactions are protected via Supabase **Row Level Security (RLS)** and API authentication keys. Ensure your `.env` secrets are never committed to version control.

---

## 🤝 Contributing

Contributions are welcome! Please see the [Contributing Guidelines](CONTRIBUTING.md) (if applicable) or open an issue for feature requests.

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
