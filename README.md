<div align="center">

# Extraocular Muscles — 3D Simulator

Interactive 3D atlas and biomechanical simulator of the human extraocular muscles, cranial nerves (CN III, IV, VI), and ocular motility.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Launch%20App-2563eb?style=for-the-badge)](https://shayanzahmatkesh.github.io/extraocular-muscles-simulator-fallahnezhad/)
[![Releases](https://img.shields.io/badge/Downloads-Win%20%7C%20Linux%20%7C%20Android-0f766e?style=for-the-badge)](https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad/releases/latest)
[![Stack](https://img.shields.io/badge/React%2019-Three.js%20%7C%20TS-475569?style=for-the-badge)](#-tech-stack)

</div>

---

## Highlights

- **Procedural 3D Orbit:** Right orbit model with globe, cornea, iris, optic nerve, annulus of Zinn, trochlea, bony walls, and all 7 extraocular muscles (SR, IR, MR, LR, SO, IO, LPS) wrapping the sclera accurately along the spiral of Tillaux.
- **Biomechanics & Fick Axes:** Activate any single muscle to visualize its line of pull and primary, secondary, and tertiary rotations.
- **Clinical Exam Mode:** 9 cardinal positions of gaze, animated H-pattern test with timeline scrubber, manual gaze sliders, and live agonist–antagonist bars (Sherrington's law).
- **Pathology Simulation:** CN III, IV, and VI palsies, Brown syndrome, esotropia, and exotropia.
- **Study Tools:** Built-in 10-question quiz, flashcards, and structure-labeling exercise. Bilingual English/Persian UI with PWA support.

## Tech Stack

React 19 · TypeScript · Three.js · Vite · Tauri (desktop) · Capacitor (Android)

## Quick Start

```bash
git clone https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad.git
cd extraocular-muscles-simulator-fallahnezhad
npm install
npm run dev
```

Build with `npm run build` · Type-check with `npm run lint`.

## Documentation

- [`DEVELOPMENT.md`](DEVELOPMENT.md) · [`INSTALLATION.md`](INSTALLATION.md) · [`SOFTWARE_ARCHITECTURE.md`](SOFTWARE_ARCHITECTURE.md)
- [`ANATOMICAL_REFERENCES.md`](ANATOMICAL_REFERENCES.md) · [`ANATOMICAL_VALIDATION_REPORT.md`](ANATOMICAL_VALIDATION_REPORT.md) · [`MODEL_LICENSES.md`](MODEL_LICENSES.md)

## Credits

- **Author:** Shayan Zahmatkesh
- **Supervisor:** Dr. Somaye Fallahnezhad — Semnan University of Medical Sciences (SEMUMS)

*References: StatPearls (Extraocular Muscles & CN III), Demer (2002, 2015), Leigh & Zee (5th ed., 2015).*
