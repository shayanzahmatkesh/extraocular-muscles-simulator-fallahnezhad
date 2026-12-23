# Development Guide

## Stack
- React 19 + TypeScript + Vite
- Three.js (direct imperative controller for deterministic software-WebGL protection, studio PBR reflections, and dynamic muscle wrapping)
- Tailwind CSS v4
- Node built-in test runner (`npx tsx --test`)
- Tauri 2 (`src-tauri/`)

## Commands
- `npm run dev` — Launch dev server on port 3000
- `npm run build` — Compile production static bundle (`dist/`)
- `npm run lint` — TypeScript / lint validation
- `npx tsx --test src/anatomy/biomechanics.test.ts` — Kinematics & biomechanics unit tests
- `npx tsx --test src/anatomy/data.test.ts` — Anatomical dataset & quiz integrity tests

## Coordinate System Convention (Right Eye — OD)
`1 Three.js unit = 10 mm`, globe center at `(0, 0, 0)`, radius `1.2` (24 mm diameter):
- `+X` = Medial (nasal, viewer's right in anterior view)
- `-X` = Lateral (temporal, viewer's left in anterior view)
- `+Y` = Superior
- `-Y` = Inferior
- `+Z` = Anterior (cornea faces viewer)
- `-Z` = Posterior (orbital apex)
