const Analysis = require("../models/Analysis");

function fallbackDashboard() {
  return {
    metrics: {
      aiScore: 87,
      resumeScore: 92,
      dsaStrength: 75,
      projectQuality: 80
    },
    skillLevels: [90, 85, 80, 72, 84],
    recommendation: "Analyze a GitHub profile to generate fresh dashboard intelligence.",
    recentProfiles: [],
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

async function getDashboard(req, res) {
  try {
    const recentProfiles = await Analysis.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("github score career recommendation fraudFlags careerMatches learningPlan skillLevels createdAt");

    if (!recentProfiles.length) {
      return res.json(fallbackDashboard());
    }

    const averageScore = Math.round(
      recentProfiles.reduce((total, item) => total + (item.score || 0), 0) / recentProfiles.length
    );

    return res.json({
      metrics: {
        aiScore: averageScore,
        resumeScore: Math.min(100, averageScore + 4),
        dsaStrength: Math.max(45, averageScore - 12),
        projectQuality: Math.min(100, averageScore + 2)
      },
      skillLevels: [
        Math.min(100, averageScore + 8),
        Math.min(100, averageScore + 4),
        averageScore,
        Math.max(40, averageScore - 8),
        Math.min(100, averageScore + 2)
      ],
      recommendation: recentProfiles[0].recommendation,
      riskFlags: recentProfiles[0].fraudFlags || [],
      careerMatches: recentProfiles[0].careerMatches && recentProfiles[0].careerMatches.length
        ? recentProfiles[0].careerMatches
        : fallbackDashboard().careerMatches,
      learningPlan: recentProfiles[0].learningPlan && recentProfiles[0].learningPlan.length
        ? recentProfiles[0].learningPlan
        : fallbackDashboard().learningPlan,
      recentProfiles
    });
  } catch (error) {
    return res.json(fallbackDashboard());
  }
}

module.exports = {
  getDashboard
};
