const jobs = {
  ssc: {
    title: "SSC Recruitment",
    organization: "Staff Selection Commission",
    category: "SSC Jobs",
  },

  railway: {
    title: "Railway Recruitment",
    organization: "Railway Recruitment Board",
    category: "Railway Jobs",
  },

  banking: {
    title: "Banking Recruitment",
    organization: "Banking Recruitment",
    category: "Banking Jobs",
  },
};

// Read job type from URL
const params = new URLSearchParams(window.location.search);
const jobType = params.get("job") || "ssc";

// Select job information
const job = jobs[jobType] || jobs.ssc;

// Update page title
document.title = job.title + " | JobSuchna";

// Update hero section
const heroTitle = document.querySelector(".job-detail-hero h1");
const heroOrganization = document.querySelector(".job-detail-hero > p");

if (heroTitle) {
  heroTitle.textContent = job.title;
}

if (heroOrganization) {
  heroOrganization.textContent = job.organization;
}

// Update overview section
const overview = document.querySelector(".overview-grid");

if (overview) {
  const items = overview.querySelectorAll("div");

  if (items[0]) {
    items[0].querySelector("strong").textContent = job.organization;
  }

  if (items[5]) {
    items[5].querySelector("strong").textContent = job.category;
  }
}

// Update sidebar
const sidebar = document.querySelector(".job-detail-sidebar");

if (sidebar) {
  const paragraphs = sidebar.querySelectorAll(".sidebar-box:nth-child(2) p");

  if (paragraphs[0]) {
    paragraphs[0].textContent = "Organization: " + job.organization;
  }

  if (paragraphs[2]) {
    paragraphs[2].textContent = "Category: " + job.category;
  }
}

// =====================================
// JOB SUCHNA - IMPROVED JOB SEARCH
// =====================================

const searchInput = document.getElementById("jobSearchInput");
const searchButton = document.getElementById("jobSearchBtn");
const noJobsMessage = document.getElementById("noJobsMessage");

if (searchInput && searchButton) {
  function searchJobs() {
    const searchText = searchInput.value.trim().toLowerCase();
    const jobCards = document.querySelectorAll(".job-card");

    let visibleJobs = 0;

    jobCards.forEach(function (card) {
      const cardText = card.textContent.toLowerCase();

      if (searchText === "" || cardText.includes(searchText)) {
        card.style.display = "";
        visibleJobs++;
      } else {
        card.style.display = "none";
      }
    });

    if (noJobsMessage) {
      noJobsMessage.style.display = visibleJobs === 0 ? "block" : "none";
    }
  }

  searchButton.addEventListener("click", function () {
    searchJobs();

    const jobsSection = document.getElementById("jobs");

    if (jobsSection) {
      jobsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });

  searchInput.addEventListener("input", searchJobs);

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      searchJobs();
    }
  });
}

/* =====================================
   JOB SUCHNA - ALL JOBS SEARCH FILTER
===================================== */

const allJobsSearch = document.getElementById("allJobsSearch");
const jobCategoryFilter = document.getElementById("jobCategoryFilter");
const allJobsNoResults = document.getElementById("allJobsNoResults");

if (allJobsSearch && jobCategoryFilter) {
  function filterAllJobs() {
    const searchText = allJobsSearch.value.trim().toLowerCase();
    const selectedCategory = jobCategoryFilter.value;

    const jobCards = document.querySelectorAll(".all-job-card");

    jobCards.forEach(function (card) {
      const cardText = card.textContent.toLowerCase();
      const matchesSearch = cardText.includes(searchText);

      const matchesCategory =
        selectedCategory === "all" ||
        card.dataset.category === selectedCategory;

      card.style.display = matchesSearch && matchesCategory ? "" : "none";
    });

    const visibleCards = Array.from(jobCards).filter(function (card) {
      return card.style.display !== "none";
    }).length;

    if (allJobsNoResults) {
      allJobsNoResults.style.display = visibleCards === 0 ? "block" : "none";
    }
  }

  allJobsSearch.addEventListener("input", filterAllJobs);
  jobCategoryFilter.addEventListener("change", filterAllJobs);
}

// =====================================
// JOB SUCHNA - LOAD LATEST JOBS FROM SUPABASE
// =====================================

const latestJobsContainer = document.getElementById("latestJobsContainer");

if (latestJobsContainer) {
  async function loadLatestJobs() {
    latestJobsContainer.innerHTML = "<p>Loading latest jobs...</p>";

    const { data, error } = await supabaseClient
      .from("jobs")
      .select("*")
      .eq("status", "Active")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      latestJobsContainer.innerHTML =
        "<p>Unable to load jobs. Please try again later.</p>";
      console.error("Jobs loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      latestJobsContainer.innerHTML =
        "<p>No active jobs available right now.</p>";
      return;
    }

    function escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        }[char];
      });
    }

    function safeURL(value) {
      try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol)
          ? escapeHTML(url.href)
          : "";
      } catch {
        return "";
      }
    }

    latestJobsContainer.innerHTML = data
      .map(function (job) {
        const notificationURL = safeURL(job.notification_url);
        const applyURL = safeURL(job.apply_url);

        return `
          <div class="job-card">
            <h3>${escapeHTML(job.title)}</h3>
            <p><strong>Organization:</strong> ${escapeHTML(job.organization)}</p>
            <p><strong>Qualification:</strong> ${escapeHTML(job.qualification)}</p>
            <p><strong>Location:</strong> ${escapeHTML(job.location)}</p>
            <p><strong>Last Date:</strong> ${escapeHTML(job.last_date || "As per notification")}</p>
            ${
              notificationURL
                ? `<a href="${notificationURL}" target="_blank" rel="noopener noreferrer">Official Notification</a>`
                : ""
            }
            ${
              applyURL
                ? `<a href="${applyURL}" target="_blank" rel="noopener noreferrer">Apply Online</a>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  loadLatestJobs();
}
// =====================================
// JOB SUCHNA - LOAD ALL JOBS FROM SUPABASE
// =====================================

const allJobsContainer = document.getElementById("allJobsContainer");

if (allJobsContainer) {
  async function loadAllJobs() {
    allJobsContainer.innerHTML = "<p>Loading government jobs...</p>";

    const { data, error } = await supabaseClient
      .from("jobs")
      .select("*")
      .eq("status", "Active")
      .order("created_at", { ascending: false });

    if (error) {
      allJobsContainer.innerHTML =
        "<p>Unable to load jobs. Please try again later.</p>";
      console.error("All jobs loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      allJobsContainer.innerHTML = "";
      if (allJobsNoResults) {
        allJobsNoResults.style.display = "block";
      }
      return;
    }

    function escapeJobText(value) {
      return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        }[char];
      });
    }

    allJobsContainer.innerHTML = data
      .map(function (job) {
        const category = String(job.category || "").toLowerCase();
        let filterCategory = "";

        if (category.includes("ssc")) filterCategory = "ssc";
        else if (category.includes("railway")) filterCategory = "railway";
        else if (category.includes("bank")) filterCategory = "banking";

        return `
          <div class="all-job-card" data-category="${filterCategory}">
            <div class="job-card-content">
              <span class="job-status">${escapeJobText(job.status)}</span>
              <h3>${escapeJobText(job.title)}</h3>
              <p class="job-organization">${escapeJobText(job.organization)}</p>
              <div class="job-meta">
                <p><strong>Qualification:</strong> ${escapeJobText(job.qualification || "As per notification")}</p>
                <p><strong>Location:</strong> ${escapeJobText(job.location || "As per notification")}</p>
                <p><strong>Last Date:</strong> ${escapeJobText(job.last_date || "As per notification")}</p>
              </div>
            </div>
            <a href="${escapeJobText(job.notification_url || "#")}" target="_blank" rel="noopener noreferrer">
              View Notification →
            </a>
          </div>
        `;
      })
      .join("");

    if (allJobsNoResults) {
      allJobsNoResults.style.display = "none";
    }

    if (typeof filterAllJobs === "function") {
      filterAllJobs();
    }
  }

  loadAllJobs();
}
