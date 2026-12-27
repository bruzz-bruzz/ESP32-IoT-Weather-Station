# Project TODOs

## 🚀 High Priority
- [ ] **Data Management**: Implement a 1,000-row limit on archive selection queries to optimize database performance.
- [ ] **Testing**: Expand test coverage beyond `test_all.py` to include unit tests for `main.py` and modular logic in `/AI`.
- [ ] **Validation**: Integrate Zod validation for incoming data payloads to ensure schema consistency.

## 📊 Models & Data
- [ ] **Model Expansion**: Update time-series models to incorporate multi-variate data (e.g., pressure, humidity, wind speed).
- [ ] **Data Cleanup**: Implement periodic pruning of old sensor data to maintain storage efficiency.
- [ ] **Anomaly Detection**: Add basic filtering to flag or ignore faulty sensor readings (e.g., extreme spikes).

## 📖 Documentation
- [ ] **API Docs**: Implement Swagger/OpenAPI documentation for the backend API to ensure it stays in sync with code updates.
- [ ] **README**: Refactor the main `README.md` to include setup instructions, environment variables, and project structure overview.

## 🛠️ Maintenance & Refactoring
- [ ] **Alerting**: Add configurable severity levels for interval delay alerts.
- [ ] **Error Handling**: Standardize error responses across the application using a central error handler.
- [ ] **Dependency Audit**: Review `node_modules` and Python dependencies for unnecessary packages or outdated versions.
- [ ] **Security**: Implement stricter rate limiting and audit secret usage (ensure no hardcoded tokens).
- [ ] **Health Monitoring**: Create a `/health` endpoint for uptime tracking.

## 🏗️ DevOps & CI/CD
- [ ] **CI/CD Pipeline**: Enhance GitHub Actions to include automated linting (`ruff`/`eslint`) and deployment stages.
- [ ] **Containerization**: Create `Dockerfile` and `docker-compose.yml` for simplified environment management.

---
## ✅ Completed
- *(Move finished tasks here to track your progress)*

