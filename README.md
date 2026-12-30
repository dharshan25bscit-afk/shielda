# Shielda

- **Application Name:** Shielda
- **Application ID:** `com.shielda.app`

---

## Application Features

- **User Dashboard:** Security score overview, connected device management (`Pause` / `Enable`), and simulated quick scan & lock actions.
- **Awareness Learning:** Daily Awareness Tip card with **Save Tip** bookmarking, category filters (`Phishing`, `Passwords`, `Privacy`, `Devices`), and topic-wise educational cards.
- **Read-Aloud Support:** Built-in Web Speech API (`🔊 Listen`) buttons on daily tips and educational cards.
- **Safety Modules:** Local Password Strength Checker, Online Fraud Red-Flag Checklist, and guides for Phishing, Malware, Social Media, Identity Theft, Online Privacy, and Cyberbullying.
- **Quiz & Scenarios:** Interactive multiple-choice quiz with live scoring, answer explanations, and scenario-based learning.
- **Progress Tracker, Rewards & Certificate:** Tracks completed lessons and quiz performance, awards points and achievement badges, and unlocks a downloadable **Certificate of Completion** (`shielda-certificate.svg`).
- **Searchable Reference Guide:** Instant keyword search and category filtering for cybersecurity terms.
- **Official Reporting Resources:** Verified cybercrime reporting portals by region (`India`, `United States`, `United Kingdom`, `Global`) and an evidence preparation checklist.
- **Cyber Safety Assistant:** Local chat assistant answering common questions on phishing, passwords, scams, Wi-Fi, malware, and reporting.
- **Recent Cybersecurity News & Myths vs. Facts:** Curated security advisories and common myth-busting cards.
- **Bilingual & Theme Support:** Switchable **English / தமிழ் (Tamil)** interface and **Light / Dark** theme persisted in `localStorage`.

---

## End-Users

- **Students & Beginners:** Learning foundational cybersecurity, password hygiene, and scam awareness.
- **Everyday Internet Users & Families:** Practicing safe browsing, social media privacy, and online fraud prevention.
- **Educators & Trainers:** Using structured modules, quizzes, and scenarios for digital safety awareness.

---

## Technical Flow

1. **Web Application Layer (`index.html`):**
   - Built with pure HTML, CSS, and JavaScript (no external runtime dependencies).
   - State, preferences (theme, language), saved tips, completed modules, and quiz scores are persisted locally in the browser via `localStorage`.
   - Audio playback uses the browser's `window.speechSynthesis` API.
2. **Android Wrapper (`android/`):**
   - `MainActivity.java` hosts a full-screen `WebView` with JavaScript and DOM storage (`localStorage`) enabled, loading `file:///android_asset/index.html`.
3. **CI/CD & APK Release (`.github/workflows/build-apk.yml`):**
   - Pushing to `main` triggers GitHub Actions on `ubuntu-latest`.
   - Sets up **Temurin JDK 17** and **Gradle 8.7**, copies web assets (`.html`, `.svg`) into `android/app/src/main/assets/`, runs `gradle -p android assembleDebug`, and publishes `shielda.apk` to **GitHub Releases**.
