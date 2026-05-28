# SkillScan AI Mobile App / APK Guide

You now have a mobile-ready PWA.

## Mobile PWA Mode

Run backend:

```bash
cd "C:\Users\LENOVO\Documents\New project\Skillscan Ai\backend"
npm run dev
```

Open on mobile browser:

```text
http://YOUR-LAPTOP-IP:5050/app
```

Then use browser menu:

```text
Add to Home Screen
```

This installs SkillScan AI like a mobile app.

## APK Mode

To build a real Android APK, use Capacitor later:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init SkillScanAI com.skillscan.ai --web-dir .
npx cap add android
npx cap sync android
npx cap open android
```

Then build APK inside Android Studio.

## Important

APK build requires:

- Node.js and npm
- Android Studio
- Android SDK
- Java JDK

This environment can prepare the project files, but final APK compilation needs Android build tools installed on your machine.
