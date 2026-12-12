<div align="center">

# 🧠 MentoAI – Frontend

**Your AI-Powered Student Companion**

*Learn Better. Prove Your Skills. Build Your Future.*

A unified student platform for learning, skill development, career exploration, internship discovery, and collaboration.

<br />

![React](https://img.shields.io/badge/React-18-007BA7?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-007BA7?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-0A0A0A?style=for-the-badge&logo=vite&logoColor=00A8E8)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-007BA7?style=for-the-badge&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6-0A0A0A?style=for-the-badge&logo=reactrouter&logoColor=FF4D8D)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animated-0A0A0A?style=for-the-badge&logo=framer&logoColor=FF4D8D)

</div>

---

## 📌 Overview

**MentoAI** is a student-focused web application designed to bring essential academic and career development tools together in one platform.

The frontend provides an interactive and responsive interface through which students can manage their learning journey, showcase their skills, explore career opportunities, and connect with other students.

> ⚠️ **Note:** This frontend currently runs as an interactive UI demonstration using local state and `localStorage` persistence with clearly labeled illustrative mock data. Features that depend on backend APIs, databases, AI models, OCR, or speech recognition require live backend integration.

---

## 🖼️ Preview

### Dashboard
![MentoAI Dashboard](assets/dashboard.png)

### Custom 404 Error Page
![MentoAI 404 Illustration](public/images/mentoai-404.jpg)

---

## ✨ Features

### 📚 1. AI Academic Companion
- Interactive Knowledge Shelf **Material Library** with drag-and-drop upload UI (`PDF`, `DOCX`, `PPTX`, `TXT`), search, and subject filter pills.
- **Study Chat** with clear source vs. general explanation distinction.
- **Study Tools**: Smart Summarizer, Flashcard Generator, Quiz Generator, and Exam Preparation.
- **Concept Explainer** and **Study Planner**.

### 🧭 2. Personalized Learning Assistant
- Learning goal selector with custom goal input.
- Skill self-assessment interface.
- Connected 4-phase learning roadmap with completion tracking.
- Mini project recommendations.

### 🛡️ 3. Verifiable Skill Passport
- Student profile overview, skill categories, and proficiency levels.
- Four explicit verification statuses: **Self-reported**, **Evidence attached**, **Assessment completed**, and **Independently verified**.
- **Add Evidence** modal with drag-and-drop upload and camera capture UI.
- **AI Skill Discovery** demo flow and shareable passport preview.

### 🎯 4. Career Guidance
- Interactive career assessment and career exploration/comparison.
- **Skill Gap Analysis** with Radar Chart benchmarking.
- Connected 5-stage career roadmap.
- Resume/portfolio checklist, mock interview practice, and editorial Role Blueprint insights.

### 💼 5. Internship Matching
- Student internship preferences and eligibility details.
- Search, multi-filter (domain, location, work mode, stipend, duration), and sort controls.
- Match details drawer with matched/missing requirements and eligibility checklist.
- Saved internships and application stage tracking.

### 🤝 6. Smart Team Builder
- 4-step **Create Project** wizard and **Add Existing Project** flow.
- Role status tracking and team composition progress.
- Explainable teammate recommendations and opt-in connection invitations.

### 🏫 7. AI Campus Companion
- Campus question assistant with unverified fallback messaging.
- Facilities, student services, clubs, events, and searchable campus notices.

### 🎙️ 8. Multilingual Voice Assistant
- Simulated voice assistant interface supporting **English**, **Hindi**, and **Odia**.
- Listening state animations, editable transcription, and text-based fallback.

### 🧩 9. Additional Pages
- 🏠 **Landing Page** (`/`) with orbital features carousel and auth modal triggers.
- 📊 **Student Dashboard** (`/dashboard`) with minimal interactive overview metrics, Recharts analytics, activity table, and quick actions.
- 🔔 **Notifications** (`/notifications`) with category tabs, search/sort, three-dot action menus, slide-over detail panel, and empty states.
- ⚙️ **Settings** (`/settings`) with 7 sections, live **Theme**, **Font Size**, and **Accent Color** (`--mento-accent`) controls, and JSON data export.
- 🔐 **Auth & Legal Pages**: Login/Signup modal (local demo mode), Password Reset (`/reset-password`), Contact & Support (`/contact`), Privacy Policy (`/privacy`), Terms of Service (`/terms`), and illustrated **404 Error Page** (`*`).

---

## 📸 Screenshots

Capture and place screenshots in `assets/` to display them here:

| Page | Preview |
|---|---|
| 📊 Dashboard | `assets/dashboard.png` |
| 📚 Academic Companion | `assets/academic-companion.png` |
| 🛡️ Skill Passport | `assets/skill-passport.png` |
| 🎯 Career Guidance | `assets/career-guidance.png` |
| 💼 Internship Matching | `assets/internship-matching.png` |
| 🤝 Team Builder | `assets/team-builder.png` |
| 🔔 Notifications | `assets/notifications.png` |
| ⚙️ Settings | `assets/settings.png` |

Example embed:
```md
![Dashboard](assets/dashboard.png)
```

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| ⚛️ **React** | Frontend UI library |
| 🔷 **TypeScript** | Type safety |
| ⚡ **Vite** | Development server and production bundler |
| 🎨 **Tailwind CSS** | Utility-first styling |
| 🧭 **React Router** (`react-router-dom`) | Client-side routing |
| ✨ **Framer Motion** | Animations and transitions |
| 📈 **Recharts** | Charts and analytics visualizations |
| 🔣 **Lucide React** | Icons |
| 🔔 **Sonner** | Toast notifications |
| 🔧 **Git & GitHub** | Version control |

---

## 🎨 Design System

MentoAI uses a modern, minimal, technology-focused visual identity.

### Color Palette

| Swatch | Color | Hex Code | Usage |
|---|---|---|---|
| ![#0A0A0A](https://via.placeholder.com/14/0A0A0A/0A0A0A.png) | Jet Black | `#0A0A0A` | Primary dark background |
| ![#007BA7](https://via.placeholder.com/14/007BA7/007BA7.png) | Cerulean Blue | `#007BA7` | Primary accent |
| ![#00A8E8](https://via.placeholder.com/14/00A8E8/00A8E8.png) | Bright Cerulean | `#00A8E8` | Secondary accent & highlights |
| ![#FF4D8D](https://via.placeholder.com/14/FF4D8D/FF4D8D.png) | Neon Rose | `#FF4D8D` | Icon accents & important badges |
| ![#111D26](https://via.placeholder.com/14/111D26/111D26.png) | Midnight Cerulean | `#111D26` | Primary pill button surface |

### 🔤 Typography
- **Space Grotesk** — Headings and display metrics
- **IBM Plex Sans** — Body text, navigation, labels, forms, and buttons
- **JetBrains Mono** — Numeric/file metadata and tabular values

### 🧩 UI Principles
- Clean, spacious layouts with responsive sidebar navigation (logo-click collapse on desktop, drawer on mobile).
- Consistent **Light** (soft cool mist `#E9EFF5` / `#F3F6FA`) and **Dark** (`#0A0A0A` / `#0E0F12`) theme support.
- Live customizable accent color and font scaling via **Settings → Appearance**.

---

## 📁 Project Structure

```text
MentoAi/
├── public/
│   └── images/
│       └── mentoai-404.jpg
├── src/
│   ├── components/
│   │   ├── auth/
│   │   ├── companion/
│   │   ├── internships/
│   │   ├── passport/
│   │   ├── teams/
│   │   ├── FeaturesSection.tsx
│   │   ├── FinalCtaSection.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── HowItWorksSection.tsx
│   │   ├── Navbar.tsx
│   │   ├── SkillBridgeLogo.tsx
│   │   └── WhySkillBridgeSection.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   ├── academicCompanionMock.ts
│   │   ├── careerGuidanceMock.ts
│   │   ├── dashboardMock.ts
│   │   ├── internshipMatchingMock.ts
│   │   ├── notificationsMock.ts
│   │   ├── skillPassportMock.ts
│   │   └── teamBuilderMock.ts
│   ├── lib/
│   ├── pages/
│   │   ├── AcademicCompanionPage.tsx
│   │   ├── CareerGuidancePage.tsx
│   │   ├── ContactSupportPage.tsx
│   │   ├── DashboardShellPage.tsx
│   │   ├── InternshipMatchingPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LegalPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   ├── NotificationsPage.tsx
│   │   ├── ResetPasswordPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── SkillPassportPage.tsx
│   │   └── TeamBuilderPage.tsx
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the Repository
```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the Project Folder
```bash
cd MentoAi
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Development Server
```bash
npm run dev
```

Open the local URL displayed in your terminal (usually `http://localhost:5173`).

### 5. Create a Production Build
```bash
npm run build
```

### 6. Preview the Production Build
```bash
npm run preview
```

---

## 🔄 Application Workflow

<div align="center">

**📚 LEARN → 🛠️ BUILD → 🛡️ PROVE → 🤝 CONNECT**

</div>

| Stage | MentoAI Module |
|---|---|
| 📚 **Learn** | AI Academic Companion & Personalized Learning Assistant |
| 🛠️ **Build** | Skill Development & Projects |
| 🛡️ **Prove** | Verifiable Skill Passport |
| 🎯 **Prepare** | Career Guidance & Skill Gap Analysis |
| 💼 **Connect** | Internship Matching |
| 🤝 **Collaborate** | Smart Team Builder |

AI Campus Companion and Multilingual Voice Assistant support students across the entire experience.

---

## 🔮 Future Enhancements

- [ ] Reconnect live Supabase / backend authentication and database persistence
- [ ] Real AI-powered academic assistance, OCR document processing, and skill extraction
- [ ] Live institution-backed skill verification workflows
- [ ] Real-time internship listings and push/email notifications
- [ ] Live speech recognition and multilingual voice responses

---

## 🤝 Contribution

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your implementation with `npm run build`.
5. Submit a pull request.

---

## ℹ️ Project Information

| Detail | Description |
|---|---|
| Project Name | MentoAI |
| Repository | MentoAI Frontend |
| Project Category | AI in Education |
| Development | Hackathon Project |
| Application Type | Responsive Web Application |

## 👥 Team

Add your team members and their responsibilities here.

---

<div align="center">

**🧠 MentoAI**

*One platform. Every step of your student journey.*

</div>
