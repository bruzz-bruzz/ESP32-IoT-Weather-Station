# API Documentation

This document outlines the API endpoints for the IoT Weather Station, covering both the Node.js Express backend and the FastAPI-based AI service.

---

## 🚀 Backend API (Express.js)

The backend is running on port **3000** and serves as the primary communication hub between the hardware, database, and AI service.

### `GET /getData`

Fetches the latest real-time sensor readings from the `sensor` table.

- **Response**:
  ```json
  {
    "data": [
      {
        "created_at": "ISO-8601 Timestamp",
        "humidity": 45.0,
        "pressure": 1013.2,
        "temperature": 22.5,
        "light_intensity": 500,
        "voc_index": 50
      }
    ],
    "ok": true
  }
  ```

### `GET /archives`

Fetches all historical sensor records from the `sensorarchive` table.

- **Response**: Same structure as `/getData`, containing an array of historical records.

### `GET /getMLDetails`

Fetches metadata and performance metrics of the current AI model from the `plantmodeldata` table.

### `POST /predict`

Proxies a prediction request to the AI service.

- **Payload**:
  ```json
  {
    "type": "temperature",
    "features": [0.0, 0.0, 0.0]
  }
  ```
- **Note**: The `features` array must contain 3 numerical values for the model input.

---

## 🤖 AI Prediction Service (FastAPI)

The AI service provides ML inference and management endpoints.

### `POST /predict`

Performs model inference based on input type and features.

- **Payload**:
  ```json
  {
    "type": "temperature", // Options: "temperature", "humidity", "pressure", "light_intensity"
    "features": [0.0, 0.0, 0.0]
  }
  ```
- **Response**:
  ```json
  { "prediction": 22.5 }
  ```

### `POST /retrain`

Triggers the model training pipeline.

- **Security**: Requires `Authorization: Bearer <API_TOKEN>` header.
- **Action**: Retrains the models, updates versioning, and pushes metrics to the Supabase `plantmodeldata` table.
