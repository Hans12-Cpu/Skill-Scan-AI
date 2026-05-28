# SkillScan AI Complete FAQ Answers

## General Questions

Question: What is SkillScan AI?
Answer: SkillScan AI is an AI-powered hiring and career intelligence app. It helps candidates analyze GitHub, score resumes, review projects, generate interview questions, match jobs, build portfolios, and ask career questions through an AI assistant.

Question: Who can use SkillScan AI?
Answer: SkillScan AI can be used by students, freshers, job seekers, developers, bootcamps, colleges, mentors, and recruiters who want career readiness insights.

Question: Is this a complete production app?
Answer: This is a working MVP starter app. It has frontend pages, backend APIs, local data storage, authentication, forgot password, dashboard, AI assistant, voice controls, and scoring logic. For production, add a real database, secure password hashing, real email reset, cloud deployment, and real AI model integration.

Question: Where is the main app?
Answer: The main app is `app.html`, served through the backend at `/app`. Open it using `http://localhost:5050/app` or the port shown in the terminal.

Question: What features are included?
Answer: SkillScan AI includes login, signup, forgot password, GitHub analyzer, resume scoring, interview simulator, project reviewer, job matching, portfolio builder, analytics dashboard, AI chat assistant, voice input, voice reply, local knowledge answers, and backend APIs.

Question: Why should I not open app.html directly?
Answer: If you open `app.html` directly with `file://`, backend APIs may not work correctly. Use the localhost URL from the running backend.

## Running And Backend Questions

Question: How do I run the backend?
Answer: Open terminal in `Skillscan Ai/backend` and run `npm run dev`. You can also double-click `run-website.bat` from the `Skillscan Ai` folder.

Question: What command should I run?
Answer: Run `cd "C:\Users\LENOVO\Documents\New project\Skillscan Ai\backend"` and then run `npm run dev`.

Question: What if npm install does not work?
Answer: The working backend uses only Node built-in modules in `server-lite.js`, so it can run without installing packages. `npm run dev` runs `node server-lite.js`.

Question: Which backend file is working?
Answer: The working no-install backend is `backend/server-lite.js`. The Express/MongoDB starter is `backend/server.js`.

Question: Backend not working, what should I check?
Answer: Check that the backend terminal is running, use the localhost URL, visit `/api/health`, and check the actual port shown in terminal. If 5050 is busy, the server tries 5051, 5052, or the next available port.

Question: What is the health check URL?
Answer: The health check is `http://localhost:5050/api/health`, unless the backend started on another port.

Question: Why did the app open on 5051 or 5052?
Answer: Port 5050 was already busy. The backend automatically chooses the next available port.

## Login And Password Questions

Question: What is the demo login?
Answer: Email is `demo@skillscan.ai` and password is `demo123`.

Question: How does signup work?
Answer: Signup creates a local user in `backend/data-store.json`. It stores name, email, password, role, and created date.

Question: How does login work?
Answer: Login checks the local user list, creates a session token, stores it in the backend, and the browser stores the token in localStorage.

Question: How does forgot password work?
Answer: The Forgot tab asks for email, generates a 6 digit reset code, shows it on screen, and lets the user set a new password with that code.

Question: Why is reset code shown on screen?
Answer: This is a local MVP. In production, the reset code should be emailed using a real email service.

Question: Is password storage secure?
Answer: In this starter app, passwords are stored plainly in local JSON for learning. In production, use bcrypt password hashing and a real database.

## AI Assistant And Voice Questions

Question: What can the AI Assistant answer?
Answer: It can answer questions about the app, backend, APIs, features, scoring, troubleshooting, GitHub analysis, resume scoring, interview prep, project review, jobs, portfolio, forgot password, and voice controls.

Question: Where does the assistant get answers?
Answer: The assistant uses rule-based app context and local Markdown knowledge files in `backend/knowledge`.

Question: Is the assistant using Gemini or OpenAI?
Answer: Not yet. It is a local knowledge-based assistant. You can later connect Gemini, OpenAI, or another AI API.

Question: How does voice input work?
Answer: Voice input uses the browser Web Speech API. Click the microphone button, allow microphone permission, speak your question, and the transcript is sent to chat.

Question: Why is voice not working?
Answer: Voice recognition depends on browser support. Use Chrome or Edge, allow microphone access, and open the app through localhost instead of file URL.

Question: How does voice reply work?
Answer: Voice reply uses browser speech synthesis. Turn on `Voice reply` and the assistant will speak answers aloud.

Question: Can I ask questions in Hindi?
Answer: The current assistant can understand many simple English/Hinglish questions if they include keywords like backend, resume, job, project, password, voice, or score. For full Hindi support, add Hindi knowledge entries or connect a real AI model.

## GitHub Analyzer Questions

Question: What does GitHub Analyzer check?
Answer: It checks public repositories, followers, public gists, profile name, bio, LinkedIn presence, recent activity, detected languages, career fit, risk flags, and learning plan.

Question: What happens if GitHub API fails?
Answer: The backend creates a fallback demo profile so the app still works for presentation and testing.

Question: Why does GitHub score change?
Answer: The score depends on repository count, followers, gists, profile completeness, LinkedIn, recent activity, and language diversity.

Question: What are risk flags?
Answer: Risk flags highlight missing name, missing bio, no public repositories, or no recent public GitHub activity.

Question: What career suggestions are generated?
Answer: The app suggests roles like Full Stack Developer, Frontend Developer, Backend Developer, AI Engineer, or Data Analyst depending on profile and selected target role.

## Resume Questions

Question: How does resume scoring work?
Answer: Resume scoring checks contact details, measurable project impact, technical stack, experience summary, and GitHub or portfolio links.

Question: What should I add to my resume?
Answer: Add email, GitHub, LinkedIn, portfolio, measurable project outcomes, technologies used, internship or experience details, and deployed project links.

Question: Why is my resume score low?
Answer: It may be missing project impact, numbers, technical keywords, experience summary, or portfolio links.

Question: How can I improve resume score?
Answer: Add project names, numbers, tech stack, GitHub links, deployed links, internship details, and a short clear summary.

## Interview Questions

Question: What does Interview Simulator do?
Answer: It generates role-based interview questions for your selected role and level.

Question: What interview topics are included?
Answer: It covers project explanation, debugging, authentication, tradeoffs, ownership, communication, and role readiness.

Question: How should I prepare for interview?
Answer: Prepare one strong project story, explain technical decisions, practice API/debugging questions, and describe tradeoffs clearly.

## Project Reviewer Questions

Question: What does Project Reviewer check?
Answer: It checks project title, description, tech stack, GitHub repository link, live URL, deployment readiness, and impact story.

Question: How can I improve project score?
Answer: Add a clear README, GitHub link, live deployment, screenshots, tech stack, problem statement, features, and measurable impact.

Question: What does portfolio-ready mean?
Answer: It means the project has enough detail, repo proof, deployment, and explanation to be shown to recruiters.

## Job Matching Questions

Question: How does job matching work?
Answer: Job matching uses latest analysis score and profile signals to rank possible roles and companies.

Question: Which job should I target?
Answer: Run GitHub Analyzer first. The assistant will use the latest career match and score to suggest the strongest target role.

Question: Are these real job listings?
Answer: Current job matches are demo recommendations. Production can connect real job APIs.

## Portfolio Questions

Question: What does Portfolio Builder do?
Answer: It creates a portfolio draft using your latest GitHub analysis, detected skills, reviewed projects, GitHub link, LinkedIn link, and summary.

Question: How can I improve my portfolio?
Answer: Add 2 to 3 strong projects, live links, GitHub repos, screenshots, problem statements, tech stack, and impact bullets.

Question: What should a developer portfolio include?
Answer: It should include headline, summary, skills, projects, live demos, GitHub links, LinkedIn, contact details, and resume link.

## Deployment Questions

Question: How can I deploy frontend?
Answer: Deploy static frontend to Vercel or Netlify.

Question: How can I deploy backend?
Answer: Deploy backend to Render, Railway, or another Node hosting service.

Question: What database should I use in production?
Answer: Use MongoDB Atlas for production instead of local JSON storage.

Question: What should I improve before production?
Answer: Add secure auth, bcrypt password hashing, JWT, MongoDB Atlas, real email reset, input validation, rate limits, real AI API, and deployment environment variables.

## File Questions

Question: Where is frontend code?
Answer: Frontend files are `index.html`, `dashboard.html`, `app.html`, `style.css`, `dashboard.css`, `app.css`, `script.js`, `dashboard.js`, and `app.js`.

Question: Where is backend code?
Answer: Backend code is in the `backend` folder. The working backend is `backend/server-lite.js`.

Question: Where are answer files?
Answer: Answer files are Markdown files inside `backend/knowledge`.

Question: Where is local data stored?
Answer: Local app data is stored in `backend/data-store.json`, which is created automatically when the backend runs.
