# Pastebox

A small paste sharing app with a React frontend and an Express API backed by PostgreSQL and Prisma.

## Local development

1. Install dependencies in both `frontend` and `backend`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. In `backend/.env`, keep `FRONTEND_ORIGIN=http://localhost:5173`, `PUBLIC_FRONTEND_ORIGIN=http://localhost:5173`, and `BACKEND_PUBLIC_ORIGIN=http://localhost:3000`.
4. Run Prisma migrations from `backend` with `npx prisma migrate dev`.
5. Start the API from `backend` with `npm run dev`, and the frontend from `frontend` with `npm run dev`.

## Render deployment

Deploy the folders as separate services: `frontend` as a Render Static Site and `backend` as a Render Web Service. The backend serves only API routes and short-link redirects; it does not read or serve the frontend build directory. Set the backend Pre-Deploy Command to `npx prisma migrate deploy` so schema changes are applied before startup.

Set these values in the backend service:

- `DATABASE_URL`: your PostgreSQL connection string.
- `JWT_SECRET`: a long random secret.
- `FRONTEND_ORIGIN`: the exact deployed frontend origin, such as `https://your-frontend.onrender.com`.
- `PUBLIC_FRONTEND_ORIGIN`: that same frontend origin. Shared paste pages are built under this origin.
- `BACKEND_PUBLIC_ORIGIN`: the deployed backend origin, such as `https://your-backend.onrender.com`. Generated short links use this origin.

Set `VITE_API_URL` in the frontend service to the deployed backend origin. Vite embeds this value at build time, so redeploy the static site after changing it.

In the Render Static Site's **Redirects/Rewrites** settings, add a rewrite rule from `/*` to `/index.html`. This lets React load direct visits and refreshes on `/files/:code`.

A shared link flows like this: the browser opens `https://your-backend.onrender.com/s/:code`; Express looks up the code and redirects to `https://your-frontend.onrender.com/files/:code`; React loads the paste page and requests `/api/public/:code` from the backend.