# Blog Website with Authentication

A complete, functional, and visually striking hacker-themed blog website built using HTML, CSS, and vanilla JavaScript for the frontend, and Node.js, Express, MongoDB, and JWT for the backend.

## Project Structure

- `backend/` - Node.js Express API. Uses MongoDB/Mongoose for data storage and JWT for authentication.
- `frontend/` - Single-Page Application (SPA) utilizing vanilla JavaScript and Three.js for 3D scroll-based canvas background animations.

## Key Features

1. **User Authentication System:** Registration and login endpoints using password hashing (`bcryptjs`) and secure JWT validation.
2. **Blog CRUD Operations:** Full create, read, update, and delete access.
3. **Protected Routes:** Authorization middleware ensures only logged-in users can write posts, and users can only update or delete their own posts.
4. **Hacker Theme Design:** Terminal style fonts, glowing accents, and parallax animated wireframe shapes.

---

## Local Development Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org) (v18+)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (or a local MongoDB instance running)

### 2. Backend Installation & Start
Navigate to the `backend/` directory:
```bash
cd backend
npm install
```

Configure your environment variables. Create a `.env` file in the `backend/` folder based on `.env.example`:
```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/blog?retryWrites=true&w=majority
JWT_SECRET=choose_your_own_secure_key
PORT=5000
```

Start the backend server in development mode (requires `nodemon` which is included as a devDependency):
```bash
npm run dev
```
The server will start on `http://localhost:5000`.

### 3. Frontend Start
You can run the frontend by serving the `frontend/` directory with any static local web server (e.g. VS Code Live Server extension, `npx serve`, or `python -m http.server`).

The frontend is pre-configured to target `http://localhost:5000/api` for API requests when accessed via `localhost` or `127.0.0.1`.

---

## Deployment Guide

### Deploying the Backend (e.g., Render or Railway)

1. Push the project repository to GitHub.
2. Log in to [Render](https://render.com) or [Railway](https://railway.app).
3. **Create a Web Service:**
   - Select your repository.
   - Set the Root Directory to `backend`.
   - Set the Build Command to `npm install`.
   - Set the Start Command to `node server.js` (or `npm start`).
4. **Environment Variables:**
   - Add `MONGO_URI` (your MongoDB Atlas connection string).
   - Add `JWT_SECRET` (a strong random string).
   - Set `PORT` (e.g., `5000` or leave blank for default environment port).
5. Deploy. You will receive a public API URL (e.g., `https://blog-backend-xyz.onrender.com`).

### Deploying the Frontend (e.g., Netlify or Vercel)

#### Option 1: Netlify
1. Log in to [Netlify](https://netlify.com).
2. Go to **Add new site** > **Import an existing project**.
3. Select your GitHub repository.
4. **Build settings:**
   - Set the Base Directory to `frontend`.
   - Leave Build Command empty (as the frontend is static HTML/CSS/JS).
   - Set the Publish Directory to `.` (relative to the base directory, meaning `frontend/`).
5. In **Redirects / Rewrites** (Optional):
   - If using Render for the backend, you can set up a rewrite rule in a `_redirects` file inside the `frontend/` directory so the API points directly to your backend domain:
     ```text
     /api/*  https://blog-backend-xyz.onrender.com/api/:splat  200
     ```
     This prevents CORS issues and lets the frontend make relative `/api/*` calls.

#### Option 2: Vercel
1. Log in to [Vercel](https://vercel.com).
2. Create a **New Project** and import your GitHub repository.
3. In the configuration:
   - Set the Root Directory to `frontend`.
   - Framework preset: Other / None.
   - Build Command: None.
   - Output Directory: `.` (meaning the current folder `frontend/`).
4. If you want to handle API proxying to avoid CORS issues, you can create a `vercel.json` file in the `frontend/` directory:
   ```json
   {
     "rewrites": [
       { "source": "/api/:path*", "destination": "https://blog-backend-xyz.onrender.com/api/:path*" }
     ]
   }
   ```
5. Deploy.
