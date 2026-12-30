# Weather Station Dashboard

The **Weather Station Dashboard** is the interactive visual interface for the IoT Weather Station, providing users with real-time environmental telemetry, historical data analysis, and predictive insights.

---


## Architecture

![Architecture](flowchart.png)

```mermaid
graph TD
    subgraph FrontendFlow["Frontend Logic Flow"]
        UI[React Dashboard] --"On Load/Refresh"--> Fetch[GET /getData]
        Fetch --"Success"--> Parse[Process & Construct Data]
        Parse --"Render"--> Chart[Chart.js Visualization]
        UI --"Interaction"--> Predict[Trigger AI Prediction]
    end

    subgraph PredictionFlow["Prediction Service Flow"]
        Predict --"POST /predict"--> API[Backend Proxy]
        API --"Forward to AI"--> AI[FastAPI Service]
        AI --"Inference"--> Result[Return Prediction]
        Result --"Update UI"--> UI
    end
```

## Contents

- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Setup & Usage](#setup--usage)
- [Key Components](#key-components)
- [Documentation](#documentation)

---

##  Architecture

Developed using **React, Vite, and TypeScript**, the dashboard is designed for high performance and responsiveness. It dynamically fetches telemetry from the backend API and visualizes data using interactive charts to help users interpret environmental conditions clearly.

##  Technology Stack

- **Framework**: React, Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Visualization**: Chart.js

##  Setup & Usage

### Installation
Install project dependencies:
\\\ash
npm install
\\\

### Configuration
Create an \.env\ file in this directory based on the requirements outlined in \../docs/ENVIRONMENT_VARIABLES.md\.

### Execution
- **Run Development**: Start the local development server:
  \\\ash
  npm run dev
  \\\

##  Key Components

- App.tsx: Main application entry point and global state manager.
- Chart.tsx: Encapsulated wrapper for Chart.js components, ensuring modular data rendering.
- About.tsx & Github.tsx: Supporting informational views and project metadata.

---

##  Documentation

- **Root Overview**: Refer to the [root README.md](../README.md) for full project context.
- **API integration**: Consult ../docs/API.md to understand how the dashboard consumes data from the backend.

