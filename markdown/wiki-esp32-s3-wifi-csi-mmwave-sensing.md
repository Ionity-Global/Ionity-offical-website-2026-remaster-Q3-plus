# ESP32-S3 Wi-Fi CSI & 24 GHz mmWave Presence Sensing

> **Source:** https://ionity.co.za/wiki/esp32-s3-wifi-csi-mmwave-sensing/  
> **Summary:** Camera-free presence sensing combines ESP32-S3 Wi-Fi Channel State Information (CSI) multipath analysis with 24 GHz mmWave radar to detect occupancy,…  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

Camera-free presence sensing combines ESP32-S3 Wi-Fi Channel State Information (CSI) multipath analysis with 24 GHz mmWave radar to detect occupancy, motion and falls without capturing images. Because no faces or video are recorded, it simplifies POPIA and GDPR privacy compliance in workplaces and homes.

## How it works

- **Wi-Fi CSI:** the ESP32-S3 measures how Wi-Fi signals change across subcarriers; a moving or breathing body alters the multipath pattern.
- **24 GHz mmWave radar:** detects micro-motion and presence even through light obstructions and can measure distance and motion speed.
- **Sensor fusion:** combining both signals reduces false positives from fans, curtains or nearby corridors.

## What you can build

Occupancy-driven HVAC and lighting, room-utilisation analytics, bed-exit or fall alerts for care facilities, and safety-zone detection in industrial sites — all without a camera stream. See the [Edge AIoT service](https://ionity.co.za/services/aiot-edge-hardware-firmware/) and the [deployment brief](https://ionity.co.za/insights/camera-free-presence-sensing-esp32-mmwave/).

## Limits to plan for

RF sensing does not identify individuals, needs site calibration, and can be attenuated by dense metal walls. Results should always be validated on site before relying on them for safety-critical actions.

## Frequently Asked Buyer Questions

### Does Wi-Fi CSI or mmWave sensing capture personal information?

It captures occupancy and motion patterns, not images or voices, which is far less intrusive than cameras. A POPIA assessment should still cover purpose limitation, retention and transparency.

### Can it detect presence through walls?

mmWave can sense through some non-metallic materials at short range, while Wi-Fi CSI covers the surrounding radio field. Thick or metal walls attenuate both, so sensor placement is part of the design.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[AIoT Hardware & Edge AI ↗](https://ionity.co.za/services/aiot-edge-hardware-firmware/)[Edge AIoT ↗](https://ionity.co.za/wiki/edge-aiot/)[Camera-Free Presence Sensing Brief ↗](https://ionity.co.za/insights/camera-free-presence-sensing-esp32-mmwave/)

---

_Canonical HTML page: https://ionity.co.za/wiki/esp32-s3-wifi-csi-mmwave-sensing/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
