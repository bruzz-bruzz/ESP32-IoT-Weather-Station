# Weather Station Dashboard

The **Weather Station Dashboard** is the interactive visual interface for the IoT Weather Station, providing users with real-time environmental telemetry, historical data analysis, and predictive insights.

---

## 🏗️ Architecture

Developed using **React, Vite, and TypeScript**, the dashboard is designed for high performance and responsiveness. It dynamically fetches telemetry from the backend API and visualizes data using interactive charts to help users interpret environmental conditions clearly.

## 🛠️ Technology Stack

- **Framework**: React, Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Visualization**: Chart.js

## 🚀 Setup & Usage

### Installation

Install project dependencies:

```bash
npm install
```

### Configuration

Create an `.env` file in this directory based on the requirements outlined in `../docs/ENVIRONMENT_VARIABLES.md`.

### Execution

- **Run Development**: Start the local development server:
  ```bash
  npm run dev
  ```

## ⚙️ Key Components

- `App.tsx`: Main application entry point and global state manager.
- `Chart.tsx`: Encapsulated wrapper for `Chart.js` components, ensuring modular data rendering.
- `About.tsx` & `Github.tsx`: Supporting informational views and project metadata.

---

## 🔗 Documentation

- **Root Overview**: Refer to the [root README.md](../README.md) for full project context.
- **API integration**: Consult `../docs/API.md` to understand how the dashboard consumes data from the backend.
