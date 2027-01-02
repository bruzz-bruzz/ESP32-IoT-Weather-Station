# AI Prediction Engine

The **AI Prediction Engine** is the intelligence layer of the IoT Weather Station. It consumes historical sensor data to train machine learning models and provides predictions of environmental conditions.

---

## Contents

- [File Tree](#file-tree)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Setup & Usage](#setup--usage)
- [Key Components](#key-components)
- [Metrics Collection](#metrics-collection)
- [Routes](#routes)
- [Common Error Codes](#common-error-codes)
- [Example Request and Response](#example-request-and-response)
- [Tests](#tests)
- [Documentation](#documentation)
- [Limitations](#limitations)
- [License](#license)

## File Tree

```text
.
├── models/           # Serialized model artifacts (.pkl)
├── __pycache__/      # Compiled Python files (ignored)
├── .env              # Environment variables (ignored)
├── builder.py        # Training pipeline script
├── data.json         # Cached training data
├── flowchart.mmd     # Architecture diagram (Mermaid)
├── flowchart.png     # Rendered architecture diagram
├── getData.py        # Database ingestion utilities
├── getMetrics.py     # Performance evaluation script (CV mean ± std)
├── getVer.py         # Versioning utility
├── main.py           # FastAPI application
├── README.md         # Documentation
└── requirements.txt  # Project dependencies
```

## Architecture

### System Flowchart

![Flowchart](flowchart.png)

```mermaid
flowchart TD
    subgraph training["Training — builder.py"]
        DB[("Supabase<br/>sensorarchive")] -->|"getData.py → Express /archives"| B["fetch rows, build features"]
        B --> C["train 4 RandomForestRegressors"]
        C --> D["models/*.pkl"]
    end

    subgraph serving["Serving — main.py (FastAPI)"]
        L["load models at startup"] --> M[("in-memory models")]
        Q["POST /predict"] --> P["predict(type, features)"]
        M --> P
        P --> R["{prediction: float}"]
    end

    D -->|"read once at startup"| L

    CI["GitHub Actions<br/>weekly cron"] -->|"POST /retrain · Bearer"| RT["POST /retrain"]
    RT -->|"spawns builder.py"| B
    RT -->|"overwrites current models and uses new models"| D
    RT -->|"returns"| OK["{message: DONE}"]
```

It employs a RandomForestRegressor to predict a specific target (humidity, temperature, pressure, or light intensity) based on the time of day. Predictions are the expected reading for a given time — not a forecast conditioned on current conditions. No lag features, no rolling windows.

### Training Data

Models are trained on the `sensorarchive` table exposed by the Express backend
(`BACKEND` route) — the same table the ESP32 posts readings to.

| Property              | Value                                     |
| --------------------- | ----------------------------------------- |
| Source table          | `sensorarchive`                           |
| Rows per training run | `1446 rows as of  2026-12-29`             |
| Time window           | `All time past data`                      |
| Sampling interval     | `1 reading every 30 minutes`              |
| Timestamp column      | `created_at`                              |
| Timezone              | Local time, UTC+8 (no conversion applied) |

The weekly synchronous `/retrain` run refetches this window from scratch and overwrites
`models/*.pkl`, the FastAPI server updates to use the new models after retraining finishes. There is no incremental training and no dataset versioning.

**Note**: The sensors have been turned on and off intermittently, so the number of rows may appear lower than expected.

### Per-target hyperparameters

Each **RandomForestRegressor**'s hyperparameters were tuned specifically to ensure maximum performance for each of their use cases.

All models share `n_jobs=-1` and `random_state=42`; the rest are tuned per target.

| Target            | Artifact                     | `n_estimators` | `max_depth` | `min_samples_split` | `min_samples_leaf` |
| ----------------- | ---------------------------- | -------------: | ----------: | ------------------: | -----------------: |
| `temperature`     | `models/temperature.pkl`     |           4000 |          12 |                  10 |                 20 |
| `humidity`        | `models/humidity.pkl`        |           2000 |           8 |                  10 |                 25 |
| `pressure`        | `models/pressure.pkl`        |           1500 |          10 |                   5 |                  5 |
| `light_intensity` | `models/light_intensity.pkl` |           5000 |          12 |                  20 |                 40 |

Tuning rationale: temperature needs deeper trees (smoother, higher-variance
signal); light intensity uses heavy leaf regularization (`min_samples_leaf=40`)
because its daily cycle overfits easily; pressure is the easiest target and needs the smallest forest (n_estimators=1500, max_depth=10)

### Input Features and Target

```python
dataframe = {
  'minute':[], # input feature
  'minutes_since_midnight':[], # input feature
  'hour':[], # input feature
  'target':[] # target
}
```

## Technology Stack

- **Language**: Python ≥ 3.11
- **Framework**: FastAPI (for the prediction service), slowapi (for rate limiting, 100 per 15 minutes based on IP), Supabase (for accessing database)
- **ML Library**: Scikit-learn, Pandas, NumPy
- **CI/CD**: GitHub Actions triggers POST /retrain weekly (token-protected); the route runs builder.py and rewrites models/*.pkl.

## Setup & Usage

### Installation

Ensure Python is installed, then install dependencies:

```bash
git clone https://github.com/bruzz-bruzz/ESP32-IoT-Weather-Station.git
cd AI
python -m venv .venv
# Linux/ macOS
source .venv/bin/activate
# Windows
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Configuration

Create an `.env` file in this directory based on the configuration defined below:

```bash
BACKEND=http://localhost:3000/archives        # archives route of the Express API in /backend
TOKEN=<jwt>                      # bearer token for protected routes
supabaseURL=https://xxx.Supabase.co     # Postgres project URL
supabaseKey=<service_role_key>          # service-role key (not anon)
ORIGIN=http://localhost:3000       # allowed Express API URL in /backend for CORS
```

### Execution

- **Train Models**: Run the training pipeline to process the latest historical dataset:
  ```bash
  python builder.py
  ```
- **Start Prediction API**: Launch the service to enable real-time prediction requests:
  ```bash
  #run builder.py first to ensure models are available
  uvicorn main:app --reload
  # omit --reload in production
  ```

## Key Components

- `main.py`: FastAPI application hosting the model inference endpoint.
- `builder.py`: Pipeline script for data fetching, model training, and artifact persistence.
- `getData.py`: Data ingestion utilities for communicating with the primary backend.
- `models/`: Storage directory for serialized model files (`.pkl`).
- `getMetrics.py`: Script for obtaining performance of the models. (CV mean ± std)

---

## Model Comparing

Different regression models are compared to each other to determine the best one to use for each use case. Informative charts are produced from the script and stored in the `/charts` folder. Data is split 80/20 into train/test. 5-fold CV is run on the training set; reported scores are CV mean ± std on train folds. The 20% test set is held out for final evaluation. The metrics include Root Mean Squared Error (RMSE), R-squared (R2), Mean Absolute Error (MAE), and Mean Absolute Percentage Error (MAPE).

### Metric Mapping

| CV Score Name                      | Actual Name |
| ---------------------------------- | ----------- |
| neg_root_mean_squared_error        | RMSE        |
| r2                                 | R2          |
| neg_mean_absolute_error            | MAE         |
| neg_mean_absolute_percentage_error | MAPE        |

### Run:

```bash
python compare.py
```

### Example Output

```bash
humidity/RF neg_root_mean_squared_error: -2.86 (+/- 0.67)
humidity/RF r2: 0.94 (+/- 0.01)
humidity/RF neg_mean_absolute_error: -1.96 (+/- 0.36)
humidity/RF neg_mean_absolute_percentage_error: -0.03 (+/- 0.01)
humidity/DUM neg_root_mean_squared_error: -12.31 (+/- 1.56)
humidity/DUM r2: -0.03 (+/- 0.03)
humidity/DUM neg_mean_absolute_error: -9.83 (+/- 1.15)
humidity/DUM neg_mean_absolute_percentage_error: -0.13 (+/- 0.02)
humidity/CAT neg_root_mean_squared_error: -2.82 (+/- 0.75)
humidity/CAT r2: 0.94 (+/- 0.02)
humidity/CAT neg_mean_absolute_error: -1.93 (+/- 0.35)
humidity/CAT neg_mean_absolute_percentage_error: -0.03 (+/- 0.01)
humidity/XGB neg_root_mean_squared_error: -2.87 (+/- 0.73)
humidity/XGB r2: 0.94 (+/- 0.02)
humidity/XGB neg_mean_absolute_error: -1.93 (+/- 0.35)
humidity/XGB neg_mean_absolute_percentage_error: -0.02 (+/- 0.01)
temperature/RF neg_root_mean_squared_error: -0.89 (+/- 0.12)
temperature/RF r2: 0.91 (+/- 0.03)
temperature/RF neg_mean_absolute_error: -0.69 (+/- 0.08)
temperature/RF neg_mean_absolute_percentage_error: -0.02 (+/- 0.00)
temperature/DUM neg_root_mean_squared_error: -3.21 (+/- 0.40)
temperature/DUM r2: -0.06 (+/- 0.07)
temperature/DUM neg_mean_absolute_error: -2.49 (+/- 0.23)
temperature/DUM neg_mean_absolute_percentage_error: -0.08 (+/- 0.01)
temperature/CAT neg_root_mean_squared_error: -0.93 (+/- 0.14)
temperature/CAT r2: 0.91 (+/- 0.02)
temperature/CAT neg_mean_absolute_error: -0.67 (+/- 0.10)
temperature/CAT neg_mean_absolute_percentage_error: -0.02 (+/- 0.00)
temperature/XGB neg_root_mean_squared_error: -1.02 (+/- 0.09)
temperature/XGB r2: 0.89 (+/- 0.03)
temperature/XGB neg_mean_absolute_error: -0.74 (+/- 0.08)
temperature/XGB neg_mean_absolute_percentage_error: -0.03 (+/- 0.00)
pressure/RF neg_root_mean_squared_error: -0.80 (+/- 0.05)
pressure/RF r2: 0.71 (+/- 0.08)
pressure/RF neg_mean_absolute_error: -0.60 (+/- 0.05)
pressure/RF neg_mean_absolute_percentage_error: -0.00 (+/- 0.00)
pressure/DUM neg_root_mean_squared_error: -1.55 (+/- 0.17)
pressure/DUM r2: -0.04 (+/- 0.04)
pressure/DUM neg_mean_absolute_error: -1.25 (+/- 0.12)
pressure/DUM neg_mean_absolute_percentage_error: -0.00 (+/- 0.00)
pressure/CAT neg_root_mean_squared_error: -0.75 (+/- 0.04)
pressure/CAT r2: 0.75 (+/- 0.04)
pressure/CAT neg_mean_absolute_error: -0.54 (+/- 0.03)
pressure/CAT neg_mean_absolute_percentage_error: -0.00 (+/- 0.00)
pressure/XGB neg_root_mean_squared_error: -0.88 (+/- 0.11)
pressure/XGB r2: 0.64 (+/- 0.15)
pressure/XGB neg_mean_absolute_error: -0.64 (+/- 0.08)
pressure/XGB neg_mean_absolute_percentage_error: -0.00 (+/- 0.00)
light_intensity/RF neg_root_mean_squared_error: -3454.95 (+/- 1620.67)
light_intensity/RF r2: 0.76 (+/- 0.11)
light_intensity/RF neg_mean_absolute_error: -1478.00 (+/- 804.50)
light_intensity/RF neg_mean_absolute_percentage_error: -2226.57 (+/- 2055.41)
light_intensity/DUM neg_root_mean_squared_error: -7153.76 (+/- 1929.95)
light_intensity/DUM r2: -0.08 (+/- 0.11)
light_intensity/DUM neg_mean_absolute_error: -4702.08 (+/- 681.94)
light_intensity/DUM neg_mean_absolute_percentage_error: -1039456.27 (+/- 214853.73)
light_intensity/CAT neg_root_mean_squared_error: -3694.60 (+/- 1569.00)
light_intensity/CAT r2: 0.70 (+/- 0.14)
light_intensity/CAT neg_mean_absolute_error: -1596.51 (+/- 798.01)
light_intensity/CAT neg_mean_absolute_percentage_error: -23623.92 (+/- 7061.65)
light_intensity/XGB neg_root_mean_squared_error: -3672.64 (+/- 1760.46)
light_intensity/XGB r2: 0.74 (+/- 0.12)
light_intensity/XGB neg_mean_absolute_error: -1513.21 (+/- 791.03)
light_intensity/XGB neg_mean_absolute_percentage_error: -3142.52 (+/- 1505.89)
DATA SAVED TO compareResults.json
```

## Metrics Collection

Data is split 80/20 into train/test. 5-fold CV is run on the training set; reported scores are CV mean ± std on train folds. The 20% test set is held out for final evaluation. The metrics include Root Mean Squared Error (RMSE), R-squared (R2), Mean Absolute Error (MAE), and Mean Absolute Percentage Error (MAPE).

### Metric Mapping

| CV Score Name                      | Actual Name |
| ---------------------------------- | ----------- |
| neg_root_mean_squared_error        | RMSE        |
| r2                                 | R2          |
| neg_mean_absolute_error            | MAE         |
| neg_mean_absolute_percentage_error | MAPE        |

### Run:

```bash
python getMetrics.py
```

### Example output

```bash
humidity MODEL neg_root_mean_squared_error: -6.31 (+/- 1.90)
humidity MODEL r2: 0.73 (+/- 0.10)
humidity MODEL neg_mean_absolute_error: -4.28 (+/- 1.22)
humidity MODEL neg_mean_absolute_percentage_error: -0.06 (+/- 0.02)
temperature MODEL neg_root_mean_squared_error: -1.87 (+/- 0.34)
temperature MODEL r2: 0.63 (+/- 0.11)
temperature MODEL neg_mean_absolute_error: -1.31 (+/- 0.17)
temperature MODEL neg_mean_absolute_percentage_error: -0.04 (+/- 0.00)
pressure MODEL neg_root_mean_squared_error: -0.93 (+/- 0.03)
pressure MODEL r2: 0.62 (+/- 0.08)
pressure MODEL neg_mean_absolute_error: -0.72 (+/- 0.04)
pressure MODEL neg_mean_absolute_percentage_error: -0.00 (+/- 0.00)
light_intensity MODEL neg_root_mean_squared_error: -1.15 (+/- 0.18)
light_intensity MODEL r2: 0.92 (+/- 0.02)
light_intensity MODEL neg_mean_absolute_error: -0.59 (+/- 0.14)
```

> **`light_intensity` MAPE is not meaningful** — the target is `0` at night, so it is omitted
> **`light_intensity`** also does not use `np.log1p` or `np.expm1`

## Routes

| `route`    | Method | Function                                                        | Token          | Body                                      | Response               |
| ---------- | ------ | --------------------------------------------------------------- | -------------- | ----------------------------------------- | ---------------------- |
| `/retrain` | POST   | Prompt the server to retrain models                             | Yes (`Bearer`) | None                                      | `{"message":"DONE"}`   |
| `/predict` | POST   | Return a prediction on the given target based on given features | No             | `{features:[float,float,float],type:str}` | `{"prediction": 36.5}` |

## Common Error Codes

| Code | Explanation                                                                |
| ---- | -------------------------------------------------------------------------- |
| 400  | Invalid Prediction Type sent to `/predict`                                 |
| 401  | Unauthorized request to `/retrain` as a result of a wrong or missing token |
| 422  | Malformed inputs                                                           |
| 429  | Rate limited                                                               |
| 500  | Internal server error                                                      |

## Example Request and Response

Each `type` returns a float in that target's native unit:

| `type`            | Unit |
| ----------------- | ---- |
| `temperature`     | °C   |
| `humidity`        | %RH  |
| `pressure`        | hPa  |
| `light_intensity` | lux  |

`features` is `[minute, minutes_since_midnight, hour]` in that order and in local time.

### Retrain POST

```bash
curl -X POST http://localhost:8000/retrain \
-H "Authorization: Bearer $TOKEN"
```

**Response**

```json
{ "message": "DONE" }
```

### Predict POST

```bash
curl -X POST http://localhost:8000/predict \
-H "Accept: application/json" \
-H "Content-Type: application/json" \
-d '{"type":"temperature","features":[30,750,12]}'
```

**Request**

```json
{ "type": "temperature", "features": [30, 750, 12] }
```

**Response**

```json
{
  "prediction": 34.4
}
```

## Tests

**Note:** ensure that the FastAPI app is running

Tests for this are in the ../tests folder in test_all.py.

| Test Name           | Description                                                            |
| ------------------- | ---------------------------------------------------------------------- |
| test_get_data       | Tests that the `getData` function returns the correct data             |
| test_valid_ver      | Tests that the `getVer` function returns a valid version from Supabase |
| test_models_exist   | Tests that the models exist                                            |
| test_models_load    | Test if `joblib` loads models correctly                                |
| test_models_predict | Tests that the `predict` function returns the correct prediction       |
| test_ai_endpoints   | Tests that each endpoint works                                         |
| test_compile        | Tests if each .py file compiles with no errors                         |

### Run:

```bash
python -m pytest -v
```

## Documentation

See the [API reference](https://bruzz-bruzz.github.io/ESP32-IoT-Weather-Station/#/) for request/response schemas and auth.

## Limitations

These models only use three temporal features. This reduces the robustness of them as `RandomForestRegressors` benefit from more features. The data used also does not have lag features or rolling windows. Collected data is also in local time (UTC+8). Moreover, the training set is quite small (1446 rows as of 2026-12-29).

## License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.
