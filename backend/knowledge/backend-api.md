# Backend API Guide

SkillScan AI backend routes:

- `GET /api/health` checks if the backend is running.
- `POST /api/auth/signup` creates an account.
- `POST /api/auth/login` logs in a user.
- `POST /api/auth/forgot-password` creates a local reset code.
- `POST /api/auth/reset-password` changes the password using the reset code.
- `GET /api/workspace` returns user dashboard data.
- `POST /api/analyze` analyzes a GitHub profile.
- `GET /api/dashboard` returns analytics data.
- `POST /api/resume/score` scores pasted resume text.
- `POST /api/interview` generates interview questions.
- `POST /api/project-review` scores a project.
- `POST /api/portfolio` builds a portfolio draft.
- `GET /api/jobs` returns job matches.
- `POST /api/chat` answers questions using app logic and local knowledge files.

The no-install backend file is `backend/server-lite.js`.

The Express/MongoDB starter backend file is `backend/server.js`.
