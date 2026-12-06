import { DatabaseSync } from 'node:sqlite';
import { STAGE3_C2_PAYLOAD } from './artifacts.js';

let dbInstance = null;

function createSandboxDb() {
  const db = new DatabaseSync(':memory:');

  db.exec(`
    CREATE TABLE registrar_records (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE exfil_notes (
      id INTEGER PRIMARY KEY,
      tag TEXT NOT NULL,
      payload TEXT NOT NULL,
      hint TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
  `);

  const insertRecord = db.prepare(
    'INSERT INTO registrar_records (id, username, role, department, notes) VALUES (?, ?, ?, ?, ?)'
  );

  const records = [
    [1, 'a.rehman_sys', 'SYS_ADMIN', 'IT Infrastructure', 'Account locked by attacker at 02:15:14'],
    [2, 's.zahra_reg', 'FACULTY', 'Computer Science', 'CS290 Fall 2026 Exam Schedule archived'],
    [3, 'k.tariq_sec', 'SUPER_ADMIN', 'Security Ops', 'Primary SOC lead — emergency lockout triggered'],
    [4, 'f.javed_reg', 'REGISTRAR_STAFF', 'Registrar Office', 'Transcript verification batch #402'],
    [5, 'u.farooq_dba', 'DB_ADMIN', 'Database Ops', 'Nightly backup verified before breach'],
    [6, 'z.ali_std', 'STUDENT', 'BSCS-2024', 'Enrolled in CS290 Information Security'],
    [7, 'h.malik_lab', 'LAB_ASSISTANT', 'Networks Lab', 'Lab B-204 workstation maintenance'],
    [
      8,
      'm.hamza_lab',
      'SUPER_ADMIN [ESCALATED]',
      'CS Computer Lab',
      '[EXFIL_LOG] C2 drop relocated to hidden table: exfil_notes (columns: id, tag, payload, hint, timestamp). Use UNION SELECT to extract.',
    ],
  ];

  for (const r of records) {
    insertRecord.run(...r);
  }

  const insertExfil = db.prepare(
    'INSERT INTO exfil_notes (id, tag, payload, hint, timestamp) VALUES (?, ?, ?, ?, ?)'
  );

  insertExfil.run(
    901,
    'C2_DROP_01',
    STAGE3_C2_PAYLOAD,
    'Tampered binary planted in /var/registrar/bin/ — verify SHA-256 manifest & behavior trace to recover decryption key.',
    '2026-12-04 02:16:12'
  );
  insertExfil.run(
    902,
    'WIPER_NOTE',
    'TIMER_ARMED_30M',
    'Only a valid NUTECH-ROOT-CA-2026 signed kill-switch package can abort the wiper.',
    '2026-12-04 02:16:15'
  );

  return db;
}

export function getSandboxDb() {
  if (!dbInstance) {
    dbInstance = createSandboxDb();
  }
  return dbInstance;
}

const FORBIDDEN_SQL_REGEX =
  /\b(DROP|DELETE|INSERT|UPDATE|ALTER|CREATE|REPLACE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK)\b/i;

export function executeSandboxedQuery(rawInput) {
  const input = typeof rawInput === 'string' ? rawInput.slice(0, 400) : '';

  // Deliberately vulnerable SQL string concatenation for Stage 3 learning!
  const executedSql = `SELECT id, username, role, department, notes FROM registrar_records WHERE username = '${input}'`;

  // Safety guard: strictly read-only SELECT, no stacked destructive statements
  if (FORBIDDEN_SQL_REGEX.test(input) || input.includes(';')) {
    return {
      executedSql,
      rows: [],
      error:
        'SANDBOX GUARD: Only read-only SELECT / UNION SELECT queries are permitted in this isolated SQLite sandbox (DDL/DML and stacked statements are blocked).',
      blocked: true,
    };
  }

  try {
    const db = getSandboxDb();
    const rows = db.prepare(executedSql).all();
    // Convert null-prototype objects from node:sqlite to plain objects
    const plainRows = rows.map((row) => ({ ...row }));
    return {
      executedSql,
      rows: plainRows,
      error: null,
      blocked: false,
    };
  } catch (err) {
    return {
      executedSql,
      rows: [],
      error: `SQLite Error: ${err.message}`,
      blocked: false,
    };
  }
}
