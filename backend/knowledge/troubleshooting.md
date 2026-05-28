# Troubleshooting

Backend not working:

- Make sure you are using `http://localhost:5050/app`, not `file:///.../app.html`.
- Start backend with `run-website.bat` or `npm run dev` inside the backend folder.
- If 5050 is busy, check the terminal for the actual port. The backend may use 5051, 5052, or the next available port.
- Check `http://localhost:5050/api/health`.

Login not working:

- Use demo email `demo@skillscan.ai`.
- Use demo password `demo123`.
- If password was changed with forgot password, use the new password.

Forgot password:

- Open the Forgot tab on the login card.
- Enter email.
- Click Get reset code.
- The local starter app shows the reset code on screen instead of sending email.

Voice not working:

- Use Chrome or Edge.
- Allow microphone permission.
- Voice recognition may not work from file URLs. Use localhost.
- Voice reply requires browser speech synthesis support.
