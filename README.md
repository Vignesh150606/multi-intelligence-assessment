# Multi-Intelligence Assessment — Phase 1

Local Phase 1 version of https://github.com/sushmidha8/MI.

This repository starts from [sushmidha8/MI_phase1](https://github.com/sushmidha8/MI_phase1).

## Included workflow

1. Register a student account or sign in.
2. Complete the timed, shuffled Spatial, Linguistic and Musical assessments.
3. View all three percentages and the dominant intelligence.
4. Select English or Tamil, then a Tamil Nadu State Board Class 6 Science chapter and topic.
5. Read the selected textbook passage and confirm reading.
6. Complete Test A: **5 MCQs × 1 mark + 4 descriptive questions × 5 marks = 25 marks**.
7. Submit answers and view the Phase 1 completion page.

Phase 1 ends after Test A. Personalized lessons, generated songs, video searches,
Test B and before/after comparison have been removed from this version.

## Run locally on Windows

Requirements: Node.js 22.12 or later (or 20.19+), Python 3.10+, and the six textbook PDFs.
From this folder:

```powershell
npm.cmd ci
python -m pip install -r backend/requirements.txt
npm.cmd run dev
```

Open http://localhost:5173 (or the address printed by Vite).
The account/assessment service runs on port 3001; the textbook/Test A service runs on port 8000.
Keep this terminal open. Press Ctrl+C to stop all three services.
A Python virtual environment is recommended if your existing environment has incompatible dependencies.

## Textbooks and assessment media

All six textbook PDFs have been copied from the existing local Downloads folder into `books/`.
The expected filenames are listed in `books/README.md`. PDFs are ignored by Git;
include `books/` when copying this local project to another computer.

Spatial videos are in `public/` so they are available in both development and production.
Musical assessment audio is in `public/musical/`; it does not need generated-song models or music setup.

## Scoring and saved data

Spatial offers three independent sets of five videos and 15 questions. The original [science set](reference/spatial-original.md) has 65 minutes to allow for 49 minutes of footage. The 3D models and picture puzzles have 45 minutes each. Every set has 30 available points. The profile averages the latest percentage for each completed set. Earlier scores with saved answer IDs count towards their original set until it is retaken. Apply the additive 0002_spatial_sets.sql migration before deploying the updated Worker.

The ten generated MP4 files are checked in. To regenerate them, install Chrome and FFmpeg with libx264, then run `npm run render:spatial` from the project root. The renderer uses Three.js for 3D transforms and Playwright for canvas capture. The cube uses the Segoe UI Symbol font on Windows.
Each Musical question retains its original weight of 1 (20 questions).
Each percentage is `round(earned weighted marks / maximum weighted marks × 100)`.
Spatial contains 5 video blocks and 15 questions; Linguistic contains 25 questions.
The timer limits are listed per spatial set and are 30 minutes each for Linguistic,
Musical and Test A. Existing assessment departure/clipboard rules are retained.

The original demo account form stores accounts in this browser's local storage.
Assessments, topic sessions, Test A papers and submitted answers are stored in `backend/app.db`.
The current signed-in student and reading confirmation persist for the browser tab session.
Sign-out clears that session. Use this as a local project demonstration; the inherited
browser account storage is not a production authentication system.

Test A records the baseline submission without showing answer keys or starting further lessons.
Generation works without an API key using the selected textbook section.
Optional Gemini assistance can be configured using `backend/.env.example`; offline descriptive
marking uses keyword overlap and should be reviewed by a teacher if marks are used formally.

## Cloudflare demo

The hosted demo supports guest access, the three assessment screens, and all 20 Class 6 Science chapters and Test A in English and Tamil. Open **Study & test** on the dashboard to try the lesson immediately. It uses Workers Static Assets and D1, with no running Express or Python server. The hosted Test A grades answers in the Worker. The existing intelligence assessments use their original browser scoring and should be treated as a demonstration.

Install Node.js 22.18 or later, FFmpeg, the npm dependencies and the Python dependencies in `backend/requirements.txt`. Run `python backend/download_books.py` to download missing editions or place the six editions listed in [books](books/README.md) there and run `python backend/export_curriculum.py` after changing books or lesson generation. This creates static reading notes and a private Worker question bank. The PDFs and generated files are excluded from Git. Apply migration 0003 once to preserve previous Application Software sessions. Build with `npm run build:cloudflare` and verify the built lessons with `node scripts/check-lessons.mjs`. Some Tamil PDF fonts give unreadable text, so the site uses curated notes and chapter page ranges for those lessons. Written responses use approximate keyword scoring. Use `cf auth login` if needed, apply the SQL files in `cloudflare/migrations` to the D1 database in `cloudflare.config.ts`, and run `npm run deploy:cloudflare`.

## Checks

```powershell
npm.cmd run lint
npm.cmd run build
node --test src/utils/assessmentProtocol.test.js
python -m unittest discover -s backend -p 'test_*.py'
```

The Python tests require the six PDFs. `npm.cmd run preview` serves the built frontend;
the two backend services must also be running.
