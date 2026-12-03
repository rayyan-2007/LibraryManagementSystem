# PageTurn — Library Management System

A full-stack library mini-project built with React, Node.js, Express and MySQL.

## Included features
- JWT login; admin and member roles
- Admin dashboard and lending statistics
- Book create, read, update and delete
- Member creation and member listing
- Issue books, return books, due-date and overdue tracking
- MySQL schema with foreign keys and indexes
- Responsive React interface

## 1. Requirements for local development
Install Node.js 20+ and create a MySQL 8 database. You do not need to install MySQL locally if you use a managed cloud MySQL provider.

## 2. Database
Create a database named `library_management`, then import `backend/schema.sql` using your MySQL provider's SQL console or a MySQL client.

## 3. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your database connection details and a long random `JWT_SECRET`. Set `ADMIN_PASSWORD` to a strong password of at least 12 characters.

Create the initial administrator:
```bash
npm run seed
```
Start the API:
```bash
npm run dev
```
Health check: `http://localhost:5000/api/health`

## 4. Frontend
In a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`. Set `VITE_API_URL=http://localhost:5000/api`.
Start:
```bash
npm run dev
```
Open the Vite URL printed in the terminal (normally http://localhost:5173).

## 5. Deploy (no local installs required if using cloud dashboards)
### Database — managed MySQL
Create a MySQL database with a provider such as Railway or Aiven. Run the contents of `backend/schema.sql` in its SQL console. Copy the host, port, database name, username and password.

### Backend — Render
Create a new Web Service from this Git repository. Set its root directory to `backend`, build command `npm install`, and start command `npm start`. Add environment variables:
- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` from the MySQL provider
- `DB_SSL=true` only if your database provider requires TLS (and supports standard certificate validation)
- `JWT_SECRET` (a long random secret)
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- `CLIENT_URL` = your deployed frontend origin (for example `https://your-app.vercel.app`)

After the service is deployed, open its Render Shell and run `npm run seed` from the service root (`backend`) to create the admin account. If shell access is unavailable, run the seed script locally using the production database environment variables.

### Frontend — Vercel
Import the same repository into Vercel and set the project root to `frontend`. Add environment variable `VITE_API_URL` with your backend URL plus `/api`, e.g. `https://your-api.onrender.com/api`. Deploy. Add the exact Vercel site origin to backend `CLIENT_URL`, then redeploy/restart the backend.

## API summary
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/members` (admin)
- `POST /api/auth/members` (admin)
- `GET /api/books`
- `POST /api/books` (admin)
- `PUT /api/books/:id` (admin)
- `DELETE /api/books/:id` (admin)
- `GET /api/books/categories`
- `GET /api/borrows`
- `POST /api/borrows` (admin)
- `PATCH /api/borrows/:id/return` (admin)
- `GET /api/health`

## Important production notes
- Never commit `.env` files or real passwords to Git.
- Set a unique strong `JWT_SECRET` and strong admin password.
- Use HTTPS and a managed MySQL provider with backups.
- The demo fine calculation records ₹1 per overdue day. Adjust this policy to match your project requirements.
- This is a mini-project starter, not a compliance-audited production lending platform. Add account recovery, audit logs, pagination and stronger operational monitoring before real institutional use.
