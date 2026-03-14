# Fan Session Admin Panel

Separate React application for Fan Session administrators. Uses the same Fan Session backend API and theme (colors, buttons, gradients) as the main app.

## Features

- **Admin login** – Single admin user (or multiple users with role `ADMIN` in the backend).
- **Dashboard stats**
  - Total fans and creators registered
  - Total revenue (from captured payments)
  - Inactive creators count (no login in last 7 days) with list showing “inactive since X days”
  - Bookings count with filter: **Daily**, **Weekly**, **Monthly**
- **Block / Unblock users** – Search and filter fans/creators, block or unblock from the platform (sets `isActive` on the user; blocked users cannot log in).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set the backend URL:
   ```bash
   cp .env.example .env
   ```
   Set `REACT_APP_API_URL` to your Fan Session backend base URL (e.g. `http://localhost:5000`).

3. Start the dev server:
   ```bash
   npm start
   ```
   Opens at [http://localhost:3000](http://localhost:3000). Login redirects to `/dashboard`.

## Creating the first admin user

The backend does not create an admin user by default. Create one in MongoDB (or via a one-off script) with:

- `email`, `password` (bcrypt-hashed), `userName`, `role: "ADMIN"` (or `"admin"`).

Example using MongoDB shell (hash the password with bcrypt first):

```js
// In MongoDB shell or Compass - after hashing password with bcrypt (e.g. "admin123" -> hash)
db.users.insertOne({
  email: "admin@fansession.com",
  password: "<bcrypt hash>",
  userName: "admin",
  role: "ADMIN",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

Or use the backend’s existing auth signup flow if you add a separate admin signup route that sets `role: "ADMIN"`.

## API (backend)

The admin app calls these endpoints (all under the same Fan Session backend):

- `POST /api/admin/login` – body: `{ email, password }`
- `GET /api/admin/stats?period=daily|weekly|monthly` – requires admin token
- `GET /api/admin/users?role=fan|creator&search=&page=1&limit=20` – requires admin token
- `PUT /api/admin/users/:userId/block` – requires admin token
- `PUT /api/admin/users/:userId/unblock` – requires admin token
