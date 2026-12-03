# Sri Lanka G.C.E. O/L Science — Interactive 3D Human Body Lab

An interactive 3D web learning platform built for **Sri Lanka G.C.E. Ordinary Level (O/L) Science** (NIE Grades 10 & 11 syllabus), featuring separated, clickable 3D human body systems with **English, සිංහල, and தமிழ்** study notes, exploded views, X-ray mode, enzyme tables, 2D exam diagram comparisons, and an interactive 3D quiz.

## Features
- **Interactive 3D Body Systems:** Real anatomical models extracted from Z-Anatomy (`.glb`) for the **Digestive System** and **Respiratory System**.
- **Click & Separate:** Click any organ to highlight, smoothly separate it from the system, focus the camera, and read its O/L syllabus definition, structure, functions, enzymes, and exam tips.
- **Exploded View Slider:** Smoothly pull all organs apart (`0%` – `100%`) to inspect hidden parts like the pancreas, gall bladder, and bronchi.
- **X-Ray Focus Mode:** Fade surrounding organs to semi-transparent while keeping the selected organ solid.
- **Trilingual Support:** Instant switching between **English**, **සිංහල (Sinhala)**, and **தமிழ் (Tamil)**.
- **2D O/L Exam Diagram Toggle:** Compare the 3D organs against clean labeled 2D exam diagrams.
- **3D "Find the Organ" Quiz Mode:** Click directly on the 3D organs to answer O/L exam questions with instant feedback and score tracking.
- **Read-Aloud Audio:** Uses the browser Web Speech API to read organ functions aloud.

## Project Structure
```text
science-project/
├── public/
│   ├── models/                # Optimized .glb models (digestive_system.glb, respiratory_system.glb)
│   └── diagrams/              # 2D O/L exam SVG diagrams for comparison
├── src/
│   ├── components/
│   │   ├── 3d/                # SceneCanvas.tsx, DigestiveModel.tsx
│   │   ├── ui/                # InfoPanel, ControlDock, QuizPanel, DiagramModal
│   │   └── layout/            # NavBar, LanguageSwitcher
│   ├── pages/                 # HomePage.tsx, ViewerPage.tsx, QuizPage.tsx
│   ├── data/                  # digestiveData.ts, quizData.ts (EN / SI / TA)
│   ├── store/                 # useAppStore.ts (Zustand)
│   ├── App.tsx
│   └── main.tsx
├── scripts/
│   └── extract_models.py      # Blender CLI script: Startup.blend -> public/models/*.glb
├── .env.local                 # Local private keys (ignored by Git)
├── .env.example               # Safe template for required env vars
├── .gitignore
├── ATTRIBUTION.md             # Z-Anatomy & BodyParts3D CC BY-SA 4.0 credits
└── package.json
```

## Quick Start

```powershell
cd science-project
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Re-Extracting 3D Models from Z-Anatomy (Optional)
If you want to re-run the Blender extraction script on `Startup.blend`:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" --background "<path-to>\Startup.blend" --python scripts/extract_models.py -- --out public/models
```

## Credits & License
3D anatomical models are derived from **Z-Anatomy** / **BodyParts3D** under **CC BY-SA 4.0**. See [ATTRIBUTION.md](./ATTRIBUTION.md).
