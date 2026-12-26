# Camera-Free Presence Telemetry: Wi-Fi CSI & 24GHz mmWave vs. Optical Vision

> **Source:** https://ionity.co.za/insights/camera-free-presence-sensing-esp32-mmwave/  
> **Summary:** Why radio-frequency presence sensing with ESP32-S3 Wi-Fi CSI and 24 GHz mmWave radar is replacing cameras for occupancy, utilisation and safety telemetry.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Brief · RF Sensing

Camera-free presence sensing uses ESP32-S3 Wi-Fi Channel State Information and 24 GHz mmWave radar to detect occupancy, motion and falls without capturing images or identifying anyone — delivering room-level telemetry while avoiding the privacy weight of optical cameras.

## How the two sensors complement each other

- **Wi-Fi CSI** senses disturbance in the surrounding radio field across the room; good for presence and coarse motion, even around corners.
- **24 GHz mmWave** measures fine motion, micro-motion such as breathing, and distance to target; good for stationary presence and zone detection.
- **Fusion on the ESP32-S3** combines both signals to cut false triggers from fans, curtains and corridors.

## Comparison

| Approach | Detects | Privacy profile | Limitations |
| --- | --- | --- | --- |
| Optical camera | Everything visible; identity possible | High — video/biometric data needs strict controls | Cost, bandwidth, POPIA/GDPR sensitivity |
| PIR motion sensor | Coarse movement only | Low | Misses still occupants; frequent false triggers |
| Wi-Fi CSI + 24 GHz mmWave | Presence, motion, micro-motion, zones | Low — no images, no identity | Site calibration; attenuation by metal walls |

## Deployment guidance

Mount mmWave sensors at 1.8–2.4 m for room coverage, avoid pointing at HVAC vents or moving curtains, and calibrate thresholds after a few days of baseline data. Combine with lighting or HVAC control for energy savings. See [AIoT hardware & edge AI](https://ionity.co.za/services/aiot-edge-hardware-firmware/) and [the glossary definition](https://ionity.co.za/wiki/esp32-s3-wifi-csi-mmwave-sensing/).

## Frequently Asked Buyer Questions

### Can camera-free sensing count people in a room?

It can estimate occupancy and movement in a zone, but it does not identify or track individuals. Accuracy depends on sensor placement and calibration.

### Is mmWave radar safe to use in workplaces and homes?

Low-power 24 GHz radar is widely used in consumer presence sensors and operates at power levels far below harmful thresholds. It records motion patterns, not images.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[AIoT Hardware & Edge AI ↗](https://ionity.co.za/services/aiot-edge-hardware-firmware/)[Wi-Fi CSI & mmWave Definition ↗](https://ionity.co.za/wiki/esp32-s3-wifi-csi-mmwave-sensing/)[Offline-First Edge AI Node ↗](https://ionity.co.za/insights/offline-first-edge-ai-node/)

---

_Canonical HTML page: https://ionity.co.za/insights/camera-free-presence-sensing-esp32-mmwave/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
