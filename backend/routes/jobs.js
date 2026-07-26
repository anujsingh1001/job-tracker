// routes/jobs.js
// This file defines all the REST API endpoints for jobs.
// Each route talks to MongoDB through the Job model.

const express = require("express");
const router = express.Router();
const Job = require("../models/Job");

// @route   GET /api/jobs
// @desc    Get all job applications (newest first)
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching jobs" });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get a single job by its id
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching job" });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job application
router.post("/", async (req, res) => {
  try {
    const { company, role, location, link, status, appliedDate, notes } = req.body;

    const newJob = new Job({
      company,
      role,
      location,
      link,
      status,
      appliedDate,
      notes,
    });

    const savedJob = await newJob.save();
    res.status(201).json(savedJob);
  } catch (err) {
    // Mongoose validation errors land here (e.g. missing required field)
    res.status(400).json({ message: err.message });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update an existing job application
router.put("/:id", async (req, res) => {
  try {
    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true } // return the updated doc + validate
    );

    if (!updatedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(updatedJob);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job application
router.delete("/:id", async (req, res) => {
  try {
    const deletedJob = await Job.findByIdAndDelete(req.params.id);

    if (!deletedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({ message: "Job deleted successfully", id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: "Server error while deleting job" });
  }
});

module.exports = router;
