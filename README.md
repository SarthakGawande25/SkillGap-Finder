# SkillGap Radar

An educational resume & learning-path platform built with **React**, **Vite**, **Tailwind CSS**, **Lucide React**, **Recharts**, and **PDF.js**.

**Live App:** https://skillgap-radar-699784577448.asia-south1.run.app

## Highlights

- **Database-Ready Clean State**: All pre-seeded statistical/sample data has been removed. Persistence is isolated behind [`src/utils/storageAdapter.js`](src/utils/storageAdapter.js) so you can attach Firestore, Supabase, PostgreSQL, or any REST API in one file.
- **Educational Design & Imagery**: Calm academic light-neutral palette (`#F8FAF8`, `#4A7C59` sage accents) layered with bespoke sunlit library, study-desk, and university courtyard photography.
- **Trusted Educational Websites (`Resources`)**: Curated directory of 12 real free learning platforms including **MIT OpenCourseWare**, **Harvard CS50**, **Khan Academy**, **freeCodeCamp**, **The Odin Project**, **MDN Web Docs**, **roadmap.sh**, **W3Schools**, **GeeksforGeeks**, **Kaggle Learn**, **Coursera**, and **PortSwigger Web Security Academy**.
- **Resume Upload & Custom JD Analyzer (`Analyze`)**: Drag-and-drop PDF parsing via `pdfjs-dist` (locally bundled worker), `.txt`/`.md` upload, direct text paste, 8 built-in learning tracks, and dynamic custom Job Description skill extraction.
- **Interactive Roadmap (`Roadmap`)**: Three-phase curriculum guide with verified free resource links, completion checkboxes, personal study notes, and 2 role-tailored portfolio mini-projects.
- **Progress & Export (`Progress`)**: Empty database-ready KPIs, trend chart, scan history table, and one-click **Markdown (`.md`)** export + **Print View**.

## Getting Started

```bash
npm install
npm run dev
```

Build, lint, and run the production static server:

```bash
npm run lint
npm run build
npm start
```

## Project Structure

```text
server.mjs                   # Zero-dependency Node.js static server (Cloud Run / production)
src/
├── assets/                  # Sunlit library, study desk & campus courtyard imagery
├── data/roles.js            # 8 role tracks, skill library & 12 educational platform links
├── utils/
│   ├── analyzer.js          # PDF/text extraction, skill matcher, scoring & report export
│   └── storageAdapter.js    # Clean DB-ready persistence adapter (swap for your new DB)
├── components/
│   ├── Navbar.jsx           # Sticky nav (Dashboard, Analyze, Roadmap, Resources, Progress)
│   ├── RadarView.jsx        # Educational hero, DB-ready overview, RadarChart & curriculum
│   ├── AnalyzeView.jsx      # Dropzone, tracks, custom JD extractor & live preview
│   ├── RoadmapView.jsx      # Phased study syllabus, notes & portfolio mini-projects
│   ├── ResourcesView.jsx    # Searchable directory of 12 real educational websites
│   └── ProgressView.jsx     # Trend chart, scan history & Markdown/Print export
├── App.jsx                  # State wiring, fixed subtle study background & footer links
└── index.css                # Tailwind v4 design tokens, frosted cards & print styles
```
