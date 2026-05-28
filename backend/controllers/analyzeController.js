const axios = require("axios");
const Analysis = require("../models/Analysis");

function getTopLanguages(repos) {
  const counts = repos.reduce((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language]) => language);
}

function buildCareerMatches(score, repos, languages, targetRole) {
  const hasJavaScript = languages.includes("JavaScript") || languages.includes("TypeScript");
  const hasPython = languages.includes("Python");
  const hasBackendSignal = languages.some((language) => ["JavaScript", "TypeScript", "Python", "Java", "Go"].includes(language));

  const matches = [
    {
      role: targetRole || "Full Stack Developer",
      match: Math.min(96, score + 4),
      reason: "closest to selected target role"
    },
    {
      role: hasJavaScript ? "Frontend Developer" : "Web Developer",
      match: Math.min(92, score + (hasJavaScript ? 2 : -6)),
      reason: hasJavaScript ? "JavaScript project signal detected" : "web fundamentals can be improved"
    },
    {
      role: hasPython ? "AI / Data Engineer" : "Backend Developer",
      match: Math.max(55, score + (hasBackendSignal ? -3 : -10)),
      reason: repos >= 10 ? "enough public work to build deeper specialization" : "needs more backend proof-of-work"
    }
  ];

  return matches.sort((a, b) => b.match - a.match);
}

function buildLearningPlan(score, languages, experience) {
  const plan = [
    {
      title: "Week 1",
      focus: "Upgrade GitHub profile, pinned projects, README quality, and deployment links"
    },
    {
      title: "Week 2",
      focus: "Practice DSA patterns: arrays, strings, hashing, recursion, and sorting"
    },
    {
      title: "Week 3",
      focus: "Build one production-style full-stack project with auth, database, and API docs"
    }
  ];

  if (score >= 85) {
    plan[1].focus = "Prepare system design notes, architecture diagrams, and advanced interview stories";
  }

  if (languages.includes("Python")) {
    plan[2].focus = "Add an AI or data project with clean notebook-to-API presentation";
  }

  if (experience && experience.includes("3+")) {
    plan[0].focus = "Rewrite portfolio around impact, ownership, scalability, and leadership signals";
  }

  return plan;
}

function buildSkillLevels(score, repos, languages) {
  return [
    Math.min(100, score + 6),
    Math.min(100, score + 2),
    languages.includes("JavaScript") || languages.includes("TypeScript") ? Math.min(100, score + 8) : Math.max(45, score - 10),
    Math.min(100, 50 + repos * 2),
    Math.min(100, score + 4)
  ];
}

function buildAiReport(githubData, reposData, payload) {
  const { linkedin = "", targetRole = "Full Stack Developer", experience = "Fresher" } = payload;
  const repos = githubData.public_repos || 0;
  const followers = githubData.followers || 0;
  const publicGists = githubData.public_gists || 0;
  const hasProfileBasics = Boolean(githubData.name && githubData.bio);
  const languages = getTopLanguages(reposData);
  const hasRecentWork = reposData.some((repo) => {
    const pushedAt = new Date(repo.pushed_at).getTime();
    const ninetyDays = 1000 * 60 * 60 * 24 * 90;
    return Date.now() - pushedAt < ninetyDays;
  });

  const repoScore = Math.min(repos * 3, 35);
  const followerScore = Math.min(followers * 2, 20);
  const gistScore = Math.min(publicGists * 2, 10);
  const profileScore = hasProfileBasics ? 15 : 6;
  const linkedinScore = linkedin ? 10 : 4;
  const activityScore = hasRecentWork ? 10 : 2;
  const languageScore = Math.min(languages.length * 3, 10);
  const score = Math.min(100, Math.round(15 + repoScore + followerScore + gistScore + profileScore + linkedinScore + activityScore + languageScore));

  const career = repos >= 20
    ? "Full Stack Developer"
    : repos >= 8
      ? "Frontend or Backend Developer"
      : "Junior Developer";

  const codeQuality = score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Average" : "Needs improvement";
  const fraudFlags = [];

  if (!githubData.name) fraudFlags.push("Missing real name");
  if (repos === 0) fraudFlags.push("No public repositories");
  if (!githubData.bio) fraudFlags.push("Missing GitHub bio");
  if (!hasRecentWork) fraudFlags.push("No recent public GitHub activity");

  const careerMatches = buildCareerMatches(score, repos, languages, targetRole);
  const learningPlan = buildLearningPlan(score, languages, experience);
  const skillLevels = buildSkillLevels(score, repos, languages);

  return {
    github: githubData.login,
    linkedin,
    name: githubData.name || githubData.login,
    avatarUrl: githubData.avatar_url,
    repositories: repos,
    followers,
    following: githubData.following || 0,
    publicGists,
    career,
    score,
    codeQuality,
    languages,
    skillLevels,
    careerMatches,
    learningPlan,
    targetRole,
    experience,
    recommendation: score >= 80
      ? "Strong profile. Add production case studies and system design notes for senior roles."
      : "Improve DSA practice, backend depth, README quality, and deploy 2-3 complete projects.",
    fraudFlags
  };
}

async function analyzeGithubProfile(req, res, next) {
  const { github } = req.body;

  if (!github) {
    return res.status(400).json({ message: "GitHub username is required" });
  }

  try {
    const headers = {
      "Accept": "application/vnd.github+json",
      "User-Agent": "SkillScan-AI"
    };

    const [githubResponse, reposResponse] = await Promise.all([
      axios.get(`https://api.github.com/users/${encodeURIComponent(github)}`, { headers }),
      axios.get(`https://api.github.com/users/${encodeURIComponent(github)}/repos?sort=updated&per_page=30`, { headers })
    ]);

    const report = buildAiReport(githubResponse.data, reposResponse.data, req.body);

    try {
      await Analysis.create(report);
    } catch (dbError) {
      console.log("Analysis not saved:", dbError.message);
    }

    return res.json(report);
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ message: "GitHub profile not found" });
    }

    return next(error);
  }
}

module.exports = {
  analyzeGithubProfile
};
