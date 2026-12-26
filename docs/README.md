# ARRAKIS PULSE – The Spice & Sand Protocol

A full-stack **Desert Survival & Resource Intelligence System** inspired by Arrakis (Dune). Built as a tactical command-center platform combining environmental threat prediction, greedy resource optimization, safe desert pathfinding, fraud/sabotage detection, and interactive disaster simulations.

> **Simulation Notice**: Environmental sensor telemetry, sandworm sightings, and resource sabotage events are **simulated** for demonstration and hackathon evaluation. Predictions are clearly labeled throughout the interface.

## Core Modules

1. **Command Center Dashboard** – Live KPIs (water reserves, Spice inventory, active mining ops, worm threat level, active alerts, security status), Recharts telemetry timelines, mining overview, recent ledger, alert stream, and operational recommendations.
2. **Environmental Intelligence** – Real-time tunable sensor array (vibration, wind, temperature, pressure, sandstorm intensity, prior worm activity) feeding a deterministic **Rule-Based Threat Prediction Algorithm** (0–100 score, classification, weighted factor breakdown, recommendations).
3. **Resource Optimization** – **Greedy Water Allocation Algorithm** that enforces the emergency reserve, prioritizes essential departments, tracks unmet demand, and renders before/after comparisons. Includes a **Spice Extraction Efficiency** calculator.
4. **Smart Navigation** – Interactive **Leaflet tactical desert grid** (`CRS.Simple`, no paid map tiles) with Settlements, Mining Sites, Water Facilities, Safe Zones, Sandworm zones, and Sandstorms. Implements **Dijkstra's Algorithm** and **A\* Search** in separate reusable modules, supporting side-by-side route comparison and click-to-add dynamic danger zones.
5. **Security & Fraud Detection** – Transaction ledger with search/filters, audit logs, detail drawer, suspicious transaction generator, and a **5-rule Fraud Detection Engine** (unusually large tx, rapid repeated transfers, unknown accounts, unusual reserve withdrawals, exceeding configured limits).
6. **Interactive Simulation Lab** – Full sliders for desert parameters, one-click disaster triggers (*Sandworm Attack*, *Sandstorm*, *Water Crisis*, *Resource Sabotage*), live cross-module state updates, chronological event timeline, and a **Final Mission Survival Assessment Report**.
7. **Additional Operational Pages** – **Alerts Center**, **Intelligence Reports** (JSON/CSV export), **Personnel & Access Control (Users)**, and **Authentication Login** with demo roles.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, Leaflet / React Leaflet
- **Backend**: Node.js, Express.js, TypeScript
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth (with automatic local in-memory fallback when credentials are omitted)
- **Algorithms**: Dijkstra's Algorithm, A\* Search, Greedy Resource Allocation, Rule-based Threat Prediction, Rule-based Fraud Detection

## Quick Start

```bash
# 1. Install dependencies for backend and frontend
npm run install:all

# 2. Run backend (http://localhost:5000)
npm run dev:backend

# 3. In a second terminal, run frontend (http://localhost:5173)
npm run dev:frontend
```

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for Supabase setup and [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for all REST endpoints.

## Demo Login Accounts

When running without Supabase configured, use any of these seeded accounts on the Login screen (one-click fill buttons are provided):

| Role | Email | Password |
|---|---|---|
| Commander | `paul@arrakis.pulse` | `muaddib2026` |
| Security Officer | `gurney@arrakis.pulse` | `caladan2026` |
| Resource Analyst | `chani@arrakis.pulse` | `sietch2026` |
