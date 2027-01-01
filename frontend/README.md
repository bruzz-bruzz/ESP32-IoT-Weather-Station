# Weather Station Dashboard

The **Weather Station Dashboard** is the interactive visual interface for the IoT Weather Station, providing users with real-time environmental telemetry, historical data analysis, and predictive insights.

![Dashboard Preview](dashboard-preview.png)

## Features

- **Real-time Telemetry**: Live updates from environmental sensors.
- **Historical Data Analysis**: Interactive charts showing trends over time.
- **AI Prediction**: Advanced weather forecasting using integrated backend models.

## Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Setup & Usage](#setup--usage)
- [Key Components](#key-components)
- [Scripts](#scripts)
- [Environment Variables](#environment-variables)
- [API Integration](#api-integration)
- [Testing & Deployment](#testing--deployment)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)
- [Contributing & License](#contributing--license)

## Technology Stack

- **Framework**: React 19, Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Visualization**: Chart.js, react-chartjs-2
- **Backend Communication**: Axios (communicates with the backend proxy, which forwards to FastAPI)

## Architecture

The following diagram illustrates the data flow. The Mermaid diagram below is the source of truth for the system architecture.

`mermaid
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

`

**Data Flow Summary**: The React frontend requests telemetry from the backend proxy via GET /getData. For AI predictions, the UI sends a request to the proxy via POST /predict, which the proxy forwards to the FastAPI service for inference before returning the result to the dashboard.

## Prerequisites

- Node.js: >= 20.x
- npm: >= 10.x
- Package Manager: npm (recommended)

## Project Structure

`	ext
frontend/
├── src/                # Source code
├── public/             # Static assets
├── .env.example        # Environment configuration template
├── package.json        # Dependencies and scripts
└── vercel.json         # Vercel deployment configuration
`
_(Note: Create a local .env file based on .env.example. Do not commit .env to version control.)_

## Quick Start

From the project root:

1. cd frontend
2.

pm install 3. cp .env.example .env 4. Update VITE_API_URL in .env (e.g., http://localhost:8000) 5.
pm run dev

## Setup & Usage

### Configuration

- Ensure VITE_API_URL does not include a trailing slash.
- The dashboard calls VITE_API_URL + /getData or /predict.
- Restart
  pm run dev if you modify .env.

## Key Components

| Component                                           | Responsibility                                                      |
| :-------------------------------------------------- | :------------------------------------------------------------------ |
| App.tsx                                             | Main application entry point, routing, and global state management. |
| Chart.tsx                                           | Wrapper for                                                         |
| eact-chartjs-2, handles data mapping and rendering. |
| About.tsx                                           | Informational page about the project.                               |
| Github.tsx                                          | Link to project source code.                                        |

## Scripts

| Script         | Command                            | Description |
| :------------- | :--------------------------------- | :---------- |
| Dev            |
| pm run dev     | Starts Vite development server.    |
| Build          |
| pm run build   | Builds the project for production. |
| Preview        |
| pm run preview | Previews the production build.     |
| Lint           |
| pm run lint    | Runs oxlint to check code quality. |

## Environment Variables

| Variable     | Required | Default | Example               |
| :----------- | :------- | :------ | :-------------------- |
| VITE_API_URL | Yes      | N/A     | http://localhost:8000 |

## API Integration

### GET /getData

Fetches current sensor readings.

- **Request**: GET /getData
- **Response**:
  `json
{
"temperature": 22.5,
"humidity": 45,
"timestamp": "2026-12-31T15:00:00Z"
}
`
- **Error**: 404 Not Found (sensor unavailable), 500 Server Error.

### POST /predict

Requests AI weather prediction.

- **Payload**:
  `json
{
"history": [21.5, 22.0, 22.5]
}
`
  _(history: array of floats, chronological)_
- **Response**:
  `json
{
"prediction": "Clear",
"confidence": 0.95
}
`
- **Error**: 408 Request Timeout, 500 Internal Error.

## Testing & Deployment

- **Testing**: No automated tests currently implemented. (Plan: Add unit tests for Chart.tsx logic via Vitest).
- **Deployment**: Configured for Vercel.
  - Build Command:
    pm run build
  - Output: dist
  - Env Variables: Set VITE_API_URL in Vercel project dashboard.
  - Note: Ensure SPA rewrites are enabled in ercel.json and the FastAPI service is deployed/reachable separately.

## Troubleshooting

- **CORS**: Ensure backend allows requests from your frontend origin.
- **Backend Unavailable**: Ensure API is running at VITE_API_URL.
- **Empty Charts**: Check browser console; data may be missing/malformed.
- **Changes not applying**: Restart
  pm run dev process.
- **Timeout/500s**: Prediction service may be down or overloaded.

## Documentation

- [Root README.md](../README.md)
- [API Documentation](../docs/API.md)

## Contributing & License

- **Contributing**: Follow the standard pull request workflow.
- **License**: [MIT](../LICENSE)
