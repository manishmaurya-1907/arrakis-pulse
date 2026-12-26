# ARRAKIS PULSE – REST API Documentation

Base URL: `http://localhost:5000/api`

All responses are JSON. Protected endpoints accept `Authorization: Bearer <token>` (optional in local demo mode or required in strict mode).

## Health & Auth

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service status, timestamp, and storage mode (`supabase` or `memory`). |
| `POST` | `/auth/login` | Authenticate demo user or Supabase user. Body: `{ email, password }`. |
| `GET` | `/auth/me` | Return current authenticated user profile. |

## State & Dashboard

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard` | Full aggregated telemetry snapshot (inventory, threat, alerts, sites, transactions, charts). |

## Environmental Intelligence

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/environmental` | Current sensor readings, threat prediction, and history series. |
| `POST` | `/environmental/predict` | Compute deterministic threat score from custom sensor inputs without mutating state. |
| `POST` | `/environmental/update` | Update live sensors, persist history entry, recalculate threat, and emit alerts if High/Critical. |

## Resource Optimization

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/resources` | Water inventory, departments, spice stats, and efficiency metrics. |
| `POST` | `/resources/allocate` | Execute greedy water allocation. Body: `{ totalAvailableWater, emergencyReserve, departments }`. |
| `POST` | `/resources/efficiency` | Calculate Spice extraction efficiency for a single operation or site list. |

## Smart Navigation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/navigation/grid` | Return 12x12 grid nodes, sites, and active danger zones. |
| `POST` | `/navigation/route` | Compute optimal safe route. Body: `{ start, end, algorithm: "dijkstra" | "astar", riskWeight }`. |
| `POST` | `/navigation/compare` | Run both Dijkstra and A\* on the current grid and return side-by-side comparison. |
| `POST` | `/navigation/danger-zones` | Add a new dynamic danger zone and update grid node danger scores. |
| `DELETE` | `/navigation/danger-zones/:id` | Remove a danger zone and recalculate node dangers. |

## Security & Fraud Detection

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/security/transactions` | Return transactions ledger and audit logs. |
| `POST` | `/security/transactions` | Submit a transaction; runs 5-rule fraud detection engine and creates alerts if flagged. |
| `POST` | `/security/simulate-suspicious` | Generate a realistic sabotage/fraud test transaction and analyze it immediately. |
| `PATCH` | `/security/transactions/:id/status` | Update transaction review status (`verified`, `under_review`, `blocked`). |

## Interactive Simulation Lab

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/simulation/run` | Apply slider parameters across modules, recalculate threat, resources, routes, and return timeline + final assessment. |
| `POST` | `/simulation/trigger` | Trigger named disaster: `sandworm_attack`, `sandstorm`, `water_crisis`, or `resource_sabotage`. |
| `POST` | `/simulation/reset` | Restore baseline Arrakis operational state. |

## Alerts, Reports & Users

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/alerts` | List operational alerts. |
| `PATCH` | `/alerts/:id/acknowledge` | Acknowledge an alert. |
| `GET` | `/reports/summary` | Generate structured executive survival report. |
| `GET` | `/users` | List personnel roster and clearance roles. |
| `PATCH` | `/users/:id/role` | Update a user's role or active status. |
