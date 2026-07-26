// server.js
// This is the entry point of our backend.
// It sets up Express, connects to MongoDB, and starts the server.

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const jobRoutes = require("./routes/jobs");

const app = express();

// ----- Middleware -----
app.use(cors()); // allows our frontend (different origin/port) to call this API
app.use(express.json()); // lets us read JSON sent in request bodies

// ----- Serve the frontend (plain HTML/CSS/JS) -----
// This means you can open http://localhost:5000 directly
// and it will load the frontend files, with the API also
// running on the same server. No separate frontend server needed.
app.use(express.static(path.join(__dirname, "../frontend")));

// ----- API routes -----
app.use("/api/jobs", jobRoutes);

// ----- Connect to MongoDB, then start the server -----
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/jobtracker";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
  });
