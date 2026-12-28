# Multi-stage build for the entire project
# This Dockerfile expects to be run from the root of the repo

# Stage 1: Build Frontend
FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Prepare Backend
FROM node:20-slim AS backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install
COPY backend/ ./
# Expose the port your backend runs on (adjust if needed)
EXPOSE 3000sa

# Stage 3: Python AI Service
FROM python:3.11-slim AS ai-service
WORKDIR /app/AI
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY AI/ ./

# Stage 4: Final Stage (Serving combined apps)
# Depending on your architecture, you might run these as separate services in docker-compose.
# This Dockerfile demonstrates the setup for individual components.
