const mongoose = require("mongoose");

const AnalysisSchema = new mongoose.Schema(
  {
    github: {
      type: String,
      required: true,
      trim: true
    },
    linkedin: {
      type: String,
      trim: true
    },
    name: String,
    avatarUrl: String,
    repositories: Number,
    followers: Number,
    following: Number,
    publicGists: Number,
    career: String,
    score: Number,
    codeQuality: String,
    recommendation: String,
    fraudFlags: [String],
    careerMatches: [
      {
        role: String,
        match: Number,
        reason: String
      }
    ],
    learningPlan: [
      {
        title: String,
        focus: String
      }
    ],
    skillLevels: [Number],
    languages: [String],
    targetRole: String,
    experience: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Analysis", AnalysisSchema);
