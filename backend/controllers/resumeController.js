function uploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Resume file is required" });
  }

  return res.json({
    fileName: req.file.originalname,
    resumeScore: 82,
    strengths: ["Clear technical stack", "Project experience", "Readable structure"],
    improvements: ["Add measurable impact", "Add deployed project links", "Tighten summary section"]
  });
}

module.exports = {
  uploadResume
};
