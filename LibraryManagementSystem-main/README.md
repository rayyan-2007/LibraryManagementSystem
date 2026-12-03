# PageTurn — Library Management System

A full-stack library management application built with React, Vite, Node.js, Express, and MySQL.

## Project layout

- `frontend/` — React + Vite website
- `backend/` — Express API and MySQL schema

## 1. Run locally on Windows

Requirements: Node.js 20+, npm, and MySQL 8.

### Create the database

Create a MySQL database named `library_management`, then import `backend/schema.sql` using MySQL Workbench.

### Configure and start the backend

Open a terminal in `backend/` and run:

```bash
 copy .env.example .env
 npm install
 npm run seed
 npm run dev
```

Edit `backend/.env` with your local MySQL credentials. Set a unique random `JWT_SECRET` with at least 32 characters and an `ADMIN_PASSWORD` of at least 12 characters. The API health check is `http://localhost:5000/api/health`. It should return `database: connected`.

### Configure and start the frontend

Open a second terminal in `frontend/` and run:

```bash
 copy .env.example .env
 npm install
 npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The frontend `.env` should use `VITE_API_URL=http://localhost:5000/api`.

On PowerShell, `copy` works. On macOS/Linux, use `cp .env.example .env`.

## 2. Deploy both parts on Vercel

The frontend and backend are two separate Vercel projects connected to the same GitHub repository. The backend must use a hosted MySQL database; a Vercel deployment cannot connect to MySQL running on your Windows computer through `localhost`. Keep local MySQL for local development.

### A. Create a hosted MySQL database

Create a managed MySQL database with a provider of your choice. Import `backend/schema.sql` into the target database. Record its host, port, database name, username, password, and whether the provider requires TLS. Do not put credentials in GitHub.

### B. Deploy the backend

1. In Vercel, create a new project and import this repository.
2. Set **Root Directory** to `backend`.
3. Use the Node.js runtime. Vercel detects the Express app from `server.js`; no custom `vercel.json`, API wrapper, or start command is required.
4. Add these environment variables to Production (and Preview if needed):
   - `NODE_ENV` = `production`
   - `DB_HOST` = hosted database hostname
   - `DB_PORT` = hosted database port (usually `3306`)
   - `DB_USER` = hosted database username
   - `DB_PASSWORD` = hosted database password
   - `DB_NAME` = hosted database name
   - `DB_SSL` = `true` only when required by your database provider; configure `DB_SSL_CA` if the provider supplies a CA certificate
   - `DB_CONNECTION_LIMIT` = `5`
   - `JWT_SECRET` = a unique random secret of at least 32 characters
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` = initial admin account details
   - `CORS_ORIGINS` = exact frontend origin(s), comma-separated, e.g. `https://your-frontend.vercel.app`
5. Deploy. Copy the backend deployment domain.
6. Open `https://YOUR-BACKEND-DOMAIN/api/health`. It must return `status: ok` and `database: connected`.
7. Create the initial admin once by running `npm run seed` from the backend folder with the production database environment variables available locally, or use a secure database connection workflow. Do not add the seed command to the server startup.

### C. Deploy the frontend

1. In Vercel, create another project from the same repository.
2. Set **Root Directory** to `frontend`.
3. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variable `VITE_API_URL` = `https://YOUR-BACKEND-DOMAIN/api` (include `/api`).
5. Deploy or redeploy after saving the variable. Vite embeds this value at build time.

If you use Vercel Preview deployments, add their frontend origins to the backend `CORS_ORIGINS` variable too.

## 3. Environment variable safety

- Real `.env` files are intentionally excluded from this repository.
- Commit only `.env.example` files.
- Never commit database passwords, JWT secrets, or administrator passwords.
- If a real credential was ever committed or shared, rotate it; deleting the file in a later commit does not remove it from Git history.

## 4. API routes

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

The demo fine calculation records ₹1 per overdue day. Adjust this policy to your requirements before real-world use.
