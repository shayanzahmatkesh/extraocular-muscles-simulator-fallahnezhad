# Installation Guide

## 1. Web Application (Local or Static Hosting)
Requirements: Node.js 20 or newer.

```bash
npm install
npm run build
```

Deploy the resulting `dist/` directory to any static HTTP host. No backend server, account registration, or API key is required.

## 2. Windows Desktop Application (Tauri 2)
This repository includes a complete `src-tauri/` scaffold targeting offline Windows installers (`.exe` NSIS and `.msi`) that bundle the exact same static `dist/` build.

### Prerequisites (Windows Build Machine)
- Node.js 20+
- Rust (`https://rustup.rs`)
- Visual Studio Build Tools with *Desktop Development with C++*
- Microsoft Edge WebView2 Runtime (pre-installed on Windows 10/11)

### Building the Windows Installers
```bash
npm install
npm run build
npx @tauri-apps/cli@2 build
```

Output artifacts:
- NSIS Installer: `src-tauri/target/release/bundle/nsis/Extraocular Muscles & Eye Movement_1.0.0_x64-setup.exe`
- MSI Installer: `src-tauri/target/release/bundle/msi/Extraocular Muscles & Eye Movement_1.0.0_x64_en-US.msi`

> **Environment Note:** Because this application was built inside a Linux cloud container lacking the Windows MSVC cross-toolchain, the native `.exe`/`.msi` binaries were **not** executed or pre-compiled here. Build and verify the installer on a Windows 10/11 machine or a Windows CI runner using the commands above.
