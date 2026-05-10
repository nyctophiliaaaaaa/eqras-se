# E-QRAS — Electronic QR Attendance System

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A [Supabase](https://supabase.com) project with the database set up

---

## Setup

### 1. Clone the repository
```bash
git clone https://github.com/nyctophiliaaaaaa/Software-Engineering-2.git
cd Software-Engineering-2
```

### 2. Set up the database
Run the SQL files in order inside the **Supabase SQL Editor**:
1. `database/01_functions.sql` — creates the RPC functions
2. `database/02_rls_policies.sql` — creates the RLS policies

### 3. Configure environment variables

Create `frontend/.env`:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_BACKEND_URL=http://localhost:3001
```

Create `backend/.env`:
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
PORT=3001
```

---

## How to Run

### 1. Start the Backend
```bash
cd backend
npm install
node server.js
```
Runs on http://localhost:3001

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on http://localhost:5175

> Both must be running at the same time for SF2 report export to work.

---

## Folder Structure

```
Software-Engineering-2/
├── backend/       # Node.js server for SF2 report generation
├── database/      # Supabase SQL functions and RLS policies
└── frontend/      # Vue 3 frontend application
```

---

## Login Credentials

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@eqras.local      | Admin@1234   |
| Teacher | teacher@eqras.local    | Teacher@1234 |

> Login accepts username only (e.g. `admin`) — the system appends `@eqras.local` automatically.

---

## Roles

| Role    | Access |
|---------|--------|
| Admin   | Dashboard, Attendance (all sections), Reports, QR Scanner, Manage Teachers, Settings |
| Teacher | Dashboard, My Section (assigned only), Reports, QR Scanner, Settings |
