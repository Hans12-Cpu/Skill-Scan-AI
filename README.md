# SkillScan AI - Running Website

SkillScan AI is a professional full-stack starter website for AI-powered hiring and career intelligence.

## What Is Included

- Professional landing page
- GitHub profile analyzer
- Candidate intelligence dashboard
- Career match ranking
- Fraud and profile risk flags
- 30-day learning plan
- Resume upload API starter
- Express + MongoDB backend structure
- No-install local website server

## Folder Structure

```text
Skillscan Ai/
├── index.html
├── style.css
├── script.js
├── dashboard.html
├── dashboard.css
├── dashboard.js
├── run-website.bat
├── run-website.ps1
├── assets/
└── backend/
    ├── server-lite.js
    ├── server.js
    ├── package.json
    ├── config/
    ├── controllers/
    ├── models/
    ├── routes/
    └── middleware/
```

## Run Website

Double-click:

```text
run-website.bat
```

Or run in PowerShell:

```powershell
.\run-website.ps1
```

Then open:

```text
http://localhost:5050
```

If port 5000 is busy, the app automatically tries the next port. Check the terminal line that says:

```text
SkillScan AI running at http://localhost:PORT
```

## Open The Working App

```text
http://localhost:5050/app
```

Dashboard:

```text
http://localhost:5050/dashboard
```

Health check:

```text
http://localhost:5050/api/health
```

## Advanced Backend Mode

Use this when Node.js and npm are installed.

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

## API Routes

```text
GET  /api/health
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/forgot-password
POST /api/auth/reset-password
GET  /api/workspace
POST /api/analyze
GET  /api/dashboard
POST /api/resume/upload
POST /api/resume/score
POST /api/interview
POST /api/project-review
POST /api/portfolio
GET  /api/jobs
POST /api/chat
```

## Voice Assistant

Open the app and go to `AI Assistant`.

- Type a question into the chatbox.
- Click the microphone button to speak, if your browser supports speech recognition.
- Turn on `Voice reply` to hear spoken answers.
- Voice works best in Chrome or Edge with microphone permission enabled.

## Mobile App Mode

SkillScan AI is now a mobile-ready PWA.

Run the backend:

```bash
cd "C:\Users\LENOVO\Documents\New project\Skillscan Ai\backend"
npm run dev
```

Open:

```text
http://localhost:5050/app
```

On mobile, open the same app using your laptop IP address:

```text
http://YOUR-LAPTOP-IP:5050/app
```

Then choose `Add to Home Screen` in Chrome/Edge. It will install like an app.

For real APK instructions, read:

```text
mobile-apk-guide.md
```

Demo login:

```text
Email: demo@skillscan.ai
Password: demo123
```

Example analyze body:

```json
{
  "github": "torvalds",
  "linkedin": "https://linkedin.com/in/example",
  "targetRole": "Full Stack Developer",
  "experience": "Fresher"
}
```

## Future Upgrades

- JWT authentication
- OpenAI integration
- Real resume parser
- Coding platform APIs
- Job matching engine
- Portfolio builder
- Recruiter dashboard
- MongoDB Atlas deployment
- Vercel frontend deployment
- Render backend deployment
