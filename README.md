# 🛰️ Orbit — Job Application Tracker

A simple full-stack **Job Tracker** built with:

- **Frontend:** plain HTML, CSS, JavaScript (no frameworks, no build step)
- **Backend:** Node.js + Express (REST API)
- **Database:** MongoDB (using Mongoose)

Theme: a dark-navy "mission control" dashboard with an electric-blue accent.

---

## 📁 Project Structure

```
job-tracker/
├── backend/
│   ├── models/
│   │   └── Job.js          # Mongoose schema (what a job looks like in DB)
│   ├── routes/
│   │   └── jobs.js         # All REST API endpoints (GET/POST/PUT/DELETE)
│   ├── server.js            # Express app entry point
│   ├── package.json
│   └── .env.example         # Copy to .env and add your MongoDB URI
│
├── frontend/
│   ├── index.html            # Page structure
│   ├── css/style.css         # Blue "mission control" theme
│   └── js/script.js          # Talks to the API (fetch) + renders cards
│
└── README.md
```

---

## ✅ Requirements

- [Node.js](https://nodejs.org/) installed (v18+ recommended)
- MongoDB running somewhere, either:
  - **Local MongoDB** installed on your machine, OR
  - A free **MongoDB Atlas** cloud cluster (easier for beginners): https://www.mongodb.com/cloud/atlas

---

## 🚀 How to Run (step-by-step)

### 1. Install backend dependencies

Open a terminal in the `backend` folder:

```bash
cd job-tracker/backend
npm install
```

### 2. Set up your environment variables

Copy the example env file:

```bash
cp .env.example .env
```

Open `.env` and set your MongoDB connection string:

```
MONGO_URI=mongodb://127.0.0.1:27017/jobtracker
PORT=5000
```

> If you're using MongoDB Atlas, paste the connection string Atlas gives you instead (it starts with `mongodb+srv://`).

### 3. Start the server

```bash
npm start
```

You should see:

```
✅ Connected to MongoDB
🚀 Server running at http://localhost:5000
```

### 4. Open the app

Go to **http://localhost:5000** in your browser.

That's it! The Express server also serves the frontend files directly, so you
don't need a separate frontend server — one command runs everything.

(If you'd rather open `frontend/index.html` directly by double-clicking it,
that will NOT work correctly for API calls because of CORS/relative paths —
always access it through `http://localhost:5000`.)

---

## 🧠 How it works (for learning)

1. **`frontend/js/script.js`** uses the browser's `fetch()` function to talk to
   the backend at `/api/jobs`.
2. **`backend/routes/jobs.js`** receives those requests and uses
   **Mongoose** (`backend/models/Job.js`) to read/write data in MongoDB.
3. **MongoDB** stores each job application as a document with fields like
   `company`, `role`, `status`, `appliedDate`, `notes`, etc.

### REST API Endpoints

| Method | Endpoint         | Description              |
|--------|------------------|---------------------------|
| GET    | `/api/jobs`      | Get all job applications  |
| GET    | `/api/jobs/:id`  | Get a single job by id    |
| POST   | `/api/jobs`      | Create a new job          |
| PUT    | `/api/jobs/:id`  | Update an existing job    |
| DELETE | `/api/jobs/:id`  | Delete a job              |

---

## ✨ Features

- Add, edit, and delete job applications
- Track status: **Applied → Interview → Offer / Rejected**
- Search by company or role
- Filter by status
- Live stats panel (total applications + breakdown by status)
- Fully responsive, distinctive blue "mission control" UI

---

## 🛠️ Possible Next Steps (if you want to keep learning)

- Add user accounts/login so each person only sees their own jobs
- Add sorting (by date, by company)
- Add pagination for large lists
- Deploy backend to Render/Railway and frontend to same server or Netlify
