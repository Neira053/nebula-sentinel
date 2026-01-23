# 🌌 Nebula Sentinel: AI-Ready API Gateway
> **Load-Aware Rate Limiting & Real-time 3D Telemetry Visualization**

Nebula Sentinel is a high-performance, distributed API Gateway designed to protect backend infrastructure. It features **Dynamic Throttling**—the system automatically adjusts security constraints based on real-time server resource utilization.

---

## 📖 The "Why" (Project Overview)

Standard rate limiters are static; they treat a server with 90% CPU load the same as a server with 5% load. **Nebula Sentinel** bridges this gap by integrating system health with security logic.

### How it Works:
1. **The Request:** When a user hits the `/api/data` endpoint, their IP is captured.
2. **The Logic (Redis + Lua):** The gateway checks **Upstash Redis** for the user's current request count. Using atomic logic, it increments the count and sets a TTL (Time-to-Live) window of 60 seconds.
3. **The Adaptive Barrier:** If the server detects "Critical Load" (simulated via the UI), it automatically slashes the allowed limit from 10 down to 3 requests per minute.
4. **The 3D Telemetry:** Every event is pushed via **WebSockets (Socket.io)** to a WebGL dashboard. 

---

## 🛠️ Tech Stack & Engineering Decisions

| Technology | Role | Why? |
| :--- | :--- | :--- |
| **Node.js** | Backend Engine | Event-driven architecture for high-concurrency handling. |
| **Upstash Redis** | Atomic Storage | Low-latency (sub-2ms) memory store to prevent "Race Conditions." |
| **Three.js (WebGL)** | 3D Visualization | Provides "Observable Security"—seeing traffic as a living system. |
| **Socket.io** | Real-time Sync | Ensures the dashboard reflects blocked attacks instantly without refreshes. |
| **Render.com** | Cloud Hosting | Managed Web Service deployment for reliable uptime. |

---

## 🚀 Installation & Local Setup

### 1. Prerequisites
* **Node.js** (v18+)
* **Redis** (Local or Upstash Account)

### 2. Clone and Install
```bash
git clone [https://github.com/Neira053/nebula-sentinel.git](https://github.com/Neira053/nebula-sentinel.git)
cd nebula-sentinel
npm install

### 3. Environment Variables
Create a .env file or set these in your cloud provider:

```Bash

REDIS_URL=rediss://default:yourpassword@your-endpoint.upstash.io:6379
PORT=3000
### 4. Run the Project
```bash
node index.js

### 🧪 Testing the Sentinel
Automated Stress Test
Run the attack script to simulate a burst of 15 requests:
```bash
node attack.js

Dynamic Load Simulation
Open the dashboard at http://localhost:3000.

Click "Simulate Resource Load".

Observe the system health bar spike.

Attempt to access the API—you will notice you are now blocked much faster (limit reduced to 3).

### 📂 Project Structure
index.js - The Core: Handles Rate Limiting logic and Redis connectivity.

public/ - The Frontend: Contains the Three.js 3D engine and dashboard.

attack.js - The Auditor: A script to verify the security of the gateway.

### 🛡️ Future Roadmap
[ ] Tiered Access: Higher limits for authorized JWT users.

[ ] IP Geo-fencing: Visualize traffic pulses on a 3D Earth globe.

[ ] Persistence: Long-term attack logging using MongoDB.

### Developed by Neira053 System Design | Distributed Security | WebGL Visualization
---

### How to push this to your Live Site:
1. Save the file in VS Code.
2. Run these commands:
```bash
git add README.md
git commit -m "docs: finalized technical whitepaper readme"
git push origin main --force
