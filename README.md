# Operation Blackout — Interactive SOC Cybersecurity Escape Room

**Course:** CS290 — Information Security (Fall 2026)  
**Institution:** National University of Technology (NUTECH), Department of Computer Science  
**Project:** BreachQuest — Design Your Own Cybersecurity Escape Room

---

## Overview

**Operation Blackout — The Registrar Breach** is a full-stack, dark-mode Security Operations Center (SOC) Escape Room web application. Players act as Incident Responders racing a **30-minute server-synced countdown** to trace a 6-stage interconnected breach of the university's registrar server (`10.42.0.10`), neutralize a ransomware wiper, and restore the system.

### Key Features
- **6 Interconnected Forensic Stages** (every stage's verified output unlocks the next):
  1. **Network Intruder** (*Firewalls, IDS, CIA Triad*): Interactive SIEM Log Viewer with 60 firewall/IDS/DLP events.
  2. **Who Has Access?** (*Authentication, RBAC*): RBAC Permission Matrix & IAM Session Audit Stream.
  3. **Database Under Attack** (*Database Security, SQLi*): Live, isolated in-memory **SQLite** sandbox (`node:sqlite`, strict `SELECT`-only) with Backend DevTools query inspector.
  4. **File Integrity Check & Malware Detective** (*Hashing, Integrity, Malware*): Simulated Linux SOC Terminal (`ls`, `cat`, `sha256sum`, `strings`, `grep`) with real cryptographic SHA-256 verification.
  5. **Crack the Code** (*Cryptography*): Built-in CyberChef-style interactive Cipher Workbench (Base64 + Vigenère + Caesar + ROT13 pipeline).
  6. **Digital Identity — Final Kill-Switch** (*PKI, X.509 Digital Signatures*): Certificate & RSA-2048 signature verification console to deploy the authentic emergency patch.
- **Anti-Cheat Server-Side Validation**: No flags, answers, or future stage artifacts are ever shipped to the browser until prior stages are verified by the backend API.
- **Evidence Locker Sidebar**: Auto-catalogues every discovered IP, account, C2 ciphertext, hash, decryption key, and PKI policy with one-click copy.
- **Progressive Hint System**: 2 hints per stage; each hint deducts `02:00` from the server-side timer and `-35` score points.
- **Live Instructor / Projector Dashboard (`/admin`)**: Real-time 1.5s spectator view showing active teams, countdown timers, 6-stage progress bars, failed attempts, hints used, scores, and live SOC telemetry.

---

## Quick Start (Zero External DB Required)

Requires **Node.js 22.5+** (tested on Node.js 24 with built-in `node:sqlite`).

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Run in Development Mode (API + Vite HMR)
```bash
npm run dev
```
- **Player SOC Console:** `http://localhost:5173`
- **Instructor Live Dashboard (Projector):** `http://localhost:5173/admin`

### 3. Production / Single-Port Classroom Demo Mode
```bash
npm run build
npm start
```
- **Player SOC Console:** `http://localhost:3001`
- **Instructor Live Dashboard (Projector):** `http://localhost:3001/admin`

---

## Project Structure

```text
IS PBL/
├── package.json                  # Root scripts (install:all, dev, build, start)
├── README.md                     # Documentation & Instructor Answer Key
├── server/
│   ├── index.js                  # Express API, session state, timer, validation, /admin API
│   ├── artifacts.js              # 60 SIEM logs, RBAC matrix, SHA-256 files, C2 cipher, X.509 certs
│   ├── sqliteSandbox.js          # Isolated in-memory SQLite DB with strict SELECT-only guard
│   └── terminalEngine.js         # Simulated Linux forensic terminal processor
└── client/
    ├── vite.config.js            # Vite + Tailwind v4 + /api proxy
    └── src/
        ├── App.jsx               # Main workspace & /admin route switcher
        ├── utils/api.js          # Backend API client
        ├── utils/sound.js        # Web Audio API synthesized SOC audio effects
        └── components/
            ├── MissionBriefing.jsx
            ├── TopBar.jsx
            ├── EvidenceLocker.jsx
            ├── VictoryScreen.jsx
            ├── AdminDashboard.jsx
            └── stages/
                ├── Stage1Network.jsx
                ├── Stage2Rbac.jsx
                ├── Stage3Sqli.jsx
                ├── Stage4Terminal.jsx
                ├── Stage5Crypto.jsx
                └── Stage6Pki.jsx
```

---

## Instructor Walkthrough / Answer Key (CS290 Demo)

| Stage | Topic | Solution |
| --- | --- | --- |
| **Stage 1** | Firewalls, IDS, CIA Triad | Attacker IP: `10.42.8.19` • Compromised Pillar: `Confidentiality` |
| **Stage 2** | Authentication & RBAC | Compromised Username: `m.hamza_lab` |
| **Stage 3** | Live SQLite SQLi | Payload: `' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --` → copy `C2_DROP_01` Base64 payload |
| **Stage 4** | Hashing & Malware | Run `cat known_good.sha256` & `sha256sum *` → Tampered File: `svc_registrar.bin` • Malware Type: `Ransomware` (reveals key `BLACKOUT`) |
| **Stage 5** | Cryptography | Pipeline: `From Base64` → `Vigenère Decrypt` (key `BLACKOUT`) → Auth Code: `NUTECH-ABORT-9472` |
| **Stage 6** | PKI & Digital Signatures | Select `PATCH-GAMMA` (`NUTECH-ROOT-CA-2026`, valid dates, matching SHA-256) + Auth Code `NUTECH-ABORT-9472` |
