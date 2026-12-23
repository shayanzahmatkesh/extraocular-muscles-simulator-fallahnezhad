# Software Architecture

## Module Separation
- `src/anatomy/types.ts` — Shared TypeScript interfaces.
- `src/anatomy/constants.ts` — Millimeter-scaled Right Eye (OD) anatomical coordinates, Spiral of Tillaux distances, gaze presets, and camera presets.
- `src/anatomy/data.ts` — Peer-reviewed anatomical structures, 7 muscles, 4 cranial nerve divisions, clinical cases, and references.
- `src/anatomy/biomechanics.ts` — Pure kinematic and biomechanical functions (no DOM/WebGL dependencies).
- `src/anatomy/quizData.ts` — Quiz bank, 7 muscle flashcards, and 3D labeling exercise targets.
- `src/anatomy/docsContent.ts` — In-app academic documentation library.
- `src/three/textures.ts` — Procedural PBR `CanvasTexture` generator.
- `src/three/geometry.ts` — Dynamic elliptical muscle ribbon mesh generator, upper eyelid shell, levator aponeurosis fan, and orbital bone cutaway.
- `src/three/OrbitScene.ts` — Imperative Three.js controller (studio PBR `RoomEnvironment`, software-WebGL guard, on-demand rendering, raycasting, smooth damping, anti-overlap SVG labels).
- `src/components/*` — React 19 UI panels, collapsible bottom dock, and educational modules.
- `src-tauri/` — Tauri 2 desktop packaging configuration reusing `dist/`.

## Rendering & Performance Discipline
- Single WebGL lifecycle mounted in an isolated `<div ref={mountRef} />`.
- Software WebGL detection (`SwiftShader`, `llvmpipe`, etc.) caps pixel ratio to `1`, skips shadow passes, and paces loops with `afterDraw()`.
- Zero CSS `backdrop-filter` over the WebGL canvas.
- Zero garbage collection in per-frame muscle wrapping updates.
