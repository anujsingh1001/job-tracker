// script.js
// This file handles everything on the frontend:
// - fetching jobs from our backend API
// - rendering job cards on the page
// - handling the add/edit form
// - filtering and searching
//
// Since our backend serves this frontend on the same port,
// we can just use a relative path "/api/jobs".

const API_URL = "/api/jobs";

// ----- Grab elements we'll need repeatedly -----
const jobGrid = document.getElementById("jobGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterList = document.getElementById("filterList");

const jobModal = document.getElementById("jobModal");
const jobForm = document.getElementById("jobForm");
const modalTitle = document.getElementById("modalTitle");
const openFormBtn = document.getElementById("openFormBtn");
const closeFormBtn = document.getElementById("closeFormBtn");
const cancelBtn = document.getElementById("cancelBtn");

// This variable keeps a local copy of all jobs so we don't
// have to re-fetch from the server every time we filter/search.
let allJobs = [];
let currentFilter = "All";

// ============================================================
// 1. FETCH & RENDER
// ============================================================

// Get all jobs from the backend and display them
async function loadJobs() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch jobs");
    allJobs = await res.json();
    renderJobs();
    updateStats();
  } catch (err) {
    console.error(err);
    jobGrid.innerHTML = `<p style="color:#ff5d7a">Could not load jobs. Is the server running?</p>`;
  }
}

// Draw the job cards on screen, based on current filter + search text
function renderJobs() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const filtered = allJobs.filter((job) => {
    const matchesStatus = currentFilter === "All" || job.status === currentFilter;
    const matchesSearch =
      job.company.toLowerCase().includes(searchTerm) ||
      job.role.toLowerCase().includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  jobGrid.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    filtered.forEach((job) => jobGrid.appendChild(createJobCard(job)));
  }
}

// Build the HTML for a single job card
function createJobCard(job) {
  const card = document.createElement("div");
  card.className = "job-card";

  const dateText = job.appliedDate
    ? new Date(job.appliedDate).toLocaleDateString()
    : "—";

  card.innerHTML = `
    <div class="job-card-top">
      <div>
        <div class="job-company">${escapeHTML(job.company)}</div>
        <div class="job-role">${escapeHTML(job.role)}</div>
      </div>
      <span class="status-pill status-${job.status}">${job.status}</span>
    </div>

    <div class="job-meta">📍 ${escapeHTML(job.location) || "Not specified"}</div>
    <div class="job-meta">🗓️ Applied on ${dateText}</div>
    ${job.link ? `<div class="job-meta">🔗 <a href="${escapeHTML(job.link)}" target="_blank" style="color:#7ea6ff">View posting</a></div>` : ""}

    ${job.notes ? `<div class="job-notes">${escapeHTML(job.notes)}</div>` : ""}

    <div class="job-actions">
      <button class="edit-btn" data-id="${job._id}">Edit</button>
      <button class="delete-btn" data-id="${job._id}">Delete</button>
    </div>
  `;

  card.querySelector(".edit-btn").addEventListener("click", () => openEditForm(job));
  card.querySelector(".delete-btn").addEventListener("click", () => deleteJob(job._id));

  return card;
}

// Simple helper to avoid breaking layout if user types HTML in a field
function escapeHTML(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Update the numbers in the left "Mission Stats" panel
function updateStats() {
  document.getElementById("statTotal").textContent = allJobs.length;
  document.getElementById("statApplied").textContent = allJobs.filter((j) => j.status === "Applied").length;
  document.getElementById("statInterview").textContent = allJobs.filter((j) => j.status === "Interview").length;
  document.getElementById("statOffer").textContent = allJobs.filter((j) => j.status === "Offer").length;
  document.getElementById("statRejected").textContent = allJobs.filter((j) => j.status === "Rejected").length;
}

// ============================================================
// 2. MODAL (ADD / EDIT FORM)
// ============================================================

function openAddForm() {
  jobForm.reset();
  document.getElementById("jobId").value = "";
  modalTitle.textContent = "Log New Application";
  jobModal.hidden = false;
}

function openEditForm(job) {
  document.getElementById("jobId").value = job._id;
  document.getElementById("company").value = job.company;
  document.getElementById("role").value = job.role;
  document.getElementById("location").value = job.location || "";
  document.getElementById("link").value = job.link || "";
  document.getElementById("status").value = job.status;
  document.getElementById("notes").value = job.notes || "";

  // date input needs "YYYY-MM-DD" format
  if (job.appliedDate) {
    document.getElementById("appliedDate").value = job.appliedDate.substring(0, 10);
  }

  modalTitle.textContent = "Edit Application";
  jobModal.hidden = false;
}

function closeForm() {
  jobModal.hidden = true;
}

openFormBtn.addEventListener("click", openAddForm);
closeFormBtn.addEventListener("click", closeForm);
cancelBtn.addEventListener("click", closeForm);

// Close modal if user clicks outside the white box
jobModal.addEventListener("click", (e) => {
  if (e.target === jobModal) closeForm();
});

// ============================================================
// 3. CREATE / UPDATE (form submit)
// ============================================================

jobForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("jobId").value;

  const jobData = {
    company: document.getElementById("company").value,
    role: document.getElementById("role").value,
    location: document.getElementById("location").value,
    link: document.getElementById("link").value,
    status: document.getElementById("status").value,
    appliedDate: document.getElementById("appliedDate").value || undefined,
    notes: document.getElementById("notes").value,
  };

  try {
    let res;
    if (id) {
      // Editing an existing job -> PUT request
      res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      });
    } else {
      // Adding a new job -> POST request
      res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      });
    }

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || "Something went wrong");
    }

    closeForm();
    await loadJobs();
  } catch (err) {
    alert(err.message);
  }
});

// ============================================================
// 4. DELETE
// ============================================================

async function deleteJob(id) {
  const confirmed = confirm("Delete this application? This cannot be undone.");
  if (!confirmed) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete job");
    await loadJobs();
  } catch (err) {
    alert(err.message);
  }
}

// ============================================================
// 5. FILTER & SEARCH
// ============================================================

filterList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("filter-btn")) return;

  // Update active button styling
  document.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
  e.target.classList.add("active");

  currentFilter = e.target.dataset.status;
  renderJobs();
});

searchInput.addEventListener("input", renderJobs);

// ============================================================
// 6. INITIAL LOAD
// ============================================================

loadJobs();
