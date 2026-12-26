# ESP32 Firmware

This directory contains the firmware and hardware design documentation for the physical **ESP32 Weather Station** unit, capable of monitoring temperature, humidity, atmospheric pressure, light, and VOCs.

---

## 🏗️ Hardware Architecture

The station utilizes an ESP32 microcontroller with optimized firmware for low-power operation.

- **Sensors**: BMP280, SGP40, DHT11, HW-486.
- **Power Management**: Advanced deep-sleep cycles are implemented to drastically extend battery life, waking only to record and transmit data.

## 🚀 Deployment & Firmware

### Setup

1. Open `weather_station.ino` in the Arduino IDE.
2. Update Wi-Fi credentials (`ssid`, `password`) and Supabase endpoint credentials (`supabase_url`, `anon_key`) in the configuration header.
3. Flash the firmware to your ESP32 hardware unit.

### Libraries

Required Arduino libraries:
`Wire.h`, `WiFi.h`, `HTTPClient.h`, `WiFiClient.h`, `ArduinoJson.h`, `DHT.h`, `Adafruit_BMP280.h`, `Adafruit_SGP40.h`.

## 📐 Physical Design

- **Enclosure**: STL files for 3D printing a custom, robust enclosure (approx. 6–7 hour print time).
- **Schematics**: Refer to `Schematic.png` for complete wiring details.

## ⚙️ Workflow

1. **Wake**: ESP32 wakes from deep sleep.
2. **Measure**: Initializes and polls onboard sensors.
3. **Transmit**: Sends data over HTTP POST to the cloud backend.
4. **Sleep**: Enters low-power deep-sleep mode for the next cycle (default: 15 minutes).

---

## 🔗 Documentation

- **Root Overview**: Please consult the [root README.md](../README.md) for full project context.
- **Setup Requirements**: See `../docs/` for specific environment configuration and deployment steps.
