const express = require("express");
const { analyzeGithubProfile } = require("../controllers/analyzeController");

const router = express.Router();

router.post("/", analyzeGithubProfile);

module.exports = router;
