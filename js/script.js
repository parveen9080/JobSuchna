/* =====================================
   JOB SUCHNA - COMMON FUNCTIONS
===================================== */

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

    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

/* =====================================
   JOB SUCHNA - DYNAMIC JOB DETAILS
===================================== */

if (document.querySelector(".job-detail-hero")) {
  async function loadJobDetails() {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get("id");

    const heroTitle = document.querySelector(".job-detail-hero h1");
    const heroOrganization = document.querySelector(".job-detail-hero > p");

    if (!jobId) {
      heroTitle.textContent = "Job ID not found";
      return;
    }

    heroTitle.textContent = "Loading job details...";

    const { data: job, error } = await supabaseClient
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .eq("status", "Active")
      .maybeSingle();

    if (error || !job) {
      heroTitle.textContent = "Job not found";
      console.error("Job details error:", error);
      return;
    }

    // Page title
    document.title = job.title + " | JobSuchna";

    // Hero section
    heroTitle.textContent = job.title;
    heroOrganization.textContent = job.organization;

    const heroInfo = document.querySelectorAll(
      ".job-detail-hero .job-hero-info span",
    );

    if (heroInfo[0]) {
      heroInfo[0].textContent = "📍 " + (job.location || "Not available");
    }

    // Job status
    const status = document.querySelector(".job-detail-hero .job-status");

    if (status) {
      status.textContent = job.status;
    }

    // Job Overview
    const overview = document.querySelectorAll(".overview-grid > div");

    const overviewValues = [
      job.organization,
      job.location,
      "Government",
      job.qualification,
      "Online",
      job.category,
    ];

    overview.forEach(function (item, index) {
      const strong = item.querySelector("strong");

      if (strong) {
        strong.textContent = overviewValues[index] || "Not available";
      }
    });

    // Important Dates
    const detailSections = document.querySelectorAll(".detail-box");

    detailSections.forEach(function (section) {
      const heading = section.querySelector("h2");

      if (heading && heading.textContent.trim() === "Important Dates") {
        const rows = section.querySelectorAll("table tr");

        rows.forEach(function (row) {
          const label = row.children[0]?.textContent.trim();

          if (label === "Last Date" && row.children[1]) {
            row.children[1].textContent =
              job.last_date || "As per notification";
          }
        });
      }

      // Vacancy Details
      if (heading && heading.textContent.trim() === "Vacancy Details") {
        const rows = section.querySelectorAll("table tr");

        if (rows[1]) {
          rows[1].children[0].textContent = job.title;
          rows[1].children[1].textContent = job.vacancies ?? "Not available";
        }
      }

      // Educational Qualification and Description
      if (
        heading &&
        heading.textContent.trim() === "Educational Qualification"
      ) {
        const paragraph = section.querySelector("p");

        if (paragraph) {
          paragraph.textContent =
            "Qualification: " +
            (job.qualification || "As per notification") +
            (job.description ? "\n\nDescription: " + job.description : "");
        }
      }
    });

    // Sidebar Information
    const sidebarInfo = document.querySelectorAll(
      ".job-detail-sidebar .sidebar-box:nth-child(2) p",
    );

    if (sidebarInfo[0]) {
      sidebarInfo[0].textContent =
        "Organization: " + (job.organization || "Not available");
    }

    if (sidebarInfo[1]) {
      sidebarInfo[1].textContent =
        "Location: " + (job.location || "Not available");
    }

    if (sidebarInfo[2]) {
      sidebarInfo[2].textContent =
        "Category: " + (job.category || "Not available");
    }

    // Official Links
    const links = document.querySelectorAll(
      ".job-detail-sidebar .sidebar-box:first-child a",
    );

    const linkValues = [job.notification_url, job.apply_url, job.official_url];

    links.forEach(function (link, index) {
      const url = safeURL(linkValues[index]);

      if (url) {
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.style.display = "";
      } else {
        link.removeAttribute("href");
        link.style.display = "none";
      }
    });
  }

  loadJobDetails().catch(function (error) {
    console.error("Unable to load job details:", error);
    document.querySelector(".job-detail-hero h1").textContent =
      "Unable to load job details";
  });
}

/* =====================================
   JOB SUCHNA - IMPROVED JOB SEARCH
===================================== */

const searchInput = document.getElementById("jobSearchInput");
const searchButton = document.getElementById("jobSearchBtn");
const noJobsMessage = document.getElementById("noJobsMessage");

function searchJobs() {
  if (!searchInput) return;

  const searchText = searchInput.value.trim().toLowerCase();
  const jobCards = document.querySelectorAll(".job-card");

  let visibleJobs = 0;

  jobCards.forEach(function (card) {
    const cardText = card.textContent.toLowerCase();

    if (!searchText || cardText.includes(searchText)) {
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

if (searchInput) {
  searchInput.addEventListener("input", searchJobs);

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      searchJobs();
    }
  });
}

if (searchButton) {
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
}

/* =====================================
   JOB SUCHNA - ALL JOBS SEARCH FILTER
===================================== */

const allJobsSearch = document.getElementById("allJobsSearch");
const jobCategoryFilter = document.getElementById("jobCategoryFilter");
const allJobsNoResults = document.getElementById("allJobsNoResults");

function filterAllJobs() {
  if (!allJobsSearch || !jobCategoryFilter) return;

  const searchText = allJobsSearch.value.trim().toLowerCase();
  const selectedCategory = jobCategoryFilter.value;

  const jobCards = document.querySelectorAll(".all-job-card");

  let visibleCards = 0;

  jobCards.forEach(function (card) {
    const cardText = card.textContent.toLowerCase();

    const matchesSearch = cardText.includes(searchText);

    const matchesCategory =
      selectedCategory === "all" || card.dataset.category === selectedCategory;

    const visible = matchesSearch && matchesCategory;

    card.style.display = visible ? "" : "none";

    if (visible) visibleCards++;
  });

  if (allJobsNoResults) {
    allJobsNoResults.style.display = visibleCards === 0 ? "block" : "none";
  }
}

if (allJobsSearch) {
  allJobsSearch.addEventListener("input", filterAllJobs);
}

if (jobCategoryFilter) {
  jobCategoryFilter.addEventListener("change", filterAllJobs);
}

if (jobCategoryFilter) {
  const params = new URLSearchParams(window.location.search);
  const categoryFromURL = params.get("category");

  if (categoryFromURL) {
    jobCategoryFilter.value = categoryFromURL;
    filterAllJobs();
  }
}

/* =====================================
   JOB SUCHNA - LOAD LATEST JOBS
===================================== */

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

    latestJobsContainer.innerHTML = data
      .map(function (job) {
        const notificationURL = safeURL(job.notification_url);
        const applyURL = safeURL(job.apply_url);

        const detailsURL = "job-details.html?id=" + encodeURIComponent(job.id);

        return `
          <div class="job-card">
            <h3>${escapeHTML(job.title)}</h3>

            <p>
              <strong>Organization:</strong>
              ${escapeHTML(job.organization)}
            </p>

            <p>
              <strong>Qualification:</strong>
              ${escapeHTML(job.qualification || "As per notification")}
            </p>

            <p>
              <strong>Location:</strong>
              ${escapeHTML(job.location || "As per notification")}
            </p>

            <p>
              <strong>Last Date:</strong>
              ${escapeHTML(job.last_date || "As per notification")}
            </p>

            ${
              notificationURL
                ? `<a href="${escapeHTML(notificationURL)}" target="_blank" rel="noopener noreferrer">Official Notification</a>`
                : ""
            }

            ${
              applyURL
                ? `<a href="${escapeHTML(applyURL)}" target="_blank" rel="noopener noreferrer">Apply Online</a>`
                : ""
            }

            <a href="${detailsURL}">View Details →</a>
          </div>
        `;
      })
      .join("");

    searchJobs();
  }

  loadLatestJobs().catch(function (error) {
    console.error("Latest jobs error:", error);

    latestJobsContainer.innerHTML =
      "<p>Unable to load jobs. Please try again later.</p>";
  });
}

/* =====================================
   JOB SUCHNA - LOAD LATEST NOTICES
===================================== */

const latestNoticesContainer = document.getElementById(
  "latestNoticesContainer",
);

if (latestNoticesContainer) {
  async function loadLatestNotices() {
    latestNoticesContainer.innerHTML = "<p>Loading latest notices...</p>";

    const { data, error } = await supabaseClient
      .from("notices")
      .select("*")
      .eq("status", "Active")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      latestNoticesContainer.innerHTML =
        "<p>Unable to load notices. Please try again later.</p>";

      console.error("Notices loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      latestNoticesContainer.innerHTML =
        "<p>No active notices available right now.</p>";
      return;
    }

    latestNoticesContainer.innerHTML = data
      .map(function (notice) {
        const noticeURL = safeURL(notice.notice_url);

        return `
          <div class="job-card">
            <h3>${escapeHTML(notice.title)}</h3>

            <p>
              <strong>Organization:</strong>
              ${escapeHTML(notice.organization || "Not specified")}
            </p>

            <p>
              <strong>Notice Type:</strong>
              ${escapeHTML(notice.notice_type || "General")}
            </p>

            <p>
              <strong>Notice Date:</strong>
              ${escapeHTML(notice.notice_date || "Not specified")}
            </p>

            <p>
              ${escapeHTML(notice.description || "")}
            </p>

            ${
              noticeURL
                ? `<a href="${escapeHTML(noticeURL)}" target="_blank" rel="noopener noreferrer">View Official Notice →</a>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  loadLatestNotices().catch(function (error) {
    console.error("Latest notices error:", error);

    latestNoticesContainer.innerHTML =
      "<p>Unable to load notices. Please try again later.</p>";
  });
}

// Load Latest Results
const latestResultsContainer = document.getElementById(
  "latestResultsContainer",
);

if (latestResultsContainer) {
  async function loadLatestResults() {
    latestResultsContainer.innerHTML = "<p>Loading latest results...</p>";

    const { data, error } = await supabaseClient
      .from("notices")
      .select("*")
      .eq("status", "Active")
      .eq("notice_type", "Result")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      latestResultsContainer.innerHTML = "<p>Unable to load results.</p>";

      console.error("Results loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      latestResultsContainer.innerHTML =
        "<p>No latest results available right now.</p>";
      return;
    }

    latestResultsContainer.innerHTML = data
      .map(function (result) {
        const noticeURL = safeURL(result.notice_url);

        return `
          <div class="job-card">
            <h3>${escapeHTML(result.title)}</h3>

            <p>
              <strong>Organization:</strong>
              ${escapeHTML(result.organization || "Not specified")}
            </p>

            <p>
              <strong>Date:</strong>
              ${escapeHTML(result.notice_date || "Not specified")}
            </p>

            ${
              noticeURL
                ? `<a href="${escapeHTML(noticeURL)}" target="_blank" rel="noopener noreferrer">View Result →</a>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  loadLatestResults().catch(function (error) {
    console.error("Latest results error:", error);

    latestResultsContainer.innerHTML = "<p>Unable to load results.</p>";
  });
}

// Load Latest Admit Cards
const latestAdmitCardsContainer = document.getElementById(
  "latestAdmitCardsContainer",
);

if (latestAdmitCardsContainer) {
  async function loadLatestAdmitCards() {
    latestAdmitCardsContainer.innerHTML =
      "<p>Loading latest admit cards...</p>";

    const { data, error } = await supabaseClient
      .from("notices")
      .select("*")
      .eq("status", "Active")
      .eq("notice_type", "Admit Card")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      latestAdmitCardsContainer.innerHTML =
        "<p>Unable to load admit cards.</p>";

      console.error("Admit Cards loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      latestAdmitCardsContainer.innerHTML =
        "<p>No latest admit cards available right now.</p>";
      return;
    }

    latestAdmitCardsContainer.innerHTML = data
      .map(function (notice) {
        const noticeURL = safeURL(notice.notice_url);

        return `
          <div class="job-card">
            <h3>${escapeHTML(notice.title)}</h3>

            <p>
              <strong>Organization:</strong>
              ${escapeHTML(notice.organization || "Not specified")}
            </p>

            <p>
              <strong>Date:</strong>
              ${escapeHTML(notice.notice_date || "Not specified")}
            </p>

            ${
              noticeURL
                ? `<a href="${escapeHTML(noticeURL)}" target="_blank" rel="noopener noreferrer">Download Admit Card →</a>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  loadLatestAdmitCards().catch(function (error) {
    console.error("Latest Admit Cards error:", error);

    latestAdmitCardsContainer.innerHTML = "<p>Unable to load admit cards.</p>";
  });
}

// Load Latest Answer Keys
const latestAnswerKeysContainer = document.getElementById(
  "latestAnswerKeysContainer",
);

if (latestAnswerKeysContainer) {
  async function loadLatestAnswerKeys() {
    latestAnswerKeysContainer.innerHTML =
      "<p>Loading latest answer keys...</p>";

    const { data, error } = await supabaseClient
      .from("notices")
      .select("*")
      .eq("status", "Active")
      .eq("notice_type", "Answer Key")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      latestAnswerKeysContainer.innerHTML =
        "<p>Unable to load answer keys.</p>";

      console.error("Answer Keys loading error:", error);
      return;
    }

    if (!data || data.length === 0) {
      latestAnswerKeysContainer.innerHTML =
        "<p>No latest answer keys available right now.</p>";
      return;
    }

    latestAnswerKeysContainer.innerHTML = data
      .map(function (notice) {
        const noticeURL = safeURL(notice.notice_url);

        return `
          <div class="job-card">
            <h3>${escapeHTML(notice.title)}</h3>

            <p>
              <strong>Organization:</strong>
              ${escapeHTML(notice.organization || "Not specified")}
            </p>

            <p>
              <strong>Date:</strong>
              ${escapeHTML(notice.notice_date || "Not specified")}
            </p>

            ${
              noticeURL
                ? `<a href="${escapeHTML(noticeURL)}" target="_blank" rel="noopener noreferrer">View Answer Key →</a>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  loadLatestAnswerKeys().catch(function (error) {
    console.error("Latest Answer Keys error:", error);

    latestAnswerKeysContainer.innerHTML = "<p>Unable to load answer keys.</p>";
  });
}

/* =====================================
   JOB SUCHNA - LOAD ALL JOBS
===================================== */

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

    allJobsContainer.innerHTML = data
      .map(function (job) {
        const category = String(job.category || "").toLowerCase();

        let filterCategory = "";

        if (category.includes("ssc")) {
          filterCategory = "ssc";
        } else if (category.includes("railway")) {
          filterCategory = "railway";
        } else if (category.includes("bank")) {
          filterCategory = "banking";
        } else if (category.includes("police")) {
          filterCategory = "police";
        } else if (category.includes("defence")) {
          filterCategory = "defence";
        } else if (category.includes("teaching")) {
          filterCategory = "teaching";
        }

        const notificationURL = safeURL(job.notification_url);

        const detailsURL = "job-details.html?id=" + encodeURIComponent(job.id);

        return `
          <div class="all-job-card"
               data-category="${filterCategory}">

            <div class="job-card-content">

              <span class="job-status">
                ${escapeHTML(job.status)}
              </span>

              <h3>${escapeHTML(job.title)}</h3>

              <p class="job-organization">
                ${escapeHTML(job.organization)}
              </p>

              <div class="job-meta">

                <p>
                  <strong>Qualification:</strong>
                  ${escapeHTML(job.qualification || "As per notification")}
                </p>

                <p>
                  <strong>Location:</strong>
                  ${escapeHTML(job.location || "As per notification")}
                </p>

                <p>
                  <strong>Last Date:</strong>
                  ${escapeHTML(job.last_date || "As per notification")}
                </p>

              </div>
            </div>

            ${
              notificationURL
                ? `<a href="${escapeHTML(notificationURL)}" target="_blank" rel="noopener noreferrer">View Notification →</a>`
                : ""
            }

            <a href="${detailsURL}">View Details →</a>

          </div>
        `;
      })
      .join("");

    filterAllJobs();
  }

  loadAllJobs().catch(function (error) {
    console.error("All jobs error:", error);

    allJobsContainer.innerHTML =
      "<p>Unable to load jobs. Please try again later.</p>";
  });
}
