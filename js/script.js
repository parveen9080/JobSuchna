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
        card.querySelector("a").href.includes("job=" + selectedCategory);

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
