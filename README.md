# Operation Blackout — Interactive SOC Cybersecurity Escape Room

**Course:** CS290 — Information Security (Fall 2026)  
**Institution:** National University of Technology (NUTECH), Department of Computer Science  
**Instructor:** Syeda Wajiha Zahra  
**Group:** Group 9  
**Project:** BreachQuest — Design Your Own Cybersecurity Escape Room

---

## Group 9 Members & Equal 5-Event Division

| Roll No. | Member Name | Assigned Role & Game Event | Information Security Concepts |
| --- | --- | --- | --- |
| `f25605121` | **Hammad Ali Tariq** | **Team Lead & Event 1:** Network Intruder | Firewalls, IDS, DLP & CIA Triad |
| `f25605131` | **Fahad Abbas** | **Event 2:** Who Has Access? | Authentication, IAM & RBAC (Least Privilege) |
| `f25605133` | **Tanseer Hayat** | **Event 3:** Database Under Attack | Database Security & UNION-based SQL Injection |
| `f25605134` | **Malik Abdullah Ali** | **Event 4:** File Integrity & Malware Detective | SHA-256 Cryptographic Hashing & Malware Analysis |
| `f25605159` | **Anza Tariq** | **Event 5:** Crack the Code & PKI Kill-Switch | Layered Cryptography (Base64 + Vigenère), PKI & X.509 Signatures |

---

## Overview

**Operation Blackout — The Registrar Breach** is a full-stack, dark-mode Security Operations Center (SOC) Escape Room web application. Players act as Incident Responders racing a **45-minute server-synced countdown** to trace a **5-event interconnected breach** of the university's registrar server (`10.42.0.10`), neutralize a ransomware wiper, and restore the system.

### Key Features
- **5 Interconnected Forensic Events** (every event's verified output unlocks the next):
  1. **Network Intruder** (*Firewalls, IDS, CIA Triad*): Interactive SIEM Log Viewer with 60 firewall/IDS/DLP events.
  2. **Who Has Access?** (*Authentication, RBAC*): RBAC Permission Matrix & IAM Session Audit Stream.
  3. **Database Under Attack** (*Database Security, SQLi*): Live, isolated in-memory **SQLite** sandbox (`node:sqlite`, strict `SELECT`-only) with Backend DevTools query inspector.
  4. **File Integrity Check & Malware Detective** (*Hashing, Integrity, Malware*): Simulated Linux SOC Terminal (`ls`, `cat`, `sha256sum`, `strings`, `grep`) with real cryptographic SHA-256 verification.
  5. **Crack the Code & PKI Kill-Switch** (*Cryptography, PKI & X.509 Digital Signatures*): Two-part final console combining a CyberChef-style interactive Cipher Workbench (Base64 + Vigenère + Caesar + ROT13 pipeline) with an X.509 Certificate & RSA-2048 signature verification console to deploy the authentic emergency patch.
- **Anti-Cheat Server-Side Validation**: No flags, answers, or future stage artifacts are ever shipped to the browser until prior stages are verified by the backend API.
- **Evidence Locker Sidebar**: Auto-catalogues every discovered IP, account, C2 ciphertext, hash, decryption key, and verified patch with one-click copy.
- **Progressive Hint System**: 2 hints per stage; each hint deducts `02:00` from the server-side timer and `-35` score points.
- **Live Instructor / Projector Dashboard (`/admin`)**: Real-time 1.5s spectator view showing active teams, countdown timers, 5-stage progress bars, failed attempts, hints used, scores, and live SOC telemetry.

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

## Instructor Walkthrough / Answer Key (CS290 Demo)

| Event | Owner | Topic | Solution |
| --- | --- | --- | --- |
| **Event 1** | Hammad Ali Tariq | Firewalls, IDS, CIA Triad | Attacker IP: `10.42.8.19` • Compromised Pillar: `Confidentiality` |
| **Event 2** | Fahad Abbas | Authentication & RBAC | Compromised Username: `m.hamza_lab` |
| **Event 3** | Tanseer Hayat | Live SQLite SQLi | Payload: `' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --` → copy `C2_DROP_01` Base64 payload |
| **Event 4** | Malik Abdullah Ali | Hashing & Malware | Run `cat known_good.sha256` & `sha256sum *` → Tampered File: `svc_registrar.bin` • Malware Type: `Ransomware` (reveals key `BLACKOUT`) |
| **Event 5** | Anza Tariq | Cryptography & PKI | Part A: `From Base64` → `Vigenère Decrypt` (key `BLACKOUT`) → Auth Code: `NUTECH-ABORT-9472` • Part B: Audit certs & deploy `PATCH-GAMMA` (`NUTECH-ROOT-CA-2026`, valid dates, matching SHA-256) |
