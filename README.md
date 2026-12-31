# Extraocular Muscles — 3D Simulator

An interactive 3D atlas and biomechanical simulator of the human extraocular muscles, the cranial nerves that drive them (CN III, IV, VI), and the eye movements they produce.

**Live demo:** https://shayanzahmatkesh.github.io/extraocular-muscles-simulator-fallahnezhad/
**Downloads:** Windows, Linux, and Android builds are on the [releases page](https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad/releases/latest). The web version installs as a PWA, which covers tablets and iOS.

**Offline site (ZIP):** [extraocular-muscles-simulator-offline.zip](https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad/releases) — unzip and open `index.html`; the 3D atlas, quiz, flashcards and labeling game run without internet (YouTube videos and Google Fonts still need a connection). The ZIP is rebuilt from `main` by the *Offline Site ZIP* GitHub Actions workflow (`.github/workflows/offline-zip.yml`); until that workflow file is added to the repository, use the Windows/Linux/Android builds on the releases page or install the PWA.

Prepared by **Shayan Zahmatkesh**, supervised by **Dr. Somaye Fallahnezhad**, Semnan University of Medical Sciences (SEMUMS). The interface is bilingual — English (LTR) and Persian (RTL) — with Vazirmatn typography.

## What you can do with it

**Explore the orbit.** A procedural 3D model of the right orbit: globe, cornea, iris, optic nerve, annulus of Zinn, trochlea, bony walls, and all seven extraocular muscles (SR, IR, MR, LR, SO, IO, LPS). Muscles wrap the sclera instead of clipping through it, and the belly bulges as a muscle contracts. Insertions follow the spiral of Tillaux — MR 5.5 mm, IR 6.5 mm, LR 6.9 mm, SR 7.7 mm from the limbus.

**Pull one muscle at a time.** Fire a single muscle and watch its line of pull, with the resulting primary, secondary, and tertiary rotations around the Fick axes spelled out. This is the part textbooks make hard to picture.

**Run the clinical exam.** The nine cardinal positions of gaze, an animated H-pattern test with a timeline scrubber, manual horizontal/vertical/torsional sliders, and live agonist–antagonist bars showing Sherrington's law in action.

**Break it, clinically.** CN III, IV, and VI are drawn in place (remember LR6 SO4 R3), and you can simulate their palsies — down-and-out with ptosis, hypertropia with extorsion, esotropia with an abduction deficit — plus Brown syndrome, esotropia, and exotropia.

**Study.** A 10-question quiz, flashcards (shuffle + star, saved on the device), a structure-labeling game, and a curated YouTube video module are built in.

## Development

React 19 + TypeScript + Three.js, built with Vite. Desktop and mobile shells use Tauri and Capacitor; releases are built by GitHub Actions.

```bash
git clone https://github.com/shayanzahmatkesh/extraocular-muscles-simulator-fallahnezhad.git
cd extraocular-muscles-simulator-fallahnezhad
npm install
npm run dev
```

`npm run build` produces the web build, `npm run lint` type-checks, and `npm test` runs the anatomy/biomechanics unit tests. See `DEVELOPMENT.md`, `INSTALLATION.md`, and `SOFTWARE_ARCHITECTURE.md` for the longer story, and `ANATOMICAL_REFERENCES.md` / `ANATOMICAL_VALIDATION_REPORT.md` for how the anatomy was checked.

## References

- Shumway CL, Motlagh M, Wade M. *Anatomy, Head and Neck, Eye Extraocular Muscles.* StatPearls.
- Demer JL. *The Orbital Pulley System.* Ann N Y Acad Sci (2002); *Compartmentalization of Extraocular Muscle Function.* Eye (2015).
- Leigh RJ, Zee DS. *The Neurology of Eye Movements*, 5th ed. Oxford University Press (2015).
- Joyce C, Le PH, Peterson DC. *Neuroanatomy, Cranial Nerve 3 (Oculomotor).* StatPearls.

Model licensing notes are in `MODEL_LICENSES.md`.
