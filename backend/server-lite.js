const http = require("http");
const fs = require("fs");
const path = require("path");

const preferredPort = Number(process.env.PORT || 5050);
const rootDir = path.join(__dirname, "..");
const dataPath = path.join(__dirname, "data-store.json");
const knowledgeDir = path.join(__dirname, "knowledge");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function createDefaultStore() {
  return {
    users: [
      {
        id: "demo-user",
        name: "Demo Candidate",
        email: "demo@skillscan.ai",
        password: "demo123",
        role: "candidate",
        createdAt: new Date().toISOString()
      }
    ],
    sessions: {},
    resetCodes: {},
    analyses: [],
    resumes: [],
    projectReviews: [],
    portfolios: [],
    interviews: [],
    chats: []
  };
}

function loadStore() {
  try {
    if (!fs.existsSync(dataPath)) {
      return createDefaultStore();
    }

    return { ...createDefaultStore(), ...JSON.parse(fs.readFileSync(dataPath, "utf-8")) };
  } catch (error) {
    return createDefaultStore();
  }
}

const store = loadStore();

function saveStore() {
  fs.writeFileSync(dataPath, JSON.stringify(store, null, 2));
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadKnowledgeFiles() {
  try {
    if (!fs.existsSync(knowledgeDir)) return [];

    return fs.readdirSync(knowledgeDir)
      .filter((file) => file.endsWith(".md"))
      .map((file) => {
        const fullPath = path.join(knowledgeDir, file);
        const content = fs.readFileSync(fullPath, "utf-8");
        const title = content.split("\n")[0].replace(/^#\s*/, "").trim() || file;
        return {
          file,
          title,
          content,
          normalized: normalizeText(`${title} ${content}`)
        };
      });
  } catch (error) {
    return [];
  }
}

function findFaqAnswer(question) {
  const faqPath = path.join(knowledgeDir, "faq-answers.md");
  const normalizedQuestion = normalizeText(question);
  const terms = normalizedQuestion
    .split(/\s+/)
    .filter((term) => term.length > 2 && !["what", "how", "why", "the", "are", "is", "and", "for", "you", "our", "with", "does", "available", "can"].includes(term));

  if (!fs.existsSync(faqPath) || !terms.length) return null;

  const content = fs.readFileSync(faqPath, "utf-8");
  const blocks = Array.from(content.matchAll(/Question:\s*(.+)\nAnswer:\s*([\s\S]*?)(?=\n\nQuestion:|\n\n##|$)/g))
    .map((match) => {
      const faqQuestion = match[1].trim();
      const answer = match[2].trim().replace(/\n+/g, " ");
      const normalizedFaqQuestion = normalizeText(faqQuestion);
      const normalizedBlock = normalizeText(`${faqQuestion} ${answer}`);
      let score = terms.reduce((total, term) => {
        return total + (normalizedFaqQuestion.includes(term) ? 4 : 0) + (normalizedBlock.includes(term) ? 1 : 0);
      }, 0);

      if (normalizedFaqQuestion === normalizedQuestion) score += 50;
      if (normalizedFaqQuestion.includes(normalizedQuestion) || normalizedQuestion.includes(normalizedFaqQuestion)) score += 20;

      return { faqQuestion, answer, score };
    })
    .filter((block) => block.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!blocks.length) return null;

  return `${blocks[0].answer} Source: Complete FAQ Answers.`;
}

function findKnowledgeAnswer(question) {
  const faqAnswer = findFaqAnswer(question);
  if (faqAnswer) {
    return {
      source: "Complete FAQ Answers",
      answer: faqAnswer
    };
  }

  const stopwords = new Set(["what", "how", "why", "the", "are", "is", "and", "for", "you", "our", "with", "does", "available"]);
  const normalizedQuestion = normalizeText(question);
  const terms = normalizedQuestion
    .split(/\s+/)
    .filter((term) => term.length > 2 && !stopwords.has(term));
  const files = loadKnowledgeFiles();

  if (!terms.length || !files.length) {
    return null;
  }

  const ranked = files
    .map((file) => {
      let score = terms.reduce((total, term) => {
        return total + (file.normalized.includes(term) ? 1 : 0);
      }, 0);

      const fileName = normalizeText(file.file);
      const title = normalizeText(file.title);
      terms.forEach((term) => {
        if (fileName.includes(term)) score += 4;
        if (title.includes(term)) score += 3;
      });

      if (normalizedQuestion.includes("what is skillscan") && file.file.includes("overview")) score += 10;
      if (normalizedQuestion.includes("run") && file.file.includes("how-to-run")) score += 10;
      if (normalizedQuestion.includes("api") && file.file.includes("backend-api")) score += 10;
      if (normalizedQuestion.includes("scoring") && file.file.includes("scoring")) score += 10;
      if (normalizedQuestion.includes("score") && file.file.includes("scoring")) score += 10;
      if (normalizedQuestion.includes("feature") && file.file.includes("features")) score += 10;
      if (normalizedQuestion.includes("forgot") && file.file.includes("troubleshooting")) score += 8;
      if (normalizedQuestion.includes("voice") && file.file.includes("troubleshooting")) score += 8;
      if (normalizedQuestion.includes("backend not working") && file.file.includes("troubleshooting")) score += 10;

      return { ...file, score };
    })
    .filter((file) => file.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) {
    return null;
  }

  const best = ranked[0];
  const lines = best.content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  const matchingLines = lines.filter((line) => {
    const normalizedLine = normalizeText(line);
    return terms.some((term) => normalizedLine.includes(term));
  });
  const answerLines = (matchingLines.length ? matchingLines : lines).slice(0, 6);

  return {
    source: best.title,
    answer: `${answerLines.join(" ")} Source: ${best.title}.`
  };
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function serveFile(res, filePath) {
  const normalizedPath = path.normalize(filePath);

  if (!normalizedPath.startsWith(rootDir)) {
    sendJson(res, 403, { message: "Forbidden" });
    return;
  }

  fs.readFile(normalizedPath, (error, data) => {
    if (error) {
      sendJson(res, 404, { message: "File not found" });
      return;
    }

    res.writeHead(200, {
      "Content-Type": contentTypes[path.extname(normalizedPath)] || "application/octet-stream"
    });
    res.end(data);
  });
}

function getTopLanguages(repos) {
  const counts = {};
  repos.forEach((repo) => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language]) => language);
}

function buildReport(profile, repos, payload) {
  const languages = getTopLanguages(repos);
  const publicRepos = profile.public_repos || 0;
  const followers = profile.followers || 0;
  const publicGists = profile.public_gists || 0;
  const hasBasics = Boolean(profile.name && profile.bio);
  const hasRecentWork = repos.some((repo) => Date.now() - new Date(repo.pushed_at).getTime() < 1000 * 60 * 60 * 24 * 90);
  const score = Math.min(100, Math.round(
    15 +
    Math.min(publicRepos * 3, 35) +
    Math.min(followers * 2, 20) +
    Math.min(publicGists * 2, 10) +
    (hasBasics ? 15 : 6) +
    (payload.linkedin ? 10 : 4) +
    (hasRecentWork ? 10 : 2) +
    Math.min(languages.length * 3, 10)
  ));

  const fraudFlags = [];
  if (!profile.name) fraudFlags.push("Missing real name");
  if (!profile.bio) fraudFlags.push("Missing GitHub bio");
  if (!publicRepos) fraudFlags.push("No public repositories");
  if (!hasRecentWork) fraudFlags.push("No recent public GitHub activity");

  const career = publicRepos >= 20
    ? "Full Stack Developer"
    : publicRepos >= 8
      ? "Frontend or Backend Developer"
      : "Junior Developer";

  const careerMatches = [
    { role: payload.targetRole || career, match: Math.min(96, score + 4), reason: "closest to selected target role" },
    { role: "Frontend Developer", match: Math.min(92, score + (languages.includes("JavaScript") ? 3 : -5)), reason: "UI and project presentation potential" },
    { role: "Backend Developer", match: Math.max(55, score - 4), reason: "API and database readiness track" }
  ].sort((a, b) => b.match - a.match);

  return {
    github: profile.login,
    linkedin: payload.linkedin || "",
    name: profile.name || profile.login,
    avatarUrl: profile.avatar_url,
    repositories: publicRepos,
    followers,
    following: profile.following || 0,
    publicGists,
    career,
    score,
    codeQuality: score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Average" : "Needs improvement",
    languages,
    skillLevels: [
      Math.min(100, score + 6),
      Math.min(100, score + 2),
      languages.includes("JavaScript") || languages.includes("TypeScript") ? Math.min(100, score + 8) : Math.max(45, score - 10),
      Math.min(100, 50 + publicRepos * 2),
      Math.min(100, score + 4)
    ],
    careerMatches,
    learningPlan: [
      { title: "Week 1", focus: "Upgrade GitHub profile, pinned projects, README quality, and deployment links" },
      { title: "Week 2", focus: score >= 85 ? "Prepare system design notes and advanced interview stories" : "Practice DSA arrays, strings, hashing, recursion, and sorting" },
      { title: "Week 3", focus: "Build one production-style full-stack project with auth, database, and API docs" }
    ],
    targetRole: payload.targetRole || "Full Stack Developer",
    experience: payload.experience || "Fresher",
    recommendation: score >= 80
      ? "Strong profile. Add production case studies and system design notes for senior roles."
      : "Improve DSA practice, backend depth, README quality, and deploy 2-3 complete projects.",
    fraudFlags,
    createdAt: new Date().toISOString()
  };
}

function buildFallbackGithubProfile(username) {
  return {
    login: username,
    name: username.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
    bio: "Software developer building full-stack projects.",
    avatar_url: "https://cdn-icons-png.flaticon.com/512/4712/4712109.png",
    public_repos: 12,
    followers: 18,
    following: 8,
    public_gists: 2
  };
}

function buildFallbackRepos() {
  const now = new Date().toISOString();
  return [
    { language: "JavaScript", pushed_at: now },
    { language: "JavaScript", pushed_at: now },
    { language: "TypeScript", pushed_at: now },
    { language: "CSS", pushed_at: now },
    { language: "Node.js", pushed_at: now }
  ];
}

function fallbackDashboard() {
  return {
    metrics: { aiScore: 87, resumeScore: 92, dsaStrength: 75, projectQuality: 80 },
    skillLevels: [90, 85, 80, 72, 84],
    recommendation: "Analyze a GitHub profile to generate fresh dashboard intelligence.",
    recentProfiles: store.analyses.slice(0, 5),
    riskFlags: [],
    careerMatches: [
      { role: "Full Stack Developer", match: 86, reason: "balanced product engineering track" },
      { role: "Frontend Developer", match: 82, reason: "strong UI and portfolio opportunity" },
      { role: "Backend Developer", match: 74, reason: "needs API and database depth" }
    ],
    learningPlan: [
      { title: "Week 1", focus: "Improve GitHub README and project structure" },
      { title: "Week 2", focus: "Practice DSA arrays, strings, and hashing" },
      { title: "Week 3", focus: "Build one deployed full-stack project" }
    ]
  };
}

async function handleAnalyze(req, res) {
  const payload = await readBody(req);

  if (!payload.github) {
    sendJson(res, 400, { message: "GitHub username is required" });
    return;
  }

  const headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "SkillScan-AI"
  };

  let profile = null;
  let repos = [];

  try {
    const profileResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(payload.github)}`, { headers });

    if (profileResponse.status === 404) {
      sendJson(res, 404, { message: "GitHub profile not found" });
      return;
    }

    if (profileResponse.ok) {
      const reposResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(payload.github)}/repos?sort=updated&per_page=30`, { headers });
      profile = await profileResponse.json();
      repos = reposResponse.ok ? await reposResponse.json() : [];
    }
  } catch (error) {
    profile = null;
  }

  if (!profile) {
    profile = buildFallbackGithubProfile(payload.github);
    repos = buildFallbackRepos();
  }

  const report = buildReport(profile, repos, payload);

  report.id = createId("analysis");
  store.analyses.unshift(report);
  saveStore();
  sendJson(res, 200, report);
}

function handleDashboard(res) {
  if (!store.analyses.length) {
    sendJson(res, 200, fallbackDashboard());
    return;
  }

  const latest = store.analyses[0];
  const recent = store.analyses.slice(0, 5);
  const averageScore = Math.round(recent.reduce((total, item) => total + item.score, 0) / recent.length);

  sendJson(res, 200, {
    metrics: {
      aiScore: averageScore,
      resumeScore: Math.min(100, averageScore + 4),
      dsaStrength: Math.max(45, averageScore - 12),
      projectQuality: Math.min(100, averageScore + 2)
    },
    skillLevels: latest.skillLevels,
    recommendation: latest.recommendation,
    recentProfiles: recent,
    riskFlags: latest.fraudFlags,
    careerMatches: latest.careerMatches,
    learningPlan: latest.learningPlan
  });
}

async function handleSignup(req, res) {
  const payload = await readBody(req);
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "").trim();

  if (!name || !email || password.length < 6) {
    sendJson(res, 400, { message: "Name, valid email, and 6 character password are required" });
    return;
  }

  if (store.users.some((user) => user.email === email)) {
    sendJson(res, 409, { message: "Account already exists" });
    return;
  }

  const user = {
    id: createId("user"),
    name,
    email,
    password,
    role: payload.role || "candidate",
    createdAt: new Date().toISOString()
  };
  const token = createId("session");

  store.users.push(user);
  store.sessions[token] = user.id;
  saveStore();

  sendJson(res, 201, {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
}

async function handleLogin(req, res) {
  const payload = await readBody(req);
  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "").trim();
  const user = store.users.find((item) => item.email === email && item.password === password);

  if (!user) {
    sendJson(res, 401, { message: "Invalid email or password" });
    return;
  }

  const token = createId("session");
  store.sessions[token] = user.id;
  saveStore();

  sendJson(res, 200, {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
}

async function handleForgotPassword(req, res) {
  const payload = await readBody(req);
  const email = String(payload.email || "").trim().toLowerCase();
  const user = store.users.find((item) => item.email === email);

  if (!user) {
    sendJson(res, 404, { message: "No account found with this email" });
    return;
  }

  const resetCode = String(Math.floor(100000 + Math.random() * 900000));
  store.resetCodes[email] = {
    code: resetCode,
    expiresAt: Date.now() + 1000 * 60 * 15
  };
  saveStore();

  sendJson(res, 200, {
    message: "Reset code generated. In production this would be emailed.",
    email,
    resetCode,
    expiresInMinutes: 15
  });
}

async function handleResetPassword(req, res) {
  const payload = await readBody(req);
  const email = String(payload.email || "").trim().toLowerCase();
  const code = String(payload.code || "").trim();
  const newPassword = String(payload.newPassword || "").trim();
  const reset = store.resetCodes[email];
  const user = store.users.find((item) => item.email === email);

  if (!user || !reset || reset.code !== code || reset.expiresAt < Date.now()) {
    sendJson(res, 400, { message: "Invalid or expired reset code" });
    return;
  }

  if (newPassword.length < 6) {
    sendJson(res, 400, { message: "New password must be at least 6 characters" });
    return;
  }

  user.password = newPassword;
  delete store.resetCodes[email];
  saveStore();

  sendJson(res, 200, { message: "Password reset successful. You can login now." });
}

function getAuthUser(req) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const userId = store.sessions[token];
  return store.users.find((user) => user.id === userId) || null;
}

function requireAuth(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    sendJson(res, 401, { message: "Login required" });
    return null;
  }
  return user;
}

async function handleResumeScore(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  const payload = await readBody(req);
  const text = String(payload.resumeText || "");
  const lowerText = text.toLowerCase();
  const checks = [
    { label: "Contact details", pass: lowerText.includes("@") || lowerText.includes("linkedin") },
    { label: "Project impact", pass: lowerText.includes("project") && /\d/.test(text) },
    { label: "Technical stack", pass: ["javascript", "react", "node", "python", "mongodb", "sql"].some((skill) => lowerText.includes(skill)) },
    { label: "Experience summary", pass: lowerText.includes("experience") || lowerText.includes("internship") },
    { label: "Links", pass: lowerText.includes("github") || lowerText.includes("portfolio") }
  ];
  const score = Math.max(35, checks.reduce((total, check) => total + (check.pass ? 18 : 5), 10));
  const result = {
    id: createId("resume"),
    userId: user.id,
    score: Math.min(100, score),
    checks,
    strengths: checks.filter((check) => check.pass).map((check) => check.label),
    improvements: checks.filter((check) => !check.pass).map((check) => `Improve ${check.label.toLowerCase()}`),
    createdAt: new Date().toISOString()
  };

  store.resumes.unshift(result);
  saveStore();
  sendJson(res, 200, result);
}

async function handleProjectReview(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  const payload = await readBody(req);
  const title = String(payload.title || "Untitled Project").trim();
  const description = String(payload.description || "").trim();
  const stack = String(payload.stack || "").trim();
  const hasDeploy = String(payload.liveUrl || "").startsWith("http");
  const hasRepo = String(payload.repoUrl || "").includes("github");
  const score = Math.min(100, 35 + (description.length > 80 ? 20 : 8) + (stack ? 15 : 0) + (hasDeploy ? 15 : 0) + (hasRepo ? 15 : 0));
  const result = {
    id: createId("project"),
    userId: user.id,
    title,
    score,
    verdict: score >= 80 ? "Portfolio-ready" : score >= 60 ? "Promising, needs polish" : "Needs more proof",
    recommendations: [
      hasRepo ? "Keep repository README updated" : "Add a GitHub repository link",
      hasDeploy ? "Add screenshots and usage notes" : "Deploy the project and add a live URL",
      description.length > 80 ? "Convert features into measurable impact points" : "Write a fuller problem, solution, and impact story"
    ],
    createdAt: new Date().toISOString()
  };

  store.projectReviews.unshift(result);
  saveStore();
  sendJson(res, 200, result);
}

async function handleInterview(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  const payload = await readBody(req);
  const role = payload.role || "Full Stack Developer";
  const level = payload.level || "Fresher";
  const questions = [
    `Tell me about a project that proves you are ready for a ${role} role.`,
    "How would you debug a slow API in production?",
    "Explain authentication flow from login to protected API request.",
    "What tradeoffs did you make in your latest project?",
    `For a ${level} candidate, how do you show learning speed and ownership?`
  ];
  const result = {
    id: createId("interview"),
    userId: user.id,
    role,
    level,
    questions,
    rubric: ["Clarity", "Technical depth", "Tradeoff thinking", "Ownership", "Communication"],
    createdAt: new Date().toISOString()
  };

  store.interviews.unshift(result);
  saveStore();
  sendJson(res, 200, result);
}

async function handlePortfolio(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  const payload = await readBody(req);
  const latestAnalysis = store.analyses[0];
  const portfolio = {
    id: createId("portfolio"),
    userId: user.id,
    headline: payload.headline || `${user.name} - ${latestAnalysis ? latestAnalysis.career : "Software Developer"}`,
    summary: payload.summary || "I build reliable web products with clean UX, backend APIs, and measurable project outcomes.",
    skills: payload.skills || (latestAnalysis ? latestAnalysis.languages : ["JavaScript", "Node.js", "MongoDB"]),
    projects: store.projectReviews.slice(0, 3).map((project) => project.title),
    links: {
      github: latestAnalysis ? `https://github.com/${latestAnalysis.github}` : "",
      linkedin: latestAnalysis ? latestAnalysis.linkedin : ""
    },
    createdAt: new Date().toISOString()
  };

  store.portfolios.unshift(portfolio);
  saveStore();
  sendJson(res, 200, portfolio);
}

function handleJobs(res) {
  const latest = store.analyses[0];
  const score = latest ? latest.score : 78;
  const jobs = [
    { title: "Junior Full Stack Developer", company: "NovaHire Labs", match: Math.min(96, score + 8), location: "Remote", reason: "matches project and web stack signals" },
    { title: "Frontend Engineer Intern", company: "PixelStack", match: Math.min(92, score + 4), location: "Bengaluru", reason: "strong UI portfolio path" },
    { title: "Backend Developer Trainee", company: "CloudRoute", match: Math.max(62, score - 7), location: "Hybrid", reason: "API and database growth opportunity" },
    { title: "AI Product Engineering Intern", company: "SkillBridge AI", match: Math.max(58, score - 10), location: "Remote", reason: "good fit after adding AI project proof" }
  ];

  sendJson(res, 200, jobs.sort((a, b) => b.match - a.match));
}

function handleWorkspace(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  sendJson(res, 200, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    latestAnalysis: store.analyses[0] || null,
    analyses: store.analyses.slice(0, 8),
    resumes: store.resumes.filter((item) => item.userId === user.id).slice(0, 5),
    projects: store.projectReviews.filter((item) => item.userId === user.id).slice(0, 5),
    portfolios: store.portfolios.filter((item) => item.userId === user.id).slice(0, 3),
    interviews: store.interviews.filter((item) => item.userId === user.id).slice(0, 3),
    chats: store.chats.filter((item) => item.userId === user.id).slice(0, 20)
  });
}

function buildAssistantReply(message) {
  const text = String(message || "").toLowerCase();
  const latest = store.analyses[0];
  const latestResume = store.resumes[0];
  const latestProject = store.projectReviews[0];
  const knowledge = findKnowledgeAnswer(message);

  if (knowledge && (
    text.includes("skillscan") ||
    text.includes("run") ||
    text.includes("backend") ||
    text.includes("feature") ||
    text.includes("api") ||
    text.includes("score") ||
    text.includes("forgot") ||
    text.includes("password") ||
    text.includes("voice") ||
    text.includes("what") ||
    text.includes("how") ||
    text.includes("why")
  )) {
    return knowledge.answer;
  }

  if (text.includes("resume")) {
    return latestResume
      ? `Your latest resume score is ${latestResume.score}%. Strong areas: ${latestResume.strengths.join(", ") || "not enough data yet"}. Improve: ${latestResume.improvements.join(", ") || "you are ready to tailor it for jobs"}.`
      : "Paste your resume in the Resume section first. I will score contact clarity, project impact, technical stack, experience summary, and links.";
  }

  if (text.includes("job") || text.includes("career")) {
    return latest
      ? `Based on your latest analysis, you are strongest for ${latest.career}. Your top role match is ${latest.careerMatches[0].role} at ${latest.careerMatches[0].match}%. Next step: improve project proof and tailor your resume to that role.`
      : "Run the GitHub Analyzer first so I can recommend jobs using your profile, languages, score, and project signal.";
  }

  if (text.includes("project") || text.includes("portfolio")) {
    return latestProject
      ? `Your latest project "${latestProject.title}" scored ${latestProject.score}%. Verdict: ${latestProject.verdict}. Next improvement: ${latestProject.recommendations[0]}.`
      : "Add a project in the Project Reviewer. I will check README quality, repo link, live deployment, stack clarity, and impact story.";
  }

  if (text.includes("interview")) {
    return "For interview preparation, focus on one strong project story, authentication flow, debugging slow APIs, tradeoffs, and ownership. Open the Interview section to generate role-specific questions.";
  }

  if (text.includes("github") || text.includes("score")) {
    return latest
      ? `Your latest GitHub analysis score is ${latest.score}%. Languages detected: ${latest.languages.join(", ") || "not enough data"}. Recommendation: ${latest.recommendation}`
      : "Enter a GitHub username in Analyzer. I will review repositories, followers, activity, languages, completeness, career fit, and risk flags.";
  }

  return "I can help with GitHub analysis, resume scoring, interview preparation, job matching, project reviews, and portfolio building. Ask something like: 'How can I improve my resume?' or 'Which job should I target next?'";
}

async function handleChat(req, res) {
  const user = requireAuth(req, res);
  if (!user) return;

  const payload = await readBody(req);
  const message = String(payload.message || "").trim();

  if (!message) {
    sendJson(res, 400, { message: "Chat message is required" });
    return;
  }

  const chat = {
    id: createId("chat"),
    userId: user.id,
    message,
    reply: buildAssistantReply(message),
    createdAt: new Date().toISOString()
  };

  store.chats.unshift(chat);
  saveStore();
  sendJson(res, 200, chat);
}

async function requestHandler(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "OPTIONS") {
      sendJson(res, 200, {});
      return;
    }

    if (url.pathname === "/api/health") {
      sendJson(res, 200, {
        message: "SkillScan AI Backend Running",
        health: "ok",
        app: "/app",
        dashboard: "/dashboard"
      });
      return;
    }

    if (url.pathname === "/api/auth/signup" && req.method === "POST") {
      await handleSignup(req, res);
      return;
    }

    if (url.pathname === "/api/auth/login" && req.method === "POST") {
      await handleLogin(req, res);
      return;
    }

    if (url.pathname === "/api/auth/forgot-password" && req.method === "POST") {
      await handleForgotPassword(req, res);
      return;
    }

    if (url.pathname === "/api/auth/reset-password" && req.method === "POST") {
      await handleResetPassword(req, res);
      return;
    }

    if (url.pathname === "/api/workspace" && req.method === "GET") {
      handleWorkspace(req, res);
      return;
    }

    if (url.pathname === "/api/analyze" && req.method === "POST") {
      await handleAnalyze(req, res);
      return;
    }

    if (url.pathname === "/api/dashboard" && req.method === "GET") {
      handleDashboard(res);
      return;
    }

    if (url.pathname === "/api/resume/upload" && req.method === "POST") {
      sendJson(res, 200, {
        resumeScore: 82,
        strengths: ["Clear technical stack", "Project experience", "Readable structure"],
        improvements: ["Add measurable impact", "Add deployed project links", "Tighten summary section"]
      });
      return;
    }

    if (url.pathname === "/api/resume/score" && req.method === "POST") {
      await handleResumeScore(req, res);
      return;
    }

    if (url.pathname === "/api/project-review" && req.method === "POST") {
      await handleProjectReview(req, res);
      return;
    }

    if (url.pathname === "/api/interview" && req.method === "POST") {
      await handleInterview(req, res);
      return;
    }

    if (url.pathname === "/api/portfolio" && req.method === "POST") {
      await handlePortfolio(req, res);
      return;
    }

    if (url.pathname === "/api/jobs" && req.method === "GET") {
      handleJobs(res);
      return;
    }

    if (url.pathname === "/api/chat" && req.method === "POST") {
      await handleChat(req, res);
      return;
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      serveFile(res, path.join(rootDir, "index.html"));
      return;
    }

    if (url.pathname === "/dashboard" || url.pathname === "/dashboard.html") {
      serveFile(res, path.join(rootDir, "dashboard.html"));
      return;
    }

    if (url.pathname === "/app" || url.pathname === "/app.html") {
      serveFile(res, path.join(rootDir, "app.html"));
      return;
    }

    serveFile(res, path.join(rootDir, decodeURIComponent(url.pathname)));
  } catch (error) {
    sendJson(res, 500, { message: error.message || "Server error" });
  }
}

function startServer(port) {
  const server = http.createServer(requestHandler);

  server.once("error", (error) => {
    if (error.code === "EADDRINUSE") {
      startServer(port + 1);
      return;
    }

    throw error;
  });

  server.listen(port, () => {
    const appUrl = `http://localhost:${port}/app`;
    fs.writeFileSync(path.join(__dirname, "current-port.txt"), String(port));
    console.log("");
    console.log("SkillScan AI backend is working.");
    console.log(`Open app: ${appUrl}`);
    console.log(`Health: http://localhost:${port}/api/health`);
    console.log("");
  });
}

startServer(preferredPort);
