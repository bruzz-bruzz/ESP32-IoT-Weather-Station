# AI Prediction Engine

The **AI Prediction Engine** is the intelligence layer of the IoT Weather Station. It consumes historical sensor data to train machine learning models and provides automated weather forecasting services.

---

## 🏗️ Architecture

The engine uses Python to process telemetry data stored in the database. It employs a **RandomForestRegressor** to identify environmental trends and predict future readings based on historical patterns.

## 🛠️ Technology Stack

- **Language**: Python 3.x
- **Framework**: FastAPI (for the prediction service)
- **ML Library**: Scikit-learn, Pandas, NumPy
- **Data Handling**: Utility scripts for database interaction via the Backend API.

## 🚀 Setup & Usage

### Installation

Ensure Python is installed, then install dependencies:

```bash
pip install -r requirements.txt
```

### Configuration

Create an `.env` file in this directory based on the configuration defined in `../docs/ENVIRONMENT_VARIABLES.md`.

### Execution

- **Train Models**: Run the training pipeline to process the latest historical dataset:
  ```bash
  python builder.py
  ```
- **Start Prediction API**: Launch the service to enable real-time prediction requests:
  ```bash
  uvicorn main:app --reload
  ```

## ⚙️ Key Components

- `main.py`: FastAPI application hosting the model inference endpoint.
- `builder.py`: Pipeline script for data fetching, model training, and artifact persistence.
- `getData.py`: Data ingestion utilities for communicating with the primary backend.
- `models/`: Storage directory for serialized model files (`.pkl`).
- `test.py`: Verification scripts for unit testing model predictions.

---

## 🔗 Documentation

For details on authentication, endpoint payloads, and deployment, please refer to the project-wide documentation in `../docs/`.
