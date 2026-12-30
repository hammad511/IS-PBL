// Matrix Hacker telemetry color mapping — Pitch-Black + Neon Green (#00ff41) + Cyan (#00e5ff) + Crimson (#ff003c)

export function getSeverityBadge(severity) {
  switch (severity) {
    case 'CRITICAL':
      return 'bg-[#ff003c]/20 text-[#ff6688] border border-[#ff003c]/55';
    case 'WARN':
      return 'bg-[#ffaa00]/20 text-[#ffd166] border border-[#ffaa00]/50';
    case 'INFO':
    default:
      return 'bg-[#00ff41]/12 text-[#7dff9e] border border-[#00ff41]/35';
  }
}

export function getActionColor(action) {
  switch (action) {
    case 'ALLOW':
      return 'text-[#00ff41] font-medium';
    case 'BLOCK':
      return 'text-[#ffaa00] font-semibold';
    case 'ALERT':
      return 'text-[#ff3366] font-semibold';
    default:
      return 'text-[#86d99a]';
  }
}

export function getServiceBadge(service) {
  switch (service) {
    case 'DNS':
    case 'HTTPS':
    case 'HTTP':
      return 'bg-[#00ff41]/12 text-[#7dff9e] border border-[#00ff41]/30';
    case 'SSH':
    case 'POSTGRES':
      return 'bg-[#00e5ff]/15 text-[#7ef2ff] border border-[#00e5ff]/35';
    case 'IDS':
    case 'SYSLOG':
    case 'DLP':
      return 'bg-[#ff003c]/20 text-[#ff7a99] border border-[#ff003c]/45';
    case 'WAF':
    case 'FW':
      return 'bg-[#ffaa00]/18 text-[#ffd166] border border-[#ffaa00]/40';
    case 'IAM':
    case 'AUTH':
      return 'bg-[#00e5ff]/15 text-[#7ef2ff] border border-[#00e5ff]/35';
    case 'SMTP':
    case 'SMTPS':
    case 'NTP':
    default:
      return 'bg-[#0a1a0f] text-[#86d99a] border border-[#1a4d28]';
  }
}

export function getIpColor(ip) {
  if (!ip) return 'text-[#86d99a]';
  if (ip.startsWith('10.42.0.')) return 'text-[#00ff41] font-medium'; // Core infrastructure
  if (ip.startsWith('10.42.8.')) return 'text-[#ffaa00] font-semibold'; // Lab subnet
  if (!ip.startsWith('10.42.')) return 'text-[#ff3366] font-medium'; // External WAN IP
  return 'text-[#d8ffe0]'; // Standard campus subnet
}

export function getRoleBadge(role) {
  if (!role) return 'bg-[#0a1a0f] text-[#86d99a] border border-[#1a4d28]';
  if (role.includes('SUPER_ADMIN')) {
    return 'bg-[#ff003c]/22 text-[#ff7a99] border border-[#ff003c]/55';
  }
  if (role.includes('ADMIN')) {
    return 'bg-[#ffaa00]/20 text-[#ffd166] border border-[#ffaa00]/45';
  }
  if (role === 'FACULTY' || role === 'REGISTRAR_STAFF') {
    return 'bg-[#00ff41]/15 text-[#7dff9e] border border-[#00ff41]/35';
  }
  if (role === 'LAB_ASSISTANT' || role === 'LIBRARY_STAFF') {
    return 'bg-[#00e5ff]/15 text-[#7ef2ff] border border-[#00e5ff]/35';
  }
  return 'bg-[#0a1a0f] text-[#86d99a] border border-[#1a4d28]';
}

export function getTimerStyle(remainingSeconds, status) {
  if (status === 'VICTORY') {
    return 'bg-[#00ff41]/18 border-[#00ff41]/55 text-[#7dff9e]';
  }
  if (status === 'EXPIRED' || remainingSeconds <= 300) {
    return 'bg-[#ff003c]/22 border-[#ff003c]/60 text-[#ff7a99]';
  }
  if (remainingSeconds <= 900) {
    return 'bg-[#ffaa00]/20 border-[#ffaa00]/50 text-[#ffd166]';
  }
  return 'bg-[#030804] border-[#1a5429] text-[#00ff41]';
}

export function getScoreColor(score) {
  if (score >= 750) return 'text-[#00ff41]';
  if (score >= 450) return 'text-[#ffaa00]';
  return 'text-[#ff3366]';
}

export function getStageAccent(stageNum) {
  const accents = {
    1: { badge: 'bg-[#00ff41]/15 text-[#7dff9e] border-[#00ff41]/40', dot: 'bg-[#00ff41]', text: 'text-[#00ff41]' },
    2: { badge: 'bg-[#00e5ff]/15 text-[#7ef2ff] border-[#00e5ff]/40', dot: 'bg-[#00e5ff]', text: 'text-[#00e5ff]' },
    3: { badge: 'bg-[#ffaa00]/15 text-[#ffd166] border-[#ffaa00]/40', dot: 'bg-[#ffaa00]', text: 'text-[#ffaa00]' },
    4: { badge: 'bg-[#ff003c]/18 text-[#ff7a99] border-[#ff003c]/45', dot: 'bg-[#ff003c]', text: 'text-[#ff3366]' },
    5: { badge: 'bg-[#00ff41]/18 text-[#7dff9e] border-[#00ff41]/50', dot: 'bg-[#00ff41]', text: 'text-[#00ff41]' },
  };
  return accents[stageNum] || accents[1];
}
