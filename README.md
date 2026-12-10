# Ink & Insight

Ink & Insight is a full-stack blogging app for publishing stories, discovering writers, and building a writing community. The frontend is React with Vite; the API is Express and Sequelize, backed by MySQL or a MySQL-compatible service such as TiDB Cloud.

> Despite the repository name, this project uses MySQL/TiDB rather than MongoDB.

## Features

- Register and sign in with password hashing and JWT authentication
- Create, edit, and delete stories
- Like stories and add, edit, or delete comments
- Follow and unfollow writers
- Receive notifications for likes, comments, follows, and stories published by followed writers
- Search story titles and content, and search writer usernames
- Visit writer profiles and follow them
- Get AI-generated story ideas, title options, outlines, draft feedback, and summaries
- Get toast feedback for account activity
- Use the interface on mobile and desktop

## Tech stack

- **Frontend:** React, Vite, React Router, Axios, Formik, Yup, React Toastify
- **Backend:** Node.js, Express
- **Database:** MySQL/TiDB Cloud with Sequelize and `mysql2`
- **Authentication:** JSON Web Tokens and bcrypt
- **Writing assistant:** OpenRouter (free Gemma model by default; configurable model)

## Project layout

```text
client/       React application
server/       Express API and Sequelize models
screenshots/  Application screenshots
README.md
```

## Requirements

- Node.js 18 or later and npm
- A MySQL database, or a MySQL-compatible database such as TiDB Cloud

## Run locally

### 1. Configure the API

Create `server/.env`:

```env
PORT=3001
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
DATABASE_URL=mysql://<db-user>:<url-encoded-password>@<db-host>:4000/blog_app?ssl={"rejectUnauthorized":true}
OPENROUTER_API_KEY=replace-with-your-openrouter-api-key
OPENROUTER_MODEL=google/gemma-4-26b-a4b-it:free
```

Replace the database placeholders with the connection details from your database provider. Create a database/schema named `blog_app` first. URL-encode special characters in the database username or password.

The server reads `DATABASE_URL`, `JWT_SECRET`, and `OPENROUTER_API_KEY` from its environment. `OPENROUTER_MODEL` is optional and defaults to the free `google/gemma-4-26b-a4b-it:free` model; it may be set to another free model whose ID ends in `:free`. The server rejects paid model IDs. Free model endpoints may be rate-limited or temporarily unavailable, so a 429 response requires waiting for the provider's cooldown. `PORT` is optional; the server defaults to `3001` locally and uses the port supplied by its hosting provider in production. `CLIENT_URL` is the allowed frontend origin; multiple origins can be comma-separated.

The writing assistant sends the topic, title, and current draft to OpenRouter. Avoid including private information in text submitted for AI suggestions.

Install dependencies and start the API:

```powershell
cd server
npm install
npm run dev
```

The API is available at `http://localhost:3001`.

### 2. Configure and run the frontend

Create `client/.env.local`:

```env
VITE_API_URL=http://localhost:3001
```

Then, in another terminal:

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Restart the Vite server after changing frontend environment variables.

## Deployment

This repository is configured for a Vercel frontend and a Render API. A different static host can be used if it supports SPA route fallbacks.

### Backend on Render

Create a Render **Web Service** connected to this repository:

- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

Add these environment variables in Render:

- `DATABASE_URL` — the complete MySQL/TiDB connection URL, including its SSL option
- `JWT_SECRET` — a long, random secret
- `CLIENT_URL` — the exact deployed frontend origin, such as `https://your-site.vercel.app`
- `OPENROUTER_API_KEY` — your OpenRouter API key (keep it on the server)
- `OPENROUTER_MODEL` — optional; defaults to `google/gemma-4-26b-a4b-it:free`; only free model IDs ending in `:free` are accepted

Make sure your database's network access settings allow connections from the Render service. Never commit database credentials or JWT secrets.

### Frontend on Vercel

Import the same repository into Vercel and configure the project:

- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com`

After deploying the frontend, set `CLIENT_URL` on Render to its exact origin (without a path or trailing slash), then redeploy the API. The Vercel rewrite in `client/vercel.json` supports client-side routes.

## API overview

Protected endpoints expect the JWT in the `accessToken` request header.

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth` (register), `POST /auth/login`, `GET /auth/auth` (current user), `GET /auth/:id` (public profile), `GET /auth/search?q=...` |
| Stories | `GET /posts`, `GET /posts/:id`, `GET /posts/search?q=...`, `POST /posts`, `PUT /posts/title`, `PUT /posts/postText`, `DELETE /posts/:postId` |
| Comments | `GET /comments/:postId`, `POST /comments`, `PUT /comments/:commentId`, `DELETE /comments/:commentId` |
| Likes | `POST /likes` (toggle a like) |
| Follows | `GET /follows/:userId/stats`, `GET /follows/:userId/status`, `POST /follows/:userId`, `DELETE /follows/:userId` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:notificationId/read`, `PATCH /notifications/read-all` |
| AI writing assistant | `POST /ai/suggestions` |

Search queries must contain between 2 and 100 characters. Story and writer search results are limited to 20 results each.

## Database notes

On startup, the API calls Sequelize `sync()` to create missing tables and ensures the comment-author column exists, backfilling existing comments by username where possible. If an older database has the previous posts text column type, run this once from the `server` directory:

```powershell
npm run db:migrate-post-text
```

## Scripts

### Client (`client/`)

- `npm run dev` — start Vite in development mode
- `npm run build` — create the production build in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint

### Server (`server/`)

- `npm run dev` — start the API with Nodemon
- `npm start` — start the API
- `npm run db:migrate-post-text` — update the existing posts text column

## Screenshots

![Home](./screenshots/home.png)

![Stories](./screenshots/sotry.png)

![Profile](./screenshots/profile.png)

![Sign in](./screenshots/login.png)

![Registration](./screenshots/register.png)

![Create story](./screenshots/create-post.png)

## Architecture

![Application architecture](./ink-insight-diagram.png)
