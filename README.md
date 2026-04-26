# Inventory Management System (Full-Stack)

Full-stack Inventory Management System built with:

- Backend: Node.js, Express, MongoDB (Mongoose)
- Frontend: React (Vite) + Material UI dashboard + charts

## Features

- JWT authentication with token expiration
- Role-based access control (admin/staff)
- Products & services management
- Sales & purchases with automatic stock updates
- Reports: sales, purchases, profit summary
- Admin dashboard KPIs and chart-ready analytics endpoints
- Production-minded API security (helmet, rate limiting, sanitization)
- Validation (Joi)
- Central error handling middleware

## Project structure

```text
invotory-management/
  backend/
  frontend/
```

## Quick start (dev)

### Backend

1. Copy environment file:
   - `backend/.env.example` → `backend/.env`
2. Install & run:
   - `cd backend`
   - `npm install`
   - `npm run dev`

### Frontend

1. Copy environment file:
   - `frontend/.env.example` → `frontend/.env`
2. Install & run:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Seed admin user

Backend includes a seed script that can create an initial admin user.
See `backend/.env.example` and the scripts in `backend/package.json`.

