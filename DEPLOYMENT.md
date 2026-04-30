# Crime Management System Deployment

## Frontend

- Root directory: `crime_management/frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variables:
  - `VITE_API_BASE_URL=https://your-backend-url/api`

You can host the frontend on Render Static Sites or Vercel.

## Backend

- Root directory: `crime_management/backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `PORT=5000`
  - `NODE_ENV=production`
  - `JWT_SECRET=your-strong-secret`
  - `FRONTEND_URL=https://your-frontend-url`

Database configuration:

- Recommended: set `DATABASE_URL` from your managed PostgreSQL provider
- Set `DB_SSL=true` if your provider requires TLS for app connections
- Or use `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`

## Database setup

Run these SQL files in order against the production database:

1. `crime_management/database/schema.sql`
2. `crime_management/database/crud_functions.sql`
3. `crime_management/database/seed.sql`

## Notes

- `FRONTEND_URL` accepts a comma-separated list if you want multiple allowed origins
- Do not commit real `.env` files or production secrets
