const API = window.location.protocol === "file:" ? "http://localhost:5050/api" : "/api";
const state = {
  token: localStorage.getItem("skillscan_token") || "",
  user: JSON.parse(localStorage.getItem("skillscan_user") || "null")
};

const authView = document.getElementById("authView");
const appView = document.getElementById("appView");
const authMessage = document.getElementById("authMessage");
let voiceReplyEnabled = false;
let recognition = null;
let deferredInstallPrompt = null;

function headers() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${state.token}`
  };
}

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...headers(),
      ...(options.headers || {})
    }
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function setAuth(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem("skillscan_token", data.token);
  localStorage.setItem("skillscan_user", JSON.stringify(data.user));
  showApp();
}

function showAuth() {
  authView.classList.remove("d-none");
  appView.classList.add("d-none");
}

function showApp() {
  authView.classList.add("d-none");
  appView.classList.remove("d-none");
  document.getElementById("userName").textContent = state.user.name;
  document.getElementById("userEmail").textContent = state.user.email;
  document.getElementById("userInitial").textContent = state.user.name.slice(0, 1).toUpperCase();
  loadWorkspace();
}

function switchSection(sectionId) {
  document.querySelectorAll(".app-section").forEach((section) => {
    section.classList.toggle("active", section.id === sectionId);
  });
  document.querySelectorAll(".nav-pill").forEach((button) => {
    button.classList.toggle("active", button.dataset.section === sectionId);
  });
  document.getElementById("workspaceTitle").textContent = sectionId.slice(0, 1).toUpperCase() + sectionId.slice(1);

  if (sectionId === "jobs") {
    loadJobs();
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLatest(analysis) {
  const target = document.getElementById("latestAnalysis");

  if (!analysis) {
    target.textContent = "No analysis yet. Run GitHub analyzer to generate a candidate report.";
    return;
  }

  target.innerHTML = `
    <div class="result-card">
      <strong>${analysis.name} - ${analysis.score}%</strong>
      <p>@${analysis.github} is currently best fit for ${analysis.career}. ${analysis.recommendation}</p>
      <div class="chip-row">
        ${(analysis.languages || []).map((language) => `<span>${language}</span>`).join("")}
      </div>
    </div>
  `;
}

function renderActivity(workspace) {
  const list = document.getElementById("activityList");
  const items = [
    ...workspace.analyses.map((item) => `GitHub analysis: @${item.github} (${item.score}%)`),
    ...workspace.resumes.map((item) => `Resume score: ${item.score}%`),
    ...workspace.projects.map((item) => `Project review: ${item.title} (${item.score}%)`)
  ].slice(0, 8);

  list.innerHTML = items.length
    ? items.map((item) => `<div>${item}</div>`).join("")
    : "<div>No activity yet. Start with the analyzer.</div>";
}

function renderChatHistory(chats = []) {
  const target = document.getElementById("chatMessages");
  const intro = `
    <div class="chat-bubble assistant">
      <strong>SkillScan Assistant</strong>
      <p>Hi. I can guide your career plan, resume, projects, interviews, and job matches. Type or speak your question.</p>
    </div>
  `;

  if (!chats.length) {
    target.innerHTML = intro;
    return;
  }

  target.innerHTML = intro + chats.slice().reverse().map((chat) => `
    <div class="chat-bubble user"><p>${escapeHtml(chat.message)}</p></div>
    <div class="chat-bubble assistant">
      <strong>SkillScan Assistant</strong>
      <p>${escapeHtml(chat.reply)}</p>
    </div>
  `).join("");
  target.scrollTop = target.scrollHeight;
}

async function loadWorkspace() {
  try {
    const workspace = await api("/workspace");
    document.getElementById("metricAi").textContent = workspace.latestAnalysis ? `${workspace.latestAnalysis.score}%` : "--";
    document.getElementById("metricResume").textContent = workspace.resumes[0] ? `${workspace.resumes[0].score}%` : "--";
    document.getElementById("metricProjects").textContent = workspace.projects.length;
    document.getElementById("metricReports").textContent = workspace.analyses.length;
    renderLatest(workspace.latestAnalysis);
    renderActivity(workspace);
    renderChatHistory(workspace.chats);
  } catch (error) {
    showAuth();
  }
}

document.querySelectorAll("[data-auth-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.getElementById("loginForm").classList.toggle("d-none", button.dataset.authTab !== "login");
    document.getElementById("signupForm").classList.toggle("d-none", button.dataset.authTab !== "signup");
    document.getElementById("forgotForm").classList.toggle("d-none", button.dataset.authTab !== "forgot");
    authMessage.textContent = "";
  });
});

document.querySelectorAll(".nav-pill").forEach((button) => {
  button.addEventListener("click", () => switchSection(button.dataset.section));
});

document.getElementById("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  authMessage.textContent = "Logging in...";

  try {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      })
    });
    setAuth(data);
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

document.getElementById("signupForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  authMessage.textContent = "Creating account...";

  try {
    const data = await api("/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("signupName").value,
        email: document.getElementById("signupEmail").value,
        password: document.getElementById("signupPassword").value
      })
    });
    setAuth(data);
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

document.getElementById("sendResetButton").addEventListener("click", async () => {
  authMessage.textContent = "Generating reset code...";

  try {
    const data = await api("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("forgotEmail").value
      })
    });
    document.getElementById("resetCode").value = data.resetCode;
    authMessage.textContent = `Reset code generated: ${data.resetCode}. It expires in ${data.expiresInMinutes} minutes.`;
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

document.getElementById("forgotForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  authMessage.textContent = "Resetting password...";

  try {
    const data = await api("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("forgotEmail").value,
        code: document.getElementById("resetCode").value,
        newPassword: document.getElementById("newPassword").value
      })
    });
    authMessage.textContent = data.message;
    document.querySelector('[data-auth-tab="login"]').click();
    document.getElementById("loginEmail").value = document.getElementById("forgotEmail").value;
    document.getElementById("loginPassword").value = document.getElementById("newPassword").value;
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("skillscan_token");
  localStorage.removeItem("skillscan_user");
  state.token = "";
  state.user = null;
  showAuth();
});

document.getElementById("analyzerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const target = document.getElementById("appAnalysisResult");
  target.textContent = "Analyzing GitHub profile...";

  try {
    const data = await api("/analyze", {
      method: "POST",
      body: JSON.stringify({
        github: document.getElementById("appGithub").value,
        linkedin: document.getElementById("appLinkedin").value,
        targetRole: document.getElementById("appTargetRole").value,
        experience: document.getElementById("appExperience").value
      })
    });
    target.innerHTML = `
      <div class="result-card">
        <strong>${data.name} - ${data.score}%</strong>
        <p>${data.career} | ${data.codeQuality}</p>
        <p>${data.recommendation}</p>
        <p><strong>Risk flags:</strong> ${data.fraudFlags.length ? data.fraudFlags.join(", ") : "No major risk flags"}</p>
        <div class="chip-row">${data.careerMatches.map((match) => `<span>${match.role}: ${match.match}%</span>`).join("")}</div>
        <ul>${data.learningPlan.map((item) => `<li>${item.title}: ${item.focus}</li>`).join("")}</ul>
      </div>
    `;
    loadWorkspace();
  } catch (error) {
    target.textContent = error.message;
  }
});

document.getElementById("resumeForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const target = document.getElementById("resumeResult");
  target.textContent = "Scoring resume...";

  try {
    const data = await api("/resume/score", {
      method: "POST",
      body: JSON.stringify({ resumeText: document.getElementById("resumeText").value })
    });
    target.innerHTML = `
      <div class="result-card">
        <strong>Resume Score: ${data.score}%</strong>
        <p>Strengths: ${data.strengths.join(", ") || "Add more proof"}</p>
        <p>Improvements: ${data.improvements.join(", ") || "Ready for applications"}</p>
        <ul>${data.checks.map((check) => `<li>${check.label}: ${check.pass ? "Passed" : "Needs work"}</li>`).join("")}</ul>
      </div>
    `;
    loadWorkspace();
  } catch (error) {
    target.textContent = error.message;
  }
});

document.getElementById("interviewForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const target = document.getElementById("interviewResult");
  target.textContent = "Generating interview...";

  try {
    const data = await api("/interview", {
      method: "POST",
      body: JSON.stringify({
        role: document.getElementById("interviewRole").value,
        level: document.getElementById("interviewLevel").value
      })
    });
    target.innerHTML = `
      <div class="result-card">
        <strong>${data.role} interview - ${data.level}</strong>
        <p>Rubric: ${data.rubric.join(", ")}</p>
      </div>
      ${data.questions.map((question, index) => `<div class="result-card"><strong>Q${index + 1}</strong><p>${question}</p></div>`).join("")}
    `;
    loadWorkspace();
  } catch (error) {
    target.textContent = error.message;
  }
});

document.getElementById("projectForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const target = document.getElementById("projectResult");
  target.textContent = "Reviewing project...";

  try {
    const data = await api("/project-review", {
      method: "POST",
      body: JSON.stringify({
        title: document.getElementById("projectTitle").value,
        stack: document.getElementById("projectStack").value,
        repoUrl: document.getElementById("projectRepo").value,
        liveUrl: document.getElementById("projectLive").value,
        description: document.getElementById("projectDescription").value
      })
    });
    target.innerHTML = `
      <div class="result-card">
        <strong>${data.title}: ${data.score}%</strong>
        <p>${data.verdict}</p>
        <ul>${data.recommendations.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
    `;
    loadWorkspace();
  } catch (error) {
    target.textContent = error.message;
  }
});

async function loadJobs() {
  const target = document.getElementById("jobsList");
  target.textContent = "Loading job matches...";

  try {
    const jobs = await api("/jobs");
    target.innerHTML = jobs.map((job) => `
      <div class="job-card">
        <strong>${job.title}</strong>
        <p>${job.company} | ${job.location}</p>
        <p>${job.match}% match - ${job.reason}</p>
        <p>Next action: prepare a tailored resume and add one project proof point for this role.</p>
      </div>
    `).join("");
  } catch (error) {
    target.textContent = error.message;
  }
}

document.getElementById("loadJobsButton").addEventListener("click", loadJobs);

document.getElementById("portfolioButton").addEventListener("click", async () => {
  const target = document.getElementById("portfolioResult");
  target.textContent = "Generating portfolio...";

  try {
    const data = await api("/portfolio", {
      method: "POST",
      body: JSON.stringify({})
    });
    target.innerHTML = `
      <div>
        <h3>${data.headline}</h3>
        <p>${data.summary}</p>
        <div class="chip-row">${data.skills.map((skill) => `<span>${skill}</span>`).join("")}</div>
        <p><strong>Projects:</strong> ${data.projects.join(", ") || "Add project reviews to populate this section"}</p>
        <p><strong>Links:</strong> ${data.links.github || "Add GitHub analysis"} ${data.links.linkedin ? `| ${data.links.linkedin}` : ""}</p>
      </div>
    `;
    loadWorkspace();
  } catch (error) {
    target.textContent = error.message;
  }
});

function speak(text) {
  if (!voiceReplyEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function addChatBubble(type, text) {
  const target = document.getElementById("chatMessages");
  const label = type === "assistant" ? "<strong>SkillScan Assistant</strong>" : "";
  target.insertAdjacentHTML("beforeend", `
    <div class="chat-bubble ${type}">
      ${label}
      <p>${escapeHtml(text)}</p>
    </div>
  `);
  target.scrollTop = target.scrollHeight;
}

async function sendChatMessage(message) {
  const input = document.getElementById("chatInput");
  const text = String(message || input.value || "").trim();

  if (!text) return;

  input.value = "";
  addChatBubble("user", text);
  addChatBubble("assistant", "Thinking...");

  try {
    const data = await api("/chat", {
      method: "POST",
      body: JSON.stringify({ message: text })
    });
    const bubbles = document.querySelectorAll(".chat-bubble.assistant");
    bubbles[bubbles.length - 1].querySelector("p").textContent = data.reply;
    speak(data.reply);
    loadWorkspace();
  } catch (error) {
    const bubbles = document.querySelectorAll(".chat-bubble.assistant");
    bubbles[bubbles.length - 1].querySelector("p").textContent = error.message;
  }
}

document.getElementById("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  sendChatMessage();
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => sendChatMessage(button.dataset.prompt));
});

document.getElementById("voiceToggleButton").addEventListener("click", () => {
  voiceReplyEnabled = !voiceReplyEnabled;
  document.getElementById("voiceToggleButton").classList.toggle("active", voiceReplyEnabled);
  document.getElementById("voiceStatus").textContent = voiceReplyEnabled
    ? "Voice replies are on."
    : "Voice replies are off.";
  if (!voiceReplyEnabled && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});

document.getElementById("clearChatButton").addEventListener("click", () => {
  document.getElementById("chatMessages").innerHTML = `
    <div class="chat-bubble assistant">
      <strong>SkillScan Assistant</strong>
      <p>Chat cleared on screen. Stored history remains in the local backend data file.</p>
    </div>
  `;
});

function setupVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micButton = document.getElementById("micButton");
  const voiceStatus = document.getElementById("voiceStatus");

  if (!SpeechRecognition) {
    micButton.disabled = true;
    voiceStatus.textContent = "Voice input is not supported in this browser. Use Chrome or Edge for microphone input.";
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.continuous = false;

  recognition.onstart = () => {
    micButton.classList.add("recording");
    voiceStatus.textContent = "Listening...";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById("chatInput").value = transcript;
    voiceStatus.textContent = `Heard: ${transcript}`;
    sendChatMessage(transcript);
  };

  recognition.onerror = (event) => {
    voiceStatus.textContent = `Voice error: ${event.error}`;
  };

  recognition.onend = () => {
    micButton.classList.remove("recording");
    if (voiceStatus.textContent === "Listening...") {
      voiceStatus.textContent = "Voice input stopped.";
    }
  };

  micButton.addEventListener("click", () => {
    recognition.start();
  });
}

if (state.token && state.user) {
  showApp();
} else {
  showAuth();
}

setupVoiceInput();

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("/service-worker.js").catch(() => {});
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.getElementById("installAppButton").classList.remove("d-none");
});

document.getElementById("installAppButton").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  document.getElementById("installAppButton").classList.add("d-none");
});
