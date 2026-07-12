# TransitOps – Smart Transport Operations Platform

## Overview
TransitOps is a full-stack Smart Transport Operations Platform built with React, Node.js/Express, and SQLite. It enables fleet managers, drivers, safety officers, and financial analysts to manage vehicle registries, driver compliance, trip dispatching, maintenance, fuel & expense logging, and operational analytics — all from a clean, professional, dark-mode dashboard.

## Features
- **Authentication & RBAC** — JWT-based login with role-gated routes (Fleet Manager, Driver, Safety Officer, Financial Analyst)
- **Dashboard** — KPI cards (Active Vehicles, Available, In Shop, Active Trips, Fleet Utilization %) with Recharts pie/bar charts
- **Vehicle Registry** — Full CRUD; unique registration numbers, status badges (Available / On Trip / In Shop / Retired)
- **Driver Management** — Full CRUD; license compliance tracking, safety scores, status badges
- **Trip Console** — Full lifecycle: Draft → Dispatched → Completed / Cancelled with auto vehicle/driver status sync
- **Maintenance Logs** — Create/close records; auto-sets vehicle to "In Shop" / "Available"
- **Fuel & Expense Tracking** — Unified ledger for fuel logs and tolls/permits/insurance/other
- **Reports & ROI Analytics** — Fuel efficiency, fleet utilization, operational cost, vehicle ROI (Recharts) + CSV export

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, Recharts, React Router v7 |
| Backend | Node.js, Express 4 |
| Database | SQLite3 (via `sqlite3` npm package) |
| Auth | JWT (`jsonwebtoken`), bcrypt |
| Icons | Lucide React |

## Getting Started

### Prerequisites
- Node.js >= 18
- npm >= 9

### 1. Clone the repository
```bash
git clone https://github.com/ritikraj0803/TransitOps.git
cd TransitOps
```

### 2. Install dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Seed the database
```bash
cd ../backend
npm run seed
```

This creates `backend/src/db/transitops.db` with 5 vehicles, 5 drivers (including one with an expired license and one suspended), and 3 sample trips.

### 4. Run the servers

In one terminal:
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

In another terminal:
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

## Demo Accounts

| Role | Email | Password | Access |
|---|---|---|---|
| Fleet Manager | manager@transitops.com | password123 | Full access to vehicles, maintenance, dashboard |
| Driver | driver@transitops.com | password123 | Create trips, assign vehicle/driver, view deliveries |
| Safety Officer | safety@transitops.com | password123 | View/manage driver compliance, license expiry, safety scores |
| Financial Analyst | analyst@transitops.com | password123 | Read-only access to expenses, fuel, cost & ROI reports |

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Description |
|---|---|---|
| POST | `/login` | Login and receive JWT token |
| POST | `/register` | Register a new user |
| GET | `/me` | Validate session |

### Vehicles (`/api/vehicles`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all vehicles (filter by status, type) |
| POST | `/` | Register a new vehicle |
| PUT | `/:id` | Update vehicle |
| DELETE | `/:id` | Delete vehicle |

### Drivers (`/api/drivers`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all drivers |
| POST | `/` | Register a driver |
| PUT | `/:id` | Update driver |
| DELETE | `/:id` | Delete driver |

### Trips (`/api/trips`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List trips (drivers see own trips only) |
| POST | `/` | Create new trip (Draft) |
| POST | `/:id/dispatch` | Dispatch trip (sets vehicle & driver to "On Trip") |
| POST | `/:id/complete` | Complete trip (reverts vehicle & driver to "Available") |
| POST | `/:id/cancel` | Cancel trip |

### Maintenance (`/api/maintenance`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all maintenance logs |
| POST | `/` | Create active record (sets vehicle to "In Shop") |
| PUT | `/:id/close` | Close record (sets vehicle to "Available") |

### Expenses (`/api/expenses`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | Unified expenses ledger (fuel + general) |
| POST | `/fuel` | Log fuel entry |
| POST | `/other` | Log general expense (tolls, permits, insurance) |

### Reports (`/api/reports`)
| Method | Path | Description |
|---|---|---|
| GET | `/analytics` | Fleet utilization, costs, fuel efficiency, ROI |

## Business Rules Enforced (Backend)
- Registration numbers must be unique
- Retired/In Shop vehicles excluded from dispatch
- Drivers with expired license or Suspended status cannot be assigned
- A vehicle/driver already "On Trip" cannot be assigned again
- Cargo weight cannot exceed vehicle's max load capacity
- Dispatching → vehicle & driver become "On Trip"
- Completing → vehicle & driver revert to "Available"
- Cancelling dispatched trip → vehicle & driver revert to "Available"
- Creating active maintenance → vehicle becomes "In Shop"
- Closing maintenance → vehicle reverts to "Available" (unless Retired)

## Project Structure
```
TransitOps/
├── backend/
│   ├── package.json
│   ├── test_workflow.js          # Integration test suite
│   └── src/
│       ├── index.js              # Server entry point
│       ├── config/db.js          # SQLite3 helpers
│       ├── db/
│       │   ├── schema.sql        # DB schema
│       │   └── seed.js           # Demo data seed
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── rbacMiddleware.js
│       ├── routes/               # Express route definitions
│       └── controllers/          # Business logic
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.jsx               # Router
        ├── context/AuthContext.jsx
        ├── components/           # Layout, ProtectedRoute
        ├── pages/                # All page components
        └── utils/api.js          # Axios helper

```

## Team
- Ritik Raj
- Honey Barnwal
