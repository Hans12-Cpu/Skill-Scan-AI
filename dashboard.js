const API_BASE_URL = window.location.protocol === "file:" ? "http://localhost:5050/api" : "/api";
let skillChart;

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("/service-worker.js").catch(() => {});
}

function renderChart(values) {
  const ctx = document.getElementById("skillChart");

  if (skillChart) {
    skillChart.destroy();
  }

  skillChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["HTML", "CSS", "JavaScript", "Backend", "Projects"],
      datasets: [{
        label: "Skill Level",
        data: values,
        backgroundColor: ["#22d3ee", "#38bdf8", "#34d399", "#a78bfa", "#f59e0b"],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#ffffff"
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#cbd5e1" },
          grid: { color: "rgba(255,255,255,0.06)" }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: "#cbd5e1" },
          grid: { color: "rgba(255,255,255,0.06)" }
        }
      }
    }
  });
}

function renderMetrics(metrics) {
  document.getElementById("metricCards").innerHTML = `
    <div class="col-md-3"><div class="card-box"><h2>${metrics.aiScore}%</h2><p>AI Score</p></div></div>
    <div class="col-md-3"><div class="card-box"><h2>${metrics.resumeScore}%</h2><p>Resume Score</p></div></div>
    <div class="col-md-3"><div class="card-box"><h2>${metrics.dsaStrength}%</h2><p>DSA Strength</p></div></div>
    <div class="col-md-3"><div class="card-box"><h2>${metrics.projectQuality}%</h2><p>Project Quality</p></div></div>
  `;
}

function renderRecentProfiles(profiles) {
  const recentProfiles = document.getElementById("recentProfiles");

  if (!profiles.length) {
    recentProfiles.innerHTML = "<p>No saved profiles yet.</p>";
    return;
  }

  recentProfiles.innerHTML = profiles.map((profile) => `
    <div class="recent-item">
      <span>@${profile.github}</span>
      <strong>${profile.score}%</strong>
    </div>
  `).join("");
}

function renderRiskList(items) {
  const target = document.getElementById("riskList");
  const risks = items.length ? items : ["No major risk flags detected"];

  target.innerHTML = risks.map((item) => `<div>${item}</div>`).join("");
}

function renderCareerMatches(items) {
  const target = document.getElementById("careerMatches");

  target.innerHTML = items.map((item) => `
    <div>
      <strong>${item.role}</strong>
      <span>${item.match}% match - ${item.reason}</span>
    </div>
  `).join("");
}

function renderLearningPlan(items) {
  const target = document.getElementById("learningPlan");

  target.innerHTML = items.map((item) => `
    <div>
      <strong>${item.title}</strong>
      <span>${item.focus}</span>
    </div>
  `).join("");
}

async function loadDashboard() {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Dashboard failed");
    }

    renderMetrics(data.metrics);
    renderChart(data.skillLevels);
    renderRecentProfiles(data.recentProfiles);
    renderRiskList(data.riskFlags);
    renderCareerMatches(data.careerMatches);
    renderLearningPlan(data.learningPlan);
    document.getElementById("recommendation").textContent = data.recommendation;
  } catch (error) {
    renderMetrics({
      aiScore: 87,
      resumeScore: 92,
      dsaStrength: 75,
      projectQuality: 80
    });
    renderChart([90, 85, 80, 72, 84]);
    renderRiskList([]);
    renderCareerMatches([
      { role: "Full Stack Developer", match: 86, reason: "balanced frontend and backend path" },
      { role: "Frontend Developer", match: 82, reason: "strong UI project potential" },
      { role: "Backend Developer", match: 74, reason: "needs API and database depth" }
    ]);
    renderLearningPlan([
      { title: "Week 1", focus: "Improve GitHub README and project structure" },
      { title: "Week 2", focus: "Practice DSA arrays, strings, and hashing" },
      { title: "Week 3", focus: "Build one deployed full-stack project" }
    ]);
    document.getElementById("recommendation").textContent = "Start the backend on port 5000 to load live dashboard data.";
  }
}

loadDashboard();
