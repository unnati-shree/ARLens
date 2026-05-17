# ARLens — Inspect. Measure. Export.

Gyroscope 3DoF and WebXR 6DoF augmented reality, measured and compared in the browser — no app install required.

ARLens is a dual-mode AR benchmarking tool. Run **3DoF mode** on any smartphone with a gyroscope and camera. Run **6DoF mode** on ARCore or ARKit devices for full positional tracking. Both modes instrument frame time, jitter, dropped frames, thermal throttling, and system metrics in real time, and export a full CSV + JSON dataset at the end of your session.

---

## Table of Contents

- [ARLens — Inspect. Measure. Export.](#arlens--inspect-measure-export)
  - [Table of Contents](#table-of-contents)
  - [Live Demo](#live-demo)
  - [Local Development](#local-development)
    - [Step 1 — Install dependencies](#step-1--install-dependencies)
    - [Step 2 — Serve the project locally](#step-2--serve-the-project-locally)
    - [Step 3 — Open an ngrok tunnel](#step-3--open-an-ngrok-tunnel)
    - [Step 4 — Open on your phone](#step-4--open-on-your-phone)
  - [What It Measures](#what-it-measures)
    - [Performance Metrics (both modes)](#performance-metrics-both-modes)
    - [3DoF-specific](#3dof-specific)
    - [6DoF-specific](#6dof-specific)
  - [Project Structure](#project-structure)
  - [Export Format](#export-format)
    - [Frame CSV (`3dof_frames_<session_id>.csv` / `6dof_frames_<session_id>.csv`)](#frame-csv-3dof_frames_session_idcsv--6dof_frames_session_idcsv)
    - [Summary JSON (`*_summary_<session_id>.json`)](#summary-json-_summary_session_idjson)


---

## Live Demo

**[→ Launch](https://your-username.github.io/ar-benchmark/)**

| Mode | Works On |
|------|----------|
| 3DoF (Camera + Gyroscope) | Any smartphone with a gyroscope + camera |
| 6DoF (WebXR) | Android Chrome 90+ with ARCore · Safari 16+ with ARKit |

---

## Local Development

Camera access and gyroscope permissions require **HTTPS** — `localhost` is the one exception browsers allow over plain HTTP. For testing on a real phone (which you need for gyro and WebXR), you must expose your local server over HTTPS using ngrok.

### Step 1 — Install dependencies

You need to install the two tools:

```bash
npm install -g serve    # static file server
npm install -g ngrok    # HTTPS tunnel to your local machine
```

### Step 2 — Serve the project locally

From the project root:

```bash
npx serve . -p 3000
```

Leave this terminal running.

### Step 3 — Open an ngrok tunnel

In a **second terminal**, run:

```bash
ngrok http 3000
```

ngrok will print something like:

```
Forwarding   https://a1b2-103-21-244-0.ngrok-free.app -> http://localhost:3000
```

Copy the `https://` URL. That is your live, HTTPS-secured address.

### Step 4 — Open on your phone

Open the ngrok `https://` URL in your phone's browser. Camera, gyroscope, and WebXR will all work because the connection is HTTPS.

---

## What It Measures

### Performance Metrics (both modes)
| Metric | Description |
|--------|-------------|
| FPS | Mean, min, and max frames per second |
| Frame time | Mean, p50, p95, p99 in milliseconds |
| Jitter σ | Standard deviation of frame time (smoothness indicator) |
| Dropped frames | Frames exceeding 33 ms threshold + drop rate % |
| Thermal throttling | Heuristic: frames where FPS drops >18% below rolling baseline |
| JS heap | Memory usage in MB (where `performance.memory` is available) |
| Battery drain | Level delta from session start (where Battery Status API is available) |

### 3DoF-specific
| Metric | Description |
|--------|-------------|
| Gyro noise floor | Rolling mean of angular velocity at rest (°/s) |
| Gyro event latency | Inter-event delta of `deviceorientation` events (ms) |
| Gyro event count | Total sensor events received in session |
| DoF type | `3DoF_orientation` or `0DoF_drag` (fallback) |

### 6DoF-specific
| Metric | Description |
|--------|-------------|
| XR init time | Time from session request to first rendered frame (ms) |
| Pose confidence | % of frames with a valid `XRViewerPose` |
| Track loss events | Count of frames where pose is lost |
| Track loss recovery | Mean time (ms) to re-acquire pose after loss |
| XR features granted | `local-floor`, `hit-test`, `plane-detection`, etc. |

---

## Project Structure

```
ar-benchmark/
├── index.html      — Landing page and mode selector
├── 3dof.html       — 3DoF gyroscope + camera AR benchmark
├── 6dof.html       — WebXR 6DoF AR benchmark
├── ar-export.js    — Shared export utility (iOS/Android/desktop detection)
└── README.md
```

---

## Export Format

Tap **Export CSV + JSON** during or after a session. The tool auto-detects your platform:

- **iOS (Safari + Chrome):** Uses the Web Share API to share files to Files app, Notes, email, etc. It is the only reliable method on iOS.
- **Android + Desktop:** Direct Blob download via `<a download>`.

### Frame CSV (`3dof_frames_<session_id>.csv` / `6dof_frames_<session_id>.csv`)

One row per ~700 ms measurement window. Key columns:

```
session_id, trial_id, device, browser, os, screen, dpr, ts_unix_ms, session_sec,
fps, frame_time_ms, jitter_sigma_ms, p95_frame_time_ms, dropped_frames_total,
dropped_rate_pct, thermal_events, tracking_dof, gyro_active, gyro_noise_floor_deg_s,
gyro_event_latency_ms, battery_pct, battery_drain_pct, js_heap_mb, pixel_ratio
```

### Summary JSON (`*_summary_<session_id>.json`)

Aggregated statistics for the full session: mean/std FPS, p50/p95/p99 frame time, tracking quality, system metrics, and anchor log.






