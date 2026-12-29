# SkillGap Radar

A client-side resume & role readiness analyzer built with **React**, **Vite**, **Tailwind CSS**, **Lucide React**, **Recharts**, and **PDF.js**. Everything runs locally in the browser with `localStorage` persistence—zero backend setup, API keys, or CORS errors.

**Live App:** https://skillgap-radar-699784577448.asia-south1.run.app

## Features

- **Resume Upload & Skill Extraction (`Analyze`)**
  - Drag-and-drop **PDF** parsing via `pdfjs-dist` (locally bundled worker), `.txt`/`.md` upload, or direct text paste with graceful error handling.
  - Built-in **8-role internship taxonomy** (`src/data/roles.js`), each with 13–15 weighted technical skills across *Core Languages*, *Frameworks & Tools*, *CS Fundamentals*, and *System/Workflow*, plus 2 verified free learning links per skill and 2 tailored portfolio mini-projects:
    - Frontend Engineer Intern
    - Backend Engineer Intern
    - Full-Stack Web Developer
    - Data Science & ML Intern
    - Cloud & DevOps Intern
    - Java Software Engineer Intern
    - C++ / Systems Programming Intern
    - Cybersecurity Analyst Intern
  - **Custom Job Description** mode to dynamically extract required skills and compare them against your resume.
  - Synonym normalization (`reactjs` → React, `postgres` → PostgreSQL, `dsa` → Data Structures & Algorithms, `oop` → OOP, etc.) and one-click **Load Sample Resume**.
- **SkillGap Radar Dashboard (`Dashboard`)**
  - Weighted **Match Score** hero ring with `Matched`, `Partial`, and `Missing` counts and estimated remaining learning hours.
  - Interactive **Recharts RadarChart** comparing your current level vs. role requirement across all 4 categories.
  - Filterable skills breakdown with live **Mark as Learned** and **In Progress** toggles.
- **Interactive Learning Roadmap (`Roadmap`)**
  - Auto-generated 3-phase plan (`Phase 1: Critical Gaps`, `Phase 2: High-Impact Skills`, `Phase 3: Polish & Projects`) based on detected gaps.
  - Completion checkboxes, persistent personal notes, verified free resource links, and 2 role-tailored portfolio mini-projects.
- **Progress Tracker Over Time (`Progress`)**
  - Timestamped snapshots and skill completion events stored in `localStorage`.
  - **Recharts AreaChart** readiness trend, **Scan History** table with score deltas, role switching, and one-click **Markdown (`.md`)** export + **Print View**.

## Getting Started

```bash
npm install
npm run dev
```

Build, lint, and run production static server:

```bash
npm run lint
npm run build
npm start
```

## Project Structure

```text
server.mjs                   # Zero-dependency Node.js static server (Cloud Run / production)
src/
├── data/roles.js            # Role taxonomy, skill library, synonyms, resources & sample resume
├── utils/analyzer.js        # PDF/text extraction, skill matcher, scoring & report generator
├── components/
│   ├── Navbar.jsx           # Sticky navigation, active role indicator & readiness pill
│   ├── RadarView.jsx        # Dashboard with match ring, RadarChart & interactive skill cards
│   ├── AnalyzeView.jsx      # Dropzone, role library, custom JD extractor & live preview
│   ├── RoadmapView.jsx      # Phased learning roadmap, notes & portfolio mini-projects
│   └── ProgressView.jsx     # Trend AreaChart, scan history table & Markdown/Print export
├── App.jsx                  # State management with localStorage persistence & view routing
└── index.css                # Tailwind v4 design tokens & print styles
```
