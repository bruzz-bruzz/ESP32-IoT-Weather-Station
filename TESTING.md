# IoT Weather Station Testing Strategy

This document outlines the testing strategy for the IoT Weather Station, covering backend API validation, component reliability, and end-to-end user flows.

## 1. Backend & AI Service (pytest)

Our backend tests ensure data integrity and model stability.

### Current Implementation (`tests/test_all.py`)

- **Model Checks:** Validates existence and loadability of `.pkl` files.
- **Inference:** Verifies the AI models accept input and return a prediction.
- **Endpoint Health:** Checks that `/getMLDetails`, `/getData`, `/archives`, and `/predict` respond with a success status.

### Recommended Additions

- **Schema Validation:** Use `pydantic` or `jsonschema` to ensure API responses contain expected fields (`humidity`, `temperature`, etc.) and data types.
- **Stale Data Alert:** Add a test that compares the `created_at` timestamp of the latest record in `/getData` to the current time. Warn if the sensor hasn't reported in > 24 hours.
- **Boundary Testing:** Send extreme/out-of-bounds input to the `/predict` endpoint to verify error handling rather than just a 200 OK.

---

## 2. Frontend Component Testing (Vitest)

Tests ensure the UI handles data states (loading, empty, error) gracefully.

### Key Targets

- **Data Processing:** Unit test `constructGraphData` and `getAverageForChart` in `App.tsx` with mocked `logData`.
- **Loading States:** Verify that "Loading..." appears when `loading` state is `true`.
- **Pagination:** Validate boundary conditions for `currPage` (e.g., cannot go below 0 or beyond `pages`).

---

## 3. End-to-End (E2E) Testing (Playwright)

We will use Playwright to simulate real user behavior.

### Key Scenarios

1. **Dashboard Load:** Verify initial data load and disappearance of the "Loading..." spinner.
2. **Tab Navigation:** Ensure the UI switches correctly between Table, Graph, and Prediction views.
3. **Prediction Workflow:**
   - Enter data in the Date/Time picker.
   - Select prediction type.
   - Click "Run Prediction".
   - Assert the "Predicting..." status appears and then displays a numerical result.

---

## 4. Resilience & Chaos Testing

IoT systems are prone to intermittent failures.

- **Network Throttling:** Simulate slow/offline conditions via Playwright to ensure the UI shows friendly error messages.
- **API Failure:** Simulate a 500 server error to ensure the app doesn't crash.
- **Stress Testing:** Test the rendering of 100+ data rows to ensure the table and graph components remain performant.

---

## Next Steps for Implementation

1. **Schema Validation:** Update `tests/test_all.py` to inspect the structure of API responses.
2. **Frontend Test Suite:** Initialize `Vitest` in the `frontend/` directory to unit test data-processing functions.
3. **E2E Integration:** Add `Playwright` to automate the prediction workflow from start to finish.
