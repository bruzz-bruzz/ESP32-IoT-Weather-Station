# ESP32 Firmware

This directory contains the firmware and hardware design documentation for the physical **ESP32 Weather Station** unit, capable of monitoring temperature, humidity, atmospheric pressure, light, and VOC index.

---

## Architecture

```mermaid
graph TD
    subgraph Initialization["Startup Phase"]
        B[Wake Up] --> C[Initialize Sensors & WiFi]
    end

    subgraph DataCollection["Data Collection"]
        C --> D[Read Sensors: BMP280, SGP40, DHT11, HW-486]
        D --> E[Package to JSON]
    end

    subgraph Transmission["Cloud Sync"]
        E --> F[HTTP POST to Supabase REST API]
    end

    F --> G[Enter Deep Sleep]
```

## Contents

- [Hardware Architecture](#hardware-architecture)
- [Pin Mapping](#pin-mapping)
- [Deployment & Firmware](#deployment--firmware)
- [Physical Design](#physical-design)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)

---

## Hardware Architecture

The station utilizes an ESP32 microcontroller with optimized firmware for low-power operation.

- **Sensors**: BMP280 (Temp/Pressure), SGP40 (VOC), DHT11 (Temp/Humidity), HW-486 (Light/LDR).
- **Power Management**: Advanced deep-sleep cycles are implemented to drastically extend battery life, waking only to record and transmit data.

## Payload Schema

The ESP32 sends the following JSON payload via HTTP POST to the Supabase REST endpoint (`/rest/v1/readings`):

```json
{
  "humidity": 45.2,
  "temperature": 22.5,
  "pressure": 1013.25,
  "light_intensity": 150.0,
  "voc_index": 100
}
```

_Note: `light_intensity` represents calculated lux from raw ADC, and `voc_index` is an integer index._

## Pin Mapping

| Sensor     | ESP32 Pin | Function | Notes               |
| :--------- | :-------- | :------- | :------------------ |
| **BMP280** | GPIO 21   | SDA      | I2C Addr: 0x76/0x77 |
| **BMP280** | GPIO 22   | SCL      | I2C Addr: 0x76/0x77 |
| **SGP40**  | GPIO 21   | SDA      | I2C Addr: 0x59      |
| **SGP40**  | GPIO 22   | SCL      | I2C Addr: 0x59      |
| **DHT11**  | GPIO 4    | Data     | Needs 10k pull-up   |
| **HW-486** | GPIO 34   | Analog   | ADC1, 12-bit, 11dB  |

_Note: ESP32 pins are 3.3 V-only. Ensure external pull-ups on I2C lines._

## Deployment & Firmware

### Prerequisites

- **Board**: ESP32 Dev Module
- **Core**: ESP32 Arduino Core 2.0.17
- **USB Driver**: CP2102/CH340 (depending on your board)
- **Libraries**: `ArduinoJson 6.x`, `Adafruit BMP280 Library 2.x`, `Adafruit SGP40 Library`, `DHT sensor library`

### Setup

1. **Config**: Rename `config.example.h` to `config.h` and add your `ssid`, `password`, `supabase_url`, and `anon_key`.
   - **IMPORTANT**: Never commit `config.h` to version control.
2. **Firmware**: The main code is located at `esp32/weather_station.ino`.
3. **Sleep**: Adjust `SLEEP_SECONDS` in `config.h` (default 1800s/15m).

### Power Budget

| State            | Current (mA) | Duration |
| :--------------- | :----------- | :------- |
| Active (WiFi TX) | ~150-200     | ~3-5s    |
| Deep Sleep       | ~0.01        | ~15m     |

_Warning: Add 100�470 �F bulk capacitor across 3V3/GND to prevent brownout during WiFi peaks._

## Troubleshooting

| Issue              | Potential Cause                            |
| :----------------- | :----------------------------------------- |
| Board not detected | Driver missing / Bad USB cable             |
| Garbage Serial     | Baud rate mismatch (use 115200)            |
| Reboot on WiFi     | Brownout (Needs bulk capacitor)            |
| HTTP 401           | Invalid `anon_key` or incorrect RLS policy |
| Sensor data null   | Wiring / I2C address mismatch              |

## License\n\nDistributed under the MIT License. See [LICENSE](../LICENSE) for more information.\n\n## Limitations

- No OTA updates.
- No offline buffering.
- No TLS pinning.

## Documentation

- **Root Overview**: Please consult the [root README.md](../README.md) for full project context.
- **Hardware Revision**: v1.2
- **Maintainer**: [Your Contact]
- **Last Tested**: 2026-12-31
