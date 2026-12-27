# Interval Delay Alert Severity Levels

This document outlines the severity levels for alerts generated when sensor data logging intervals exceed the expected threshold of **30 minutes**.

---

## 🟢 Level 1: Low (Informational)
*   **Condition**: Delay is between 1.5 and 3 minutes (5% - 10%).
*   **Action**: Log the delay in the system logs. No notification sent to the user.
*   **Purpose**: Track minor network jitter or transient system load.

## 🟡 Level 2: Medium (Warning)
*   **Condition**: Delay is between 3 and 7.5 minutes (10% - 25%), or occurs 3+ times consecutively.
*   **Action**: Trigger a silent dashboard notification.
*   **Purpose**: Indicate potential service degradation that does not immediately impact data integrity.

## 🟠 Level 3: High (Critical)
*   **Condition**: Delay exceeds 7.5 minutes (> 25%), or data stream is interrupted for > 30 minutes (one full interval).
*   **Action**: Trigger immediate user notification (e.g., email or push notification).
*   **Purpose**: Alert the user to significant hardware connectivity issues or backend service downtime.

---

## 💡 Implementation Notes
- Thresholds should be configurable via environment variables or a settings JSON file to allow tuning without code changes.
- Ensure that consecutive alerts of the same severity are throttled to prevent notification fatigue.
