/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DocSection {
  id: string;
  filename: string;
  title: string;
  summary: string;
  bodyMarkdown: string;
}

export const DOCUMENTATION_LIBRARY: DocSection[] = [
  {
    id: 'research',
    filename: 'RESEARCH_REPORT.md',
    title: 'Research Report & Open-Source Audit',
    summary: 'Evaluation of 10+ repositories, anatomical databases, licensing conditions, and selected implementation strategy.',
    bodyMarkdown: `## Research Phase Evaluation

Before implementation, 10 open-source repositories, biomedical simulation frameworks, and peer-reviewed anatomical databases were investigated for anatomical fidelity, licensing terms, and web/desktop suitability.

### 1. Investigated Resources & Licenses

1. **OrganUI Eye 3D** (\`github.com/organui/eye-3d\`)
   - *Tech*: React, TypeScript, Three.js, React Three Fiber, GLB.
   - *Coverage*: 23 meshes grouped into 21 eye structures (right eye, 6 EOMs, LPS, trochlea, optic nerve, tarsal plates). Omits orbital bones, CN III/IV/VI divisions, and dynamic muscle wrapping.
   - *License*: **Dual license** — MIT License for application code; **CC BY-SA 2.1 Japan** for the BodyParts3D v4.3 derived GLB asset (attribution & share-alike required).
   - *Limitations*: Repository notes the model has not yet undergone expert anatomical review.

2. **jEye — Ocular Biomechanical Model** (\`github.com/jIskCoder/jEye\`)
   - *Tech*: OpenSim (\`.osim\`), OBJ skull/globe geometry, MATLAB/Python workflow.
   - *Coverage*: Bilateral skull, globes, six EOMs, orbital suspension & connective tissue pulleys.
   - *License*: **MIT License** (repository).
   - *Publication*: Iskander, Hossny, Nahavandi, & Del Porto (2018), *Journal of Biomechanics*, 71, 208–216.
   - *Limitations*: Desktop OpenSim format requires conversion and does not natively include LPS/eyelid or cranial nerve branches for browser interactivity.

3. **BodyParts3D / Anatomography** (\`github.com/Kevin-Mattheus-Moerman/BodyParts3D\`, DBCLS)
   - *Tech*: OBJ/STL polygon database mapped to Foundational Model of Anatomy (FMA) concepts.
   - *Coverage*: Full human body including orbit, extraocular muscles, and skull.
   - *License*: **CC BY-SA 2.1 Japan** (DBCLS).
   - *Limitations*: High polygon density and static meshes require extensive retopology, rigging, and tendon/pulley refinement for dynamic eye rotation.

4. **Z-Anatomy** (\`github.com/Z-Anatomy/Models-of-human-anatomy\`)
   - *Tech*: Blender application template, hierarchical anatomical collections.
   - *Coverage*: Comprehensive atlas including orbital bones, muscles, cranial nerves.
   - *License*: **CC BY-SA 4.0** (additions/templates) + **CC BY-SA 2.1 JP** (legacy BodyParts3D base meshes).
   - *Limitations*: Full Blender atlas is very heavy for zero-latency browser loading without aggressive decimation and custom dynamic wrapping.

5. **NCBI StatPearls — Extraocular Muscles (NBK519565)**
   - *Source*: Shumway, Motlagh, & Wade (2023), \`ncbi.nlm.nih.gov/books/NBK519565/\`.
   - *Coverage*: Origins, insertions, Spiral of Tillaux, actions, blood supply, innervation, clinical testing.
   - *Usefulness*: Primary peer-reviewed textual authority for our educational database.

6. **NCBI StatPearls — Cranial Nerve 3 (NBK470534)**
   - *Source*: Joyce, Le, & Peterson (2023), \`ncbi.nlm.nih.gov/books/NBK470534/\`.
   - *Coverage*: CN III superior vs inferior divisions, parasympathetic ciliary ganglion fibers, palsy signs.

7. **OpenAnatomy Project & 3D Slicer** (\`openanatomy.org\`, \`slicer.org\`)
   - *Tech*: NRRD/glTF segmentation volumes & SlicerOpenAnatomy browser.
   - *License*: **3D Slicer License** (BSD-style permissive).
   - *Usefulness*: Reference methodology for structured anatomical hierarchies and cross-platform medical viewing.

8. **SimTK OpenSim Oculomotor & OpenEyeSim** (\`simtk.org\`)
   - *Tech*: OpenSim biomechanical plugins & musculoskeletal eye models.
   - *Coverage*: Dynamic extraocular muscle pulley mechanics and gaze control loops.
   - *License*: Project-specific open research licenses on SimTK.

9. **Orbit 1.8 (Eidactics)** (\`eidactics.com\`)
   - *Tech*: Proprietary desktop gaze mechanics simulator.
   - *Usefulness*: Conceptual benchmark for strabismus and diagnostic gaze-field mechanics (no proprietary code or assets used).

10. **Demer (2002) — Orbital Pulley System** (*Ann. N.Y. Acad. Sci.*, 956, 17–32)
    - *Usefulness*: Scientific foundation for functional muscle pulleys and gaze-dependent force vector shifts.

11. **Kim et al. (2024) — Cadaveric Re-evaluation of the Spiral of Tillaux**
    - *Usefulness*: Documents individual & population variation (MR ~5.28 mm, IR ~5.72 mm, LR ~6.40 mm, SR ~6.78 mm) relative to classical textbook benchmarks.

### 2. Selected Implementation Strategy

To guarantee **zero Share-Alike contamination, zero external 404 failures, offline Windows/Web portability, and anatomically constrained dynamic muscle wrapping**, this application uses:
- **100% original procedural Three.js 3D anatomy** built to millimeter-scaled adult Right Eye (OD) proportions (24 mm globe diameter, 1 unit = 10 mm).
- **Dynamic geodesic scleral muscle wrapping** (custom elliptical-cross-section \`BufferGeometry\` ribbons updated in real time so every muscle remains attached to its origin, trochlea pulley, and moving insertion without detaching or clipping through the globe).
- **Procedural HTML5 CanvasTexture PBR maps** (iris crypts, episcleral capillaries, striated muscle fibers transitioning smoothly to pearlescent tendon, cortical bone micro-relief, myelinated nerve sheaths).
- **Direct Three.js + React 19 + TypeScript + Vite architecture** (cleanly avoids React 19 / R3F peer dependency conflicts while providing exact software-WebGL protection and on-demand rendering).
- **Tauri 2 desktop scaffolding** (\`src-tauri/\`) reusing the exact same static \`dist/\` web build for offline Windows packaging.`,
  },
  {
    id: 'references',
    filename: 'ANATOMICAL_REFERENCES.md',
    title: 'Anatomical References',
    summary: 'Complete peer-reviewed bibliography and measurement provenance.',
    bodyMarkdown: `## Traceable Scientific References

- **Shumway, C. L., Motlagh, M., & Wade, M. (2023).** *Anatomy, Head and Neck, Eye Extraocular Muscles.* StatPearls Publishing (NCBI Bookshelf ID: NBK519565). https://www.ncbi.nlm.nih.gov/books/NBK519565/
- **Joyce, C., Le, P. H., & Peterson, D. C. (2023).** *Neuroanatomy, Cranial Nerve 3 (Oculomotor).* StatPearls Publishing (NCBI Bookshelf ID: NBK470534). https://www.ncbi.nlm.nih.gov/books/NBK470534/
- **Iskander, J., Hossny, M., Nahavandi, S., & Del Porto, L. (2018).** *An ocular biomechanic model for dynamic simulation of different eye movements.* Journal of Biomechanics, 71, 208–216.
- **Kim, J. H., et al. (2024).** *Anatomical re-evaluation of the Spiral of Tillaux: cadaveric insertion distances relative to the corneal limbus.*
- **Demer, J. L. (2002).** *The orbital pulley system: a revolution in concepts of orbital anatomy.* Annals of the New York Academy of Sciences, 956, 17–32.
- **Snell, R. S., & Lemp, M. A. (2012).** *Clinical Anatomy of the Eye* (2nd ed.). Wiley-Blackwell.
- **Mitsuhashi, N., et al. (2009).** *BodyParts3D: 3D structure database for anatomical concepts.* Nucleic Acids Research, 37, D782–D785.

### Important Note on Measurements
Classical Spiral of Tillaux values (MR **5.5 mm**, IR **6.5 mm**, LR **6.9 mm**, SR **7.7 mm**) are reference benchmarks for the adult human eye. Actual insertion distances vary across individuals and populations (e.g., ~0.5 mm shorter on average in females in modern cadaveric series).`,
  },
  {
    id: 'validation',
    filename: 'ANATOMICAL_VALIDATION_REPORT.md',
    title: 'Anatomical Validation Checklist',
    summary: 'Self-audit checklist verifying geometry, innervation, and movement logic — pending formal professor review.',
    bodyMarkdown: `## Anatomical Validation Checklist (Right Eye — OD)

**Status Notice:** Automated geometric/kinematic checks pass. Formal expert anatomical sign-off by **Dr. Somaye Fallahnezhad** (Semnan University of Medical Sciences) is marked *Pending Formal Review*.

| # | Criterion | Implementation Status |
|---|---|---|
| 1 | Correct number of extraocular muscles (7: 4 recti, 2 obliques, 1 eyelid elevator) | Implemented & unit-tested |
| 2 | Correct origin of each muscle (4 recti at Annulus of Zinn; SO sphenoid; IO maxillary floor; LPS lesser wing) | Implemented |
| 3 | Correct insertion of each muscle (Spiral of Tillaux; SO posterosuperolateral; IO posterolateral) | Implemented |
| 4 | Correct course of Superior Oblique tendon (passes through trochlea, reflects ~51–54° **beneath** SR) | Implemented |
| 5 | Correct location of Trochlea (anteromedial superomedial orbital rim) | Implemented |
| 6 | Annulus of Zinn representation encircling optic canal & medial SOF | Implemented |
| 7 | Spiral of Tillaux ordering (MR 5.5 < IR 6.5 < LR 6.9 < SR 7.7 mm) | Implemented & unit-tested |
| 8 | Cranial nerve innervation (CN III sup./inf. divisions, CN IV outside Annulus, CN VI inside Annulus) | Implemented & unit-tested |
| 9 | Position-dependent muscle actions (SR/IR peak in abduction; IO/SO peak in adduction) | Implemented & unit-tested |
| 10 | Muscles wrap around globe without detaching or clipping through sclera | Implemented (geodesic solver) |
| 11 | Levator Palpebrae Superioris moves **upper eyelid** only, never rotates eyeball | Implemented & unit-tested |
| 12 | Correct 9 cardinal gaze directions & H-test orientation for OD anterior view | Implemented & unit-tested |

### Simulation Disclaimer
The activation shading, belly bulge, and clinical palsy constraints are **educational biomechanical approximations**, not validated finite-element physiological force simulations or diagnostic tools.`,
  },
  {
    id: 'licenses',
    filename: 'MODEL_LICENSES.md',
    title: 'Third-Party Licenses & Attribution',
    summary: 'Complete license register for all software packages and evaluated 3D/data resources.',
    bodyMarkdown: `## Asset & Software License Register

### 1. Project 3D Geometry & Textures
- **All active 3D anatomical meshes** (globe, sclera, cornea, iris, lens, optic nerve, Annulus of Zinn, 7 muscles, trochlea, aponeurosis, upper eyelid, orbital cutaway, cranial nerves, Spiral of Tillaux) are **100% originally authored procedural geometry** inside this project.
- **All PBR surface textures** are procedurally synthesized in-memory via HTML5 Canvas. No external image files, proprietary meshes, or CC BY-SA 3D files are bundled or redistributed.

### 2. Runtime Software Dependencies
- **React / React DOM** (MIT License)
- **Three.js** (MIT License)
- **Lucide React** (ISC License)
- **Tailwind CSS** (MIT License)
- **Vite** (MIT License)
- **TypeScript** (Apache-2.0 License)

### 3. Upstream Research Resources (Referenced Only — Not Redistributed)
- **OrganUI Eye 3D**: Code MIT; model asset CC BY-SA 2.1 JP (BodyParts3D v4.3 / DBCLS). Not bundled.
- **BodyParts3D / Anatomography**: CC BY-SA 2.1 JP (DBCLS). Used strictly for anatomical nomenclature reference.
- **Z-Anatomy**: CC BY-SA 4.0 / CC BY-SA 2.1 JP. Not bundled.
- **jEye (Iskander et al., 2018)**: MIT License. Biomechanical concepts cited.
- **NCBI StatPearls (NBK519565, NBK470534)**: Free educational medical references, properly cited.

### 4. Web Fonts
- **Plus Jakarta Sans** & **IBM Plex Mono** (SIL Open Font License 1.1).`,
  },
  {
    id: 'architecture',
    filename: 'SOFTWARE_ARCHITECTURE.md',
    title: 'Software Architecture',
    summary: 'Module separation, coordinate frame specification, and rendering lifecycle.',
    bodyMarkdown: `## Architecture Overview

The application decouples pure anatomical data and kinematics from Three.js rendering and React presentation:

- \`src/anatomy/types.ts\` — Shared domain TypeScript interfaces.
- \`src/anatomy/constants.ts\` — Single source of truth for millimeter-scaled OD coordinates, Spiral of Tillaux distances, gaze presets, and camera presets.
- \`src/anatomy/data.ts\` — Peer-reviewed structured content for 28 anatomical structures, 7 muscles, 4 cranial nerve divisions, 7 clinical cases, and bibliography.
- \`src/anatomy/biomechanics.ts\` — Pure functions (\`gazeToQuaternion\`, \`computeMuscleActivations\`, \`applyClinicalConstraint\`, \`buildWrappedMusclePath\`, \`sampleHTest\`, \`buildSpiralOfTillauxPoints\`), verified directly with \`node:test\`.
- \`src/anatomy/quizData.ts\` — University quiz bank, 7 muscle flashcards, and 3D labeling exercise targets.
- \`src/three/textures.ts\` — Procedural \`CanvasTexture\` PBR generators.
- \`src/three/geometry.ts\` — Dynamic elliptical muscle ribbon mesh generator, upper eyelid shell, levator aponeurosis fan, and orbital cutaway bones.
- \`src/three/OrbitScene.ts\` — Imperative Three.js controller with software-WebGL detection, Studio \`RoomEnvironment\` lighting, on-demand rendering, smooth camera damping, raycasting, and screen-space anti-overlap labels.
- \`src/components/*\` — Modular React 19 UI panels, bottom control dock, and educational modules.
- \`src-tauri/\` — Complete Tauri 2 desktop configuration reusing the static \`dist/\` web build.

### Right Eye (OD) Coordinate System
\`1 Three.js unit = 10 mm\` · Globe center at \`(0, 0, 0)\` · Radius \`1.2\` (24 mm diameter).
- \`+X\`: Medial (nasal, viewer's right in anterior view)
- \`-X\`: Lateral (temporal, viewer's left in anterior view)
- \`+Y\`: Superior · \`-Y\`: Inferior
- \`+Z\`: Anterior (cornea) · \`-Z\`: Posterior (orbital apex)`,
  },
  {
    id: 'install',
    filename: 'INSTALLATION.md',
    title: 'Web & Windows Installation',
    summary: 'Instructions for running the web app and building the offline Windows Tauri 2 installer.',
    bodyMarkdown: `## Web Application (Local & Static Hosting)

1. Install Node.js 20+.
2. Install dependencies: \`npm install\`
3. Run development server: \`npm run dev\` (port 3000).
4. Create production static build: \`npm run build\` (outputs \`dist/\`).
5. Deploy \`dist/\` to any static host (no backend or API key required).

## Windows Desktop Installer (Tauri 2)

This repository includes a complete \`src-tauri/\` configuration targeting standalone offline Windows installers (\`.exe\` NSIS and \`.msi\`).

### Prerequisites on a Windows Build Machine
1. Install **Node.js 20+**, **Rust** (\`rustup\`), and **Visual Studio C++ Build Tools** (Desktop Development with C++).
2. Ensure **WebView2** runtime is installed (standard on Windows 10/11).

### Build Commands
\`\`\`bash
npm install
npm run build
npx @tauri-apps/cli@2 build
\`\`\`
Generated installers will appear under:
- \`src-tauri/target/release/bundle/nsis/Extraocular Muscles & Eye Movement_1.0.0_x64-setup.exe\`
- \`src-tauri/target/release/bundle/msi/Extraocular Muscles & Eye Movement_1.0.0_x64_en-US.msi\`

### Note on Cloud Container Environment
Because the cloud build environment runs Linux without the Windows MSVC cross-toolchain, the pre-compiled \`.exe\`/\`.msi\` binaries must be produced on a Windows machine or GitHub Actions Windows runner using the bundled \`src-tauri/\` configuration.`,
  },
];
