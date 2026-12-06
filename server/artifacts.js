import crypto from 'node:crypto';

// ---------------------------------------------------------------------------
// Cryptographic helpers (deterministic Vigenère + Base64 for Stage 3 -> 5)
// ---------------------------------------------------------------------------
export function vigenereEncrypt(plaintext, key) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
  let keyIndex = 0;
  let result = '';
  for (const ch of plaintext) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      const shift = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
      keyIndex++;
    } else if (code >= 97 && code <= 122) {
      const shift = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
      keyIndex++;
    } else {
      result += ch;
    }
  }
  return result;
}

export function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

// ---------------------------------------------------------------------------
// Core Incident Constants (Server-side source of truth — never exposed early)
// ---------------------------------------------------------------------------
export const INCIDENT_META = {
  operationName: 'Operation Blackout — The Registrar Breach',
  incidentId: 'INC-2026-0214',
  organization: 'National University of Technology (NUTECH)',
  course: 'CS290 — Information Security',
  incidentDate: '2026-12-04',
  breachTime: '02:14:00 AM',
  durationSeconds: 30 * 60, // 30 minutes
  hintPenaltySeconds: 120,  // 2 minutes per hint
};

export const STAGE5_KEY = 'BLACKOUT';
export const STAGE5_PLAINTEXT =
  'KILLSWITCH_ENDPOINT=/api/v1/emergency/abort-wiper | AUTH_CODE=NUTECH-ABORT-9472 | CERT_CN=patch.nutech.edu.pk | CA=NUTECH-ROOT-CA-2026';

export const STAGE3_C2_VIGENERE = vigenereEncrypt(STAGE5_PLAINTEXT, STAGE5_KEY);
export const STAGE3_C2_PAYLOAD = Buffer.from(STAGE3_C2_VIGENERE, 'utf8').toString('base64');

// ---------------------------------------------------------------------------
// Stage 1: 60 Realistic SIEM / Firewall / IDS Logs
// ---------------------------------------------------------------------------
export const STAGE1_LOGS = [
  { id: 1001, timestamp: '02:02:11', srcIp: '10.42.1.14', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: lms.nutech.edu.pk' },
  { id: 1002, timestamp: '02:02:19', srcIp: '10.42.4.22', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Student session keepalive on LMS portal' },
  { id: 1003, timestamp: '02:02:44', srcIp: '10.42.2.8', dstIp: '10.42.0.3', port: 123, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'NTP', message: 'Clock synchronization with campus stratum-2 server' },
  { id: 1004, timestamp: '02:03:05', srcIp: '10.42.3.41', dstIp: '10.42.0.18', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Digital library journal fetch (IEEE Xplore proxy)' },
  { id: 1005, timestamp: '02:03:27', srcIp: '10.42.0.20', dstIp: '10.42.0.21', port: 5432, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'POSTGRES', message: 'Scheduled nightly replication heartbeat OK' },
  { id: 1006, timestamp: '02:03:52', srcIp: '10.42.5.11', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'SRV lookup: _ldap._tcp.nutech.internal' },
  { id: 1007, timestamp: '02:04:10', srcIp: '10.42.1.33', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Assignment PDF submission uploaded (1.4 MB)' },
  { id: 1008, timestamp: '02:04:39', srcIp: '10.42.6.12', dstIp: '10.42.0.25', port: 25, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'SMTP', message: 'Internal mail relay: automated attendance digest' },
  { id: 1009, timestamp: '02:05:01', srcIp: '10.42.0.12', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Health-check probe from load balancer: 200 OK' },
  { id: 1010, timestamp: '02:05:18', srcIp: '10.42.4.77', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'GET /api/courses/CS290/syllabus 200 OK' },
  { id: 1011, timestamp: '02:05:44', srcIp: '10.42.2.19', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'PTR query for 10.42.0.15' },
  { id: 1012, timestamp: '02:06:03', srcIp: '10.42.7.5', dstIp: '10.42.0.30', port: 80, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTP', message: 'Redirect HTTP -> HTTPS campus intranet' },
  { id: 1013, timestamp: '02:06:29', srcIp: '10.42.0.5', dstIp: '10.42.0.10', port: 22, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'SSH', message: 'Scheduled ansible config verification (key auth: a.rehman_sys)' },
  { id: 1014, timestamp: '02:06:51', srcIp: '10.42.3.12', dstIp: '10.42.0.18', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Library SSO token refresh succeeded' },
  { id: 1015, timestamp: '02:07:14', srcIp: '10.42.1.58', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Video lecture stream chunk fetched (CS290_Week9.mp4)' },
  { id: 1016, timestamp: '02:07:38', srcIp: '198.51.100.44', dstIp: '10.42.0.1', port: 23, protocol: 'TCP', action: 'BLOCK', severity: 'WARN', service: 'TELNET', message: 'Perimeter FW dropped external internet Telnet bot scan' },
  { id: 1017, timestamp: '02:08:02', srcIp: '10.42.4.19', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: mail.nutech.edu.pk' },
  { id: 1018, timestamp: '02:08:25', srcIp: '10.42.5.40', dstIp: '10.42.0.25', port: 587, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'SMTPS', message: 'Faculty newsletter queued for delivery' },
  { id: 1019, timestamp: '02:08:50', srcIp: '10.42.2.31', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'GET /dashboard/grades 200 OK' },
  { id: 1020, timestamp: '02:09:11', srcIp: '10.42.0.20', dstIp: '10.42.0.21', port: 5432, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'POSTGRES', message: 'WAL archive segment 000000010000000A synced' },
  { id: 1021, timestamp: '02:09:37', srcIp: '203.0.113.88', dstIp: '10.42.0.1', port: 3389, protocol: 'TCP', action: 'BLOCK', severity: 'WARN', service: 'RDP', message: 'Perimeter FW blocked external RDP probe (GeoIP: unknown)' },
  { id: 1022, timestamp: '02:10:00', srcIp: '10.42.0.12', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Health-check probe from load balancer: 200 OK' },
  { id: 1023, timestamp: '02:10:21', srcIp: '10.42.6.9', dstIp: '10.42.0.3', port: 123, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'NTP', message: 'NTP drift adjustment +0.002s' },
  { id: 1024, timestamp: '02:10:48', srcIp: '10.42.1.82', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Quiz autosave checkpoint stored' },
  { id: 1025, timestamp: '02:11:15', srcIp: '10.42.3.27', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: github.com' },
  { id: 1026, timestamp: '02:11:42', srcIp: '10.42.7.18', dstIp: '10.42.0.18', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'PDF thesis archive read request' },
  { id: 1027, timestamp: '02:12:09', srcIp: '10.42.4.63', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'User logout completed cleanly' },
  { id: 1028, timestamp: '02:12:33', srcIp: '10.42.2.15', dstIp: '10.42.0.25', port: 465, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'SMTPS', message: 'Password expiry reminder sent' },
  { id: 1029, timestamp: '02:13:01', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 22, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'IDS', message: 'IDS_SYN_SCAN: Rapid TCP SYN probe detected on port 22 (registrar-core)' },
  { id: 1030, timestamp: '02:13:02', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 80, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'IDS', message: 'IDS_SYN_SCAN: Rapid TCP SYN probe detected on port 80 (registrar-core)' },
  { id: 1031, timestamp: '02:13:02', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'IDS', message: 'IDS_SYN_SCAN: Rapid TCP SYN probe detected on port 443 (registrar-core)' },
  { id: 1032, timestamp: '02:13:03', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 445, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'IDS', message: 'IDS_SYN_SCAN: Rapid TCP SYN probe detected on port 445/SMB (registrar-core)' },
  { id: 1033, timestamp: '02:13:04', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 3306, protocol: 'TCP', action: 'BLOCK', severity: 'WARN', service: 'FW', message: 'Internal FW blocked unauthorized MySQL probe from lab subnet' },
  { id: 1034, timestamp: '02:13:18', srcIp: '10.42.1.44', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: portal.nutech.edu.pk' },
  { id: 1035, timestamp: '02:13:35', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 22, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'SSH', message: 'Failed password for root from 10.42.8.19 (attempt 14/20)' },
  { id: 1036, timestamp: '02:13:39', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 22, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'SSH', message: 'Failed password for admin from 10.42.8.19 (attempt 19/20)' },
  { id: 1037, timestamp: '02:13:44', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 22, protocol: 'TCP', action: 'BLOCK', severity: 'CRITICAL', service: 'IDS', message: 'BRUTE_FORCE_ALERT: 25 failed SSH auth attempts in 12s from internal pivot host 10.42.8.19' },
  { id: 1038, timestamp: '02:13:58', srcIp: '10.42.5.19', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Faculty course material sync completed' },
  { id: 1039, timestamp: '02:14:05', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALERT', severity: 'CRITICAL', service: 'WAF', message: 'ANOMALOUS_PIVOT: Lab workstation 10.42.8.19 accessed restricted /admin/auth endpoint' },
  { id: 1040, timestamp: '02:14:19', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'WARN', service: 'AUTH', message: 'Session token issued to 10.42.8.19 on registrar-core (off-hours access)' },
  { id: 1041, timestamp: '02:14:31', srcIp: '10.42.2.64', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard AAAA lookup: nutech.edu.pk' },
  { id: 1042, timestamp: '02:14:49', srcIp: '10.42.0.10', dstIp: '10.42.8.19', port: 443, protocol: 'TCP', action: 'ALERT', severity: 'CRITICAL', service: 'DLP', message: 'DATA_EXFILTRATION: Unauthorized transfer of fall2026_exam_records.tar.gz (482 MB) — confidential exam data exposed' },
  { id: 1043, timestamp: '02:15:00', srcIp: '10.42.0.12', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Health-check probe from load balancer: 200 OK' },
  { id: 1044, timestamp: '02:15:08', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 443, protocol: 'TCP', action: 'ALERT', severity: 'CRITICAL', service: 'IAM', message: 'PRIVILEGE_ESCALATION: Role modified to SUPER_ADMIN without approval ticket (origin: 10.42.8.19)' },
  { id: 1045, timestamp: '02:15:22', srcIp: '10.42.3.50', dstIp: '10.42.0.18', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'GET /library/search?q=cryptography 200 OK' },
  { id: 1046, timestamp: '02:15:39', srcIp: '10.42.1.12', dstIp: '10.42.0.3', port: 123, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'NTP', message: 'NTP poll interval synced' },
  { id: 1047, timestamp: '02:15:54', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 8080, protocol: 'TCP', action: 'ALERT', severity: 'WARN', service: 'WAF', message: 'SQLi signature suspected on /legacy/registrar-lookup from 10.42.8.19' },
  { id: 1048, timestamp: '02:16:07', srcIp: '10.42.4.11', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'GET /api/notifications 200 OK' },
  { id: 1049, timestamp: '02:16:15', srcIp: '10.42.8.19', dstIp: '10.42.0.10', port: 445, protocol: 'TCP', action: 'ALERT', severity: 'CRITICAL', service: 'IDS', message: 'LATERAL_MOVEMENT: Suspicious binary write to /var/registrar/bin/ over SMB' },
  { id: 1050, timestamp: '02:16:28', srcIp: '10.42.6.24', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: scholar.google.com' },
  { id: 1051, timestamp: '02:16:41', srcIp: '10.42.0.10', dstIp: '185.220.101.47', port: 443, protocol: 'TCP', action: 'ALERT', severity: 'CRITICAL', service: 'IDS', message: 'C2_BEACON_DETECTED: Outbound encrypted beacon from registrar-core after binary modification' },
  { id: 1052, timestamp: '02:16:55', srcIp: '10.42.2.9', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'Student profile avatar cached' },
  { id: 1053, timestamp: '02:17:10', srcIp: '10.42.0.20', dstIp: '10.42.0.21', port: 5432, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'POSTGRES', message: 'Database vacuum analyze completed' },
  { id: 1054, timestamp: '02:17:29', srcIp: '192.0.2.99', dstIp: '10.42.0.1', port: 80, protocol: 'TCP', action: 'BLOCK', severity: 'WARN', service: 'WAF', message: 'External crawler blocked by rate limiter' },
  { id: 1055, timestamp: '02:17:44', srcIp: '10.42.5.7', dstIp: '10.42.0.25', port: 25, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'SMTP', message: 'System cron report delivered to ops@nutech.edu.pk' },
  { id: 1056, timestamp: '02:18:02', srcIp: '10.42.3.18', dstIp: '10.42.0.2', port: 53, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'DNS', message: 'Standard A-record lookup: docs.python.org' },
  { id: 1057, timestamp: '02:18:19', srcIp: '10.42.1.90', dstIp: '10.42.0.15', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'GET /calendar/exams 200 OK' },
  { id: 1058, timestamp: '02:18:36', srcIp: '10.42.7.21', dstIp: '10.42.0.3', port: 123, protocol: 'UDP', action: 'ALLOW', severity: 'INFO', service: 'NTP', message: 'Clock offset verified within 1ms' },
  { id: 1059, timestamp: '02:18:52', srcIp: '10.42.4.30', dstIp: '10.42.0.18', port: 443, protocol: 'TCP', action: 'ALLOW', severity: 'INFO', service: 'HTTPS', message: 'E-book checkout token renewed' },
  { id: 1060, timestamp: '02:19:05', srcIp: '10.42.0.10', dstIp: '10.42.0.5', port: 514, protocol: 'UDP', action: 'ALERT', severity: 'CRITICAL', service: 'SYSLOG', message: 'EMERGENCY_ALERT: Wiper countdown armed on registrar-core! SOC intervention required.' },
];

// ---------------------------------------------------------------------------
// Stage 2: RBAC Permission Matrix & Session Audit Logs
// ---------------------------------------------------------------------------
export const STAGE2_RBAC = {
  accounts: [
    { username: 'a.rehman_sys', fullName: 'Ahmed Rehman', department: 'IT Infrastructure', baseRole: 'SYS_ADMIN', currentRole: 'SYS_ADMIN', permissions: ['sys:read', 'sys:patch', 'net:config'], mfaEnabled: true, approvalTicket: 'CHG-2026-0112', lastLoginIp: '10.42.0.5', lastLoginTime: '02:06:29' },
    { username: 's.zahra_reg', fullName: 'Syeda Wajiha Zahra', department: 'Computer Science', baseRole: 'FACULTY', currentRole: 'FACULTY', permissions: ['lms:grade', 'course:edit', 'exam:view_own'], mfaEnabled: true, approvalTicket: 'N/A', lastLoginIp: '10.42.5.19', lastLoginTime: '02:13:58' },
    { username: 'k.tariq_sec', fullName: 'Kamran Tariq', department: 'Security Operations', baseRole: 'SUPER_ADMIN', currentRole: 'SUPER_ADMIN', permissions: ['*:*', 'siem:admin', 'iam:audit'], mfaEnabled: true, approvalTicket: 'CHG-2026-0004', lastLoginIp: '10.42.0.8', lastLoginTime: '01:40:12' },
    { username: 'f.javed_reg', fullName: 'Fatima Javed', department: 'Registrar Office', baseRole: 'REGISTRAR_STAFF', currentRole: 'REGISTRAR_STAFF', permissions: ['records:read', 'records:update', 'transcript:issue'], mfaEnabled: true, approvalTicket: 'CHG-2026-0089', lastLoginIp: '10.42.2.15', lastLoginTime: '23:10:04' },
    { username: 'm.hamza_lab', fullName: 'Muhammad Hamza', department: 'CS Computer Lab', baseRole: 'LAB_ASSISTANT', currentRole: 'SUPER_ADMIN', permissions: ['*:*', 'db:query', 'db:export', 'sys:exec'], mfaEnabled: false, approvalTicket: 'NONE', lastLoginIp: '10.42.8.19', lastLoginTime: '02:15:08' },
    { username: 'u.farooq_dba', fullName: 'Usman Farooq', department: 'Database Ops', baseRole: 'DB_ADMIN', currentRole: 'DB_ADMIN', permissions: ['db:backup', 'db:read', 'db:migrate'], mfaEnabled: true, approvalTicket: 'CHG-2026-0105', lastLoginIp: '10.42.0.20', lastLoginTime: '01:55:00' },
    { username: 'z.ali_std', fullName: 'Zainab Ali', department: 'BSCS-2024', baseRole: 'STUDENT', currentRole: 'STUDENT', permissions: ['lms:view', 'grades:view_own'], mfaEnabled: false, approvalTicket: 'N/A', lastLoginIp: '10.42.1.33', lastLoginTime: '02:04:10' },
    { username: 'h.malik_lab', fullName: 'Hassan Malik', department: 'Networks Lab', baseRole: 'LAB_ASSISTANT', currentRole: 'LAB_ASSISTANT', permissions: ['lab:schedule_read', 'lab:inventory'], mfaEnabled: true, approvalTicket: 'N/A', lastLoginIp: '10.42.8.11', lastLoginTime: '21:30:45' },
    { username: 'n.siddiqui_lib', fullName: 'Nadia Siddiqui', department: 'Central Library', baseRole: 'LIBRARY_STAFF', currentRole: 'LIBRARY_STAFF', permissions: ['library:catalog', 'library:checkout'], mfaEnabled: true, approvalTicket: 'N/A', lastLoginIp: '10.42.3.12', lastLoginTime: '02:06:51' },
    { username: 'b.khan_net', fullName: 'Bilal Khan', department: 'Network Ops', baseRole: 'NET_ADMIN', currentRole: 'NET_ADMIN', permissions: ['fw:read', 'vpn:manage', 'dns:edit'], mfaEnabled: true, approvalTicket: 'CHG-2026-0098', lastLoginIp: '10.42.0.12', lastLoginTime: '00:45:19' },
  ],
  auditLogs: [
    { timestamp: '00:45:19', actor: 'b.khan_net', action: 'LOGIN_SUCCESS', target: 'vpn-gateway', sourceIp: '10.42.0.12', ticket: 'CHG-2026-0098', status: 'OK' },
    { timestamp: '01:40:12', actor: 'k.tariq_sec', action: 'ROLE_VERIFY', target: 'k.tariq_sec (SUPER_ADMIN)', sourceIp: '10.42.0.8', ticket: 'CHG-2026-0004', status: 'OK' },
    { timestamp: '01:55:00', actor: 'u.farooq_dba', action: 'DB_SNAPSHOT', target: 'registrar_prod', sourceIp: '10.42.0.20', ticket: 'CHG-2026-0105', status: 'OK' },
    { timestamp: '02:06:29', actor: 'a.rehman_sys', action: 'SSH_KEY_AUTH', target: 'registrar-core', sourceIp: '10.42.0.5', ticket: 'CHG-2026-0112', status: 'OK' },
    { timestamp: '02:14:19', actor: 'm.hamza_lab', action: 'AUTH_BYPASS_TOKEN', target: 'registrar-core:/admin/auth', sourceIp: '10.42.8.19', ticket: 'NONE', status: 'ANOMALY' },
    { timestamp: '02:15:08', actor: 'm.hamza_lab', action: 'ROLE_ESCALATION', target: 'LAB_ASSISTANT -> SUPER_ADMIN', sourceIp: '10.42.8.19', ticket: 'NONE', status: 'CRITICAL' },
    { timestamp: '02:15:14', actor: 'm.hamza_lab', action: 'ADMIN_LOCKOUT', target: 'k.tariq_sec, a.rehman_sys', sourceIp: '10.42.8.19', ticket: 'NONE', status: 'CRITICAL' },
    { timestamp: '02:15:42', actor: 'm.hamza_lab', action: 'DB_CONSOLE_OPEN', target: 'legacy-registrar-sqlite', sourceIp: '10.42.8.19', ticket: 'NONE', status: 'CRITICAL' },
  ],
};

// ---------------------------------------------------------------------------
// Stage 4: Virtual Linux File System (/var/registrar/bin/) with REAL SHA-256
// ---------------------------------------------------------------------------
const CLEAN_AUTHD = `ELF64_NUTECH_BIN::authd v2.4.1\nBUILD=2026-09-10\nMODULE=PAM_OAUTH_BRIDGE\nSTATUS=SIGNED_CLEAN\n`;
const CLEAN_GRADESYNC = `ELF64_NUTECH_BIN::grade_sync v1.9.0\nBUILD=2026-09-12\nMODULE=LMS_REGISTRAR_SYNC\nSTATUS=SIGNED_CLEAN\n`;
const CLEAN_BACKUP = `ELF64_NUTECH_BIN::backup_agent v3.1.2\nBUILD=2026-10-01\nMODULE=INCREMENTAL_SNAPSHOT\nSTATUS=SIGNED_CLEAN\n`;
const CLEAN_NETMON = `ELF64_NUTECH_BIN::net_monitor v1.4.8\nBUILD=2026-08-22\nMODULE=SNMP_TELEMETRY\nSTATUS=SIGNED_CLEAN\n`;
const CLEAN_SVC_REGISTRAR = `ELF64_NUTECH_BIN::svc_registrar v4.0.3\nBUILD=2026-10-15\nMODULE=CORE_REGISTRAR_DAEMON\nSTATUS=SIGNED_CLEAN\n`;

const TAMPERED_SVC_REGISTRAR = `ELF64_NUTECH_BIN::svc_registrar v4.0.3 [MODIFIED_02:16:15]\n` +
  `[EMBEDDED_STRINGS]\n` +
  `cipher_mode=AES-256-CBC\n` +
  `target_dir=/data/exams/fall2026/\n` +
  `append_ext=.blackout_locked\n` +
  `ransom_note=README_RESTORE_FILES.txt\n` +
  `ransom_demand=SEND 4.5 BTC TO WALLET bc1q9xblackout7721 WITHIN 24 HOURS OR KEYS ARE WIPED\n` +
  `lateral_spread=SMB_PORT_445_SCANNER_ENABLED\n` +
  `wiper_timer=1800s\n` +
  `c2_host=185.220.101.47:443\n`;

const KNOWN_GOOD_MANIFEST = [
  `${sha256(CLEAN_AUTHD)}  authd.bin`,
  `${sha256(CLEAN_GRADESYNC)}  grade_sync.bin`,
  `${sha256(CLEAN_BACKUP)}  backup_agent.bin`,
  `${sha256(CLEAN_NETMON)}  net_monitor.bin`,
  `${sha256(CLEAN_SVC_REGISTRAR)}  svc_registrar.bin`,
].join('\n') + '\n';

const BEHAVIOR_TRACE_LOG = `=== NUTECH SANDBOX EDR BEHAVIOR TRACE (02:16:18 AM) ===
[PROC] Binary executed: /var/registrar/bin/svc_registrar.bin (PID 4819)
[FILE] Enumerating /data/exams/fall2026/ (312 files matched)
[CRYPTO] Generating per-file AES-256-CBC key; encrypting exam archives -> *.blackout_locked
[FILE] Dropped ransom note: /data/exams/README_RESTORE_FILES.txt ("Pay 4.5 BTC to recover university records")
[NET]  Attempting lateral propagation over TCP/445 (SMB) to 10.42.0.0/24
[NET]  Outbound C2 check-in -> 185.220.101.47:443 (encrypted with Vigenere + Base64)
[WARN] Dead-man switch armed: destructive wiper triggers when countdown reaches 00:00
=== END TRACE ===
`;

export const STAGE4_FILES = {
  'authd.bin': CLEAN_AUTHD,
  'grade_sync.bin': CLEAN_GRADESYNC,
  'backup_agent.bin': CLEAN_BACKUP,
  'net_monitor.bin': CLEAN_NETMON,
  'svc_registrar.bin': TAMPERED_SVC_REGISTRAR,
  'known_good.sha256': KNOWN_GOOD_MANIFEST,
  'behavior_trace.log': BEHAVIOR_TRACE_LOG,
};

// ---------------------------------------------------------------------------
// Stage 6: 3 X.509 Certificates & Signed Emergency Patches
// ---------------------------------------------------------------------------
const PATCH_ALPHA_HASH = sha256('NUTECH_EMERGENCY_PATCH_ALPHA_2025');
const PATCH_BETA_ACTUAL_HASH = sha256('NUTECH_TAMPERED_PATCH_BETA_2026_ROGUE');
const PATCH_BETA_SIGNED_HASH = sha256('NUTECH_ORIGINAL_PATCH_BETA_2026');
const PATCH_GAMMA_HASH = sha256('NUTECH_EMERGENCY_KILLSWITCH_PATCH_GAMMA_2026_VERIFIED');

export const STAGE6_CERTIFICATES = [
  {
    patchId: 'PATCH-ALPHA',
    fileName: 'emergency_abort_v1.2.pkg',
    subjectCN: 'patch.nutech.edu.pk',
    organization: 'National University of Technology',
    issuerCA: 'NUTECH-ROOT-CA-2026',
    serialNumber: '4A:89:F1:02:7C:E0:19:B4',
    signatureAlgorithm: 'SHA256withRSA (2048-bit)',
    validFrom: '2024-11-30',
    validTo: '2025-11-30',
    payloadSha256: PATCH_ALPHA_HASH,
    signedDigestSha256: PATCH_ALPHA_HASH,
    fingerprint: '9F:12:4C:8E:3B:71:A0:55:D9:02:11:FE:44:8A:C7:20',
    notes: 'Legacy hotfix bundle signed by NUTECH Root CA.',
  },
  {
    patchId: 'PATCH-BETA',
    fileName: 'registrar_restore_hotfix.pkg',
    subjectCN: 'patch.nutech.edu.pk',
    organization: 'NUTECH Emergency Ops (Unverified)',
    issuerCA: 'Self-Signed-Shadow-CA',
    serialNumber: 'DE:AD:BE:EF:13:37:00:42',
    signatureAlgorithm: 'SHA256withRSA (2048-bit)',
    validFrom: '2026-01-01',
    validTo: '2027-06-01',
    payloadSha256: PATCH_BETA_ACTUAL_HASH,
    signedDigestSha256: PATCH_BETA_SIGNED_HASH,
    fingerprint: '77:AC:09:FE:12:34:56:78:9A:BC:DE:F0:11:22:33:44',
    notes: 'Recently uploaded patch package found in /tmp/staging.',
  },
  {
    patchId: 'PATCH-GAMMA',
    fileName: 'nutech_killswitch_v2.6.pkg',
    subjectCN: 'patch.nutech.edu.pk',
    organization: 'National University of Technology',
    issuerCA: 'NUTECH-ROOT-CA-2026',
    serialNumber: '7E:31:A4:90:5B:22:C8:0F',
    signatureAlgorithm: 'SHA256withRSA (2048-bit)',
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    payloadSha256: PATCH_GAMMA_HASH,
    signedDigestSha256: PATCH_GAMMA_HASH,
    fingerprint: '3C:88:E1:7A:45:90:B2:1F:6D:0E:99:41:A8:C3:52:7B',
    notes: 'Official signed kill-switch binary for /api/v1/emergency/abort-wiper.',
  },
];

// ---------------------------------------------------------------------------
// Stage Metadata, Progressive Hints (-2 min each), and Learning Summary
// ---------------------------------------------------------------------------
export const STAGE_HINTS = {
  1: [
    'Filter the SIEM logs by Severity = CRITICAL or Action = ALERT. Ignore external perimeter blocks (198.51.x / 203.0.x) and look for an internal 10.42.x.x host running a SYN scan and SSH brute-force against registrar-core (10.42.0.10).',
    'Look at log IDs 1029–1042: internal workstation 10.42.8.19 scanned ports, brute-forced SSH, and exfiltrated fall2026_exam_records.tar.gz. Unauthorized disclosure of secret exam data violates the Confidentiality pillar of the CIA Triad.',
  ],
  2: [
    'Filter or scan the RBAC Permission Matrix and Audit Logs for the attacker IP you found in Stage 1 (10.42.8.19). Check the Approval Ticket column for "NONE".',
    'Compare Base Role vs Current Role: a LAB_ASSISTANT account (m.hamza_lab) was escalated to SUPER_ADMIN at 02:15:08 with no change ticket (NONE) and MFA disabled.',
  ],
  3: [
    'Open the Backend DevTools / Query Logs tab to see the vulnerable SQL string concatenation. First try injecting: \' OR 1=1 -- into the search box to dump all rows in registrar_records.',
    'The m.hamza_lab row reveals a hidden table named exfil_notes with 5 columns (id, tag, payload, hint, timestamp). Run: \' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes -- and copy the Base64 payload from C2_DROP_01.',
  ],
  4: [
    'Run `ls` to list the directory, `cat known_good.sha256` to see the trusted hashes, and `sha256sum *` to compute live hashes of all binaries. Spot which binary hash does not match!',
    'svc_registrar.bin has a mismatched SHA-256 hash. Run `cat behavior_trace.log` or `strings svc_registrar.bin` — it encrypts files with AES-256, drops a BTC ransom note, and spreads via SMB: that is classic Ransomware.',
  ],
  5: [
    'The intercepted C2 payload from Stage 3 is layered: first decode it with "From Base64", then decrypt the resulting text using "Vigenère Decrypt".',
    'Use the decryption key recovered from Stage 4 (BLACKOUT) in the Vigenère Decrypt step after From Base64. Extract the AUTH_CODE value (starts with NUTECH-ABORT-...).',
  ],
  6: [
    'Cross-check all 3 X.509 certificates against the C2 intel (Expected CN: patch.nutech.edu.pk, Trusted CA: NUTECH-ROOT-CA-2026), today\'s incident date (2026-12-04), and run the RSA Signature Verifier on each patch.',
    'PATCH-ALPHA expired in 2025, and PATCH-BETA is self-signed with a mismatched SHA-256 payload digest. Only PATCH-GAMMA passes CA trust, validity dates, and signature integrity.',
  ],
};

export const LEARNING_SUMMARY = [
  {
    stage: 1,
    title: 'Network Intruder',
    topic: 'Firewalls, IDS & CIA Triad',
    takeaway: 'Analyzed SIEM/IDS logs to distinguish normal campus traffic from internal port scanning, SSH brute-forcing, and confidential data exfiltration.',
  },
  {
    stage: 2,
    title: 'Who Has Access?',
    topic: 'Authentication & RBAC',
    takeaway: 'Audited an RBAC permission matrix and session logs to detect unauthorized privilege escalation (Principle of Least Privilege violation).',
  },
  {
    stage: 3,
    title: 'Database Under Attack',
    topic: 'Database Security & SQL Injection',
    takeaway: 'Exploited unsanitized SQL string concatenation in a live SQLite sandbox via UNION-based SQLi — demonstrating why parameterized queries are mandatory.',
  },
  {
    stage: 4,
    title: 'File Integrity & Malware Detective',
    topic: 'Cryptographic Hashing & Malware Analysis',
    takeaway: 'Used SHA-256 digests to detect binary tampering against a known-good manifest and classified ransomware behavior from EDR traces.',
  },
  {
    stage: 5,
    title: 'Crack the Code',
    topic: 'Applied Cryptography',
    takeaway: 'Reversed a multi-layer Base64 + Vigenère cipher using recovered key material to decode an intercepted C2 instruction.',
  },
  {
    stage: 6,
    title: 'Digital Identity — Kill-Switch',
    topic: 'PKI, X.509 Certificates & Digital Signatures',
    takeaway: 'Validated certificate chains, issuer trust, expiration windows, and SHA-256 signature digests to reject forged/expired patches.',
  },
];
