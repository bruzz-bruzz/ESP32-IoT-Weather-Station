# Backend API

The **Backend API** serves as the central orchestration layer for the IoT Weather Station, connecting the physical hardware sensors to the cloud database and the frontend dashboard.

---

## 🏗️ Architecture

Built on **Node.js and Express**, this API handles data sanitization, authentication, and communication with **Supabase (PostgreSQL)**. It ensures that incoming sensor telemetry is validated and stored securely, while providing historical data endpoints to the frontend and AI engine.

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js, TypeScript
- **Database**: Supabase (PostgreSQL)
- **Security**: Helmet, CORS, Rate Limiting

## 🚀 Setup & Usage

### Installation

Install all required packages:

```bash
npm install
```

### Configuration

Create an `.env` file in this directory based on the template in `../docs/ENVIRONMENT_VARIABLES.md`.

### Execution

- **Run Development**: Start the server in development mode:
  ```bash
  npm run dev
  ```

## ⚙️ Key Components

- **Data Ingestion**: Validates and writes real-time data from ESP32 sensors.
- **Security**: Implements robust headers and rate-limiting to protect the data ecosystem.
- **Database Schema**:
  - `sensor`: Real-time active data.
  - `sensorarchive`: Long-term historical records.

---

## 🔗 Documentation

- **API Reference**: Please refer to `../docs/API.md` for full endpoint specifications, including authentication requirements and expected payloads.
- **Project Overview**: For general project information, see the [root README.md](../README.md).
