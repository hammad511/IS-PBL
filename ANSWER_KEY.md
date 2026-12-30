# Operation Blackout — Master Answer Key & Short Stage Details

- **Course:** CS290 — Information Security (Fall 2026) | **Instructor:** Syeda Wajiha Zahra
- **Group:** Group 9 | **Live Game:** https://is-pbl.vercel.app | **Instructor Console:** https://is-pbl.vercel.app/admin
- **Timer & Scoring:** `45:00` countdown | Max `1000 pts` (`5 × 150 = 750` stage pts + up to `250` time bonus; Hint = `-02:00 / -35 pts`; Wrong try = `-15 pts`)

---

## Quick Summary Table

| Stage | Owner (Roll No.) | Exact Answer(s) to Submit | Unlocks / Handoff |
| --- | --- | --- | --- |
| **Stage 1** | Hammad Ali Tariq (`f25605121`, Lead) | IP: `10.42.8.19`<br>CIA Pillar: `Confidentiality` | Logs `10.42.8.19` → unlocks Stage 2 |
| **Stage 2** | Fahad Abbas (`f25605131`) | Username: `m.hamza_lab` | Logs `m.hamza_lab` → unlocks Stage 3 |
| **Stage 3** | Tanseer Hayat (`f25605133`) | SQLi: `' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --`<br>Submit: `C2_DROP_01` Base64 (click **`Use`**) | Logs Base64 C2 + `/var/registrar/bin/` → unlocks Stage 4 |
| **Stage 4** | Malik Abdullah Ali (`f25605134`) | File: `svc_registrar.bin`<br>Malware: `Ransomware` | Recovers Vigenère Key **`BLACKOUT`** → unlocks Stage 5 |
| **Stage 5** | Anza Tariq (`f25605159`) | Pipeline: `From Base64` → `Vigenère Decrypt` (`BLACKOUT`)<br>Auth Code: `NUTECH-ABORT-9472`<br>Patch: `PATCH-GAMMA` | Aborts wiper → **VICTORY** & updates `/admin` |

---

## Stage-by-Stage Exact Answers & Short Details

### Stage 1: Network Intruder *(Hammad Ali Tariq — f25605121)*
- **Topic:** Firewalls, IDS, WAF, DLP & CIA Triad
- **Exact Answers:**
  - **Attacker Internal Pivot IP:** `10.42.8.19`
  - **Violated CIA Triad Pillar:** `Confidentiality`
- **Short Detail:** Click **`CRIT 7`** in the 60-event SIEM Log Explorer to filter out benign campus traffic and blocked external WAN bot scans (`198.51.100.44`, `203.0.113.88`). Internal CS lab workstation `10.42.8.19` ran TCP SYN port scans (Logs `1029–1032`), 25 SSH brute-force attempts (`1037`), pivoted to `/admin/auth` (`1039`), and exfiltrated `482 MB` of `fall2026_exam_records.tar.gz` (`1042`). Exposing secret exam data violates **Confidentiality**.

### Stage 2: Who Has Access? *(Fahad Abbas — f25605131)*
- **Topic:** Authentication, IAM & RBAC (Principle of Least Privilege)
- **Exact Answer:**
  - **Compromised Account Username:** `m.hamza_lab`
- **Short Detail:** Toggle **`Role Mismatches Only`** or search for Stage 1's IP `10.42.8.19`. Account `m.hamza_lab` (Muhammad Hamza, CS Computer Lab) shows 4 red flags: Base Role `LAB_ASSISTANT` escalated to `SUPER_ADMIN`, `MFA = OFF`, `Approval Ticket = NONE`, and login from `10.42.8.19` at `02:15:08` (confirmed in the IAM Audit Stream locking out real admins and opening the SQLite DB console).

### Stage 3: Database Under Attack *(Tanseer Hayat — f25605133)*
- **Topic:** Database Security & Live SQLite `UNION` SQL Injection
- **Exact SQLi Payloads:**
  - *Discovery (optional):* `m.hamza_lab` or `' OR 1=1 --` *(reveals hidden table `exfil_notes` with 5 columns)*
  - *Winning Query:*
    ```sql
    ' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --
    ```
- **Exact C2 Payload to Submit** *(click green **`Use`** button next to `C2_DROP_01`)*:
  ```text
  TFRMTkNLQ01EU19FUE5ESUJPRT0vYXJzL2oxL3lmZmNnZ3hxcy90Y3pydi1nd2p4cyB8IExVVlJfUUlXRj1ZVVZPUUItVENaUlYtOTQ3MiB8IE1TTE1fRFk9cGNkcWIuZ3ZlZWVyLnN4bi5xdiB8IENDPVhJTlhEUy1SUVlILVdULTIwMjY=
  ```
- **Short Detail:** Backend DevTools reveals unsanitized SQL string concatenation (`WHERE username = '${req.body.query}'`) projecting 5 columns. Injecting the 5-column `UNION SELECT` dumps `exfil_notes` (read-only sandbox safely blocks `DROP`/`DELETE`/`UPDATE`/`;`), extracting the encrypted C2 drop and pointing to `/var/registrar/bin/`.

### Stage 4: File Integrity & Malware Detective *(Malik Abdullah Ali — f25605134)*
- **Topic:** Cryptographic Hashing (SHA-256) & Malware / EDR Analysis
- **Commands to Run in Linux Shell:**
  ```bash
  ls -la
  cat known_good.sha256
  sha256sum *
  cat behavior_trace.log
  ```
- **Exact Answers:**
  - **Tampered Binary Filename:** `svc_registrar.bin`
  - **Malware Family:** `Ransomware`
- **Short Detail:** Comparing live `sha256sum *` against `known_good.sha256` proves 4 binaries match while `svc_registrar.bin` fails integrity (`239c7ce7...6be324c` expected vs. `08b82dee...74813dd` live, modified Dec 04 `02:16`). `behavior_trace.log` reveals AES-256-CBC file encryption (`*.blackout_locked`), a `4.5 BTC` ransom note, and SMB/445 spread = **Ransomware**. Submitting recovers Stage 5 Vigenère key **`BLACKOUT`**.

### Stage 5: Crack the Code & PKI Kill-Switch *(Anza Tariq — f25605159)*
- **Topic:** Applied Cryptography (Base64 + Vigenère) & PKI (X.509 Certificates & RSA-2048 Digital Signatures)
- **Part A (Cipher Workbench):**
  - Pipeline: **`From Base64`** *(pre-added)* → **`+ Vigenère Decrypt`** with Key **`BLACKOUT`**
  - Decoded Plaintext:
    ```text
    KILLSWITCH_ENDPOINT=/api/v1/emergency/abort-wiper | AUTH_CODE=NUTECH-ABORT-9472 | CERT_CN=patch.nutech.edu.pk | CA=NUTECH-ROOT-CA-2026
    ```
  - Click **`Fill Auth Code Below`**.
- **Part B (X.509 Certificate Audit — Incident Date `2026-12-04`):**
  - `PATCH-ALPHA`: **FAIL** — Expired on `2025-11-30`.
  - `PATCH-BETA`: **FAIL** — Untrusted `Self-Signed-Shadow-CA` + SHA-256 Payload/Signature Digest Mismatch (tampered).
  - `PATCH-GAMMA`: **PASS** — Trusted `NUTECH-ROOT-CA-2026`, valid `2026-01-01 → 2027-12-31`, matching RSA-2048 SHA-256 digest.
- **Exact Final Submission (click red `Abort Wiper`):**
  - **Selected Patch Package:** `PATCH-GAMMA`
  - **Kill-Switch Auth Code:** `NUTECH-ABORT-9472`
- **Short Detail:** Neutralizes the wiper, completes the 5-event kill chain with the Post-Incident CS290 Learning Summary, and records the team's final score on `/admin`.
