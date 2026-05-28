const API_BASE_URL = window.location.protocol === "file:" ? "http://localhost:5050/api" : "/api";

function safeText(value, fallback = "Not available") {
  return value || fallback;
}

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("/service-worker.js").catch(() => {});
}

async function analyzeProfile() {
  const github = document.getElementById("github").value.trim();
  const linkedin = document.getElementById("linkedin").value.trim();
  const targetRole = document.getElementById("targetRole").value;
  const experience = document.getElementById("experience").value;
  const result = document.getElementById("result");

  if (!github) {
    result.innerHTML = "<h4>Please enter a GitHub username.</h4>";
    return;
  }

  result.innerHTML = "<p class=\"mb-0\">Analyzing profile with backend...</p>";

  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ github, linkedin, targetRole, experience })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Analysis failed");
    }

    result.innerHTML = `
      <div class="d-flex align-items-center gap-3 mb-4">
        <img src="${data.avatarUrl}" alt="${data.github} avatar" width="72" height="72" class="rounded-circle">
        <div>
          <h3 class="mb-1 text-info">${safeText(data.name, data.github)}</h3>
          <p class="mb-0">@${data.github}</p>
        </div>
      </div>
      <div class="result-grid mb-4">
        <div class="metric"><span>AI Score</span><strong>${data.score}%</strong></div>
        <div class="metric"><span>Career Fit</span><strong>${data.career}</strong></div>
        <div class="metric"><span>Repositories</span><strong>${data.repositories}</strong></div>
        <div class="metric"><span>Followers</span><strong>${data.followers}</strong></div>
      </div>
      <p><strong>Code Quality:</strong> ${data.codeQuality}</p>
      <p><strong>Top Languages:</strong> ${data.languages.length ? data.languages.join(", ") : "Not enough public repo language data"}</p>
      <p><strong>Recommendation:</strong> ${data.recommendation}</p>
      <div class="mini-list mb-3">
        ${data.careerMatches.map((match) => `<span>${match.role}: ${match.match}%</span>`).join("")}
      </div>
      <a class="btn btn-outline-info btn-sm" href="/dashboard">Open Dashboard</a>
      <a class="btn btn-info btn-sm ms-2" href="/app">Open App</a>
    `;
  } catch (error) {
    result.innerHTML = `
      <h4 class="text-warning">Backend connection failed</h4>
      <p class="mb-0">${error.message}. Make sure the website server is running on http://localhost:5000.</p>
    `;
  }
}
