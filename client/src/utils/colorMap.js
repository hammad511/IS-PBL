// Semantic value-based color mapping (Splunk / Wazuh / CrowdStrike inspired)

export function getSeverityBadge(severity) {
  switch (severity) {
    case 'CRITICAL':
      return 'bg-red-950/80 text-red-300 border border-red-800/80';
    case 'WARN':
      return 'bg-amber-950/70 text-amber-300 border border-amber-800/70';
    case 'INFO':
    default:
      return 'bg-slate-800/80 text-slate-300 border border-slate-700';
  }
}

export function getActionColor(action) {
  switch (action) {
    case 'ALLOW':
      return 'text-emerald-400';
    case 'BLOCK':
      return 'text-orange-400 font-semibold';
    case 'ALERT':
      return 'text-red-400 font-semibold';
    default:
      return 'text-slate-300';
  }
}

export function getServiceBadge(service) {
  switch (service) {
    case 'DNS':
      return 'bg-indigo-950/70 text-indigo-300 border border-indigo-800/60';
    case 'HTTPS':
    case 'HTTP':
      return 'bg-sky-950/70 text-sky-300 border border-sky-800/60';
    case 'SSH':
      return 'bg-violet-950/70 text-violet-300 border border-violet-800/60';
    case 'POSTGRES':
      return 'bg-teal-950/70 text-teal-300 border border-teal-800/60';
    case 'IDS':
    case 'SYSLOG':
      return 'bg-rose-950/80 text-rose-300 border border-rose-800/70';
    case 'DLP':
      return 'bg-red-950/80 text-red-200 border border-red-700/80';
    case 'WAF':
    case 'FW':
      return 'bg-orange-950/70 text-orange-300 border border-orange-800/70';
    case 'IAM':
    case 'AUTH':
      return 'bg-fuchsia-950/70 text-fuchsia-300 border border-fuchsia-800/70';
    case 'SMTP':
    case 'SMTPS':
    case 'NTP':
    default:
      return 'bg-zinc-900 text-zinc-400 border border-zinc-700/70';
  }
}

export function getIpColor(ip) {
  if (!ip) return 'text-slate-300';
  if (ip.startsWith('10.42.0.')) return 'text-sky-400'; // Core infrastructure
  if (ip.startsWith('10.42.8.')) return 'text-amber-300'; // Lab subnet
  if (!ip.startsWith('10.42.')) return 'text-rose-400'; // External WAN IP
  return 'text-slate-300'; // Standard campus subnet
}

export function getRoleBadge(role) {
  if (!role) return 'bg-zinc-800 text-zinc-300 border border-zinc-700';
  if (role.includes('SUPER_ADMIN')) {
    return 'bg-red-950/80 text-red-300 border border-red-800/80';
  }
  if (role.includes('ADMIN')) {
    return 'bg-purple-950/70 text-purple-300 border border-purple-800/70';
  }
  if (role === 'FACULTY' || role === 'REGISTRAR_STAFF') {
    return 'bg-blue-950/70 text-blue-300 border border-blue-800/70';
  }
  if (role === 'LAB_ASSISTANT' || role === 'LIBRARY_STAFF') {
    return 'bg-teal-950/70 text-teal-300 border border-teal-800/70';
  }
  return 'bg-zinc-900 text-zinc-400 border border-zinc-700';
}

export function getTimerStyle(remainingSeconds, status) {
  if (status === 'VICTORY') {
    return 'bg-emerald-950/70 border-emerald-700 text-emerald-300';
  }
  if (status === 'EXPIRED' || remainingSeconds <= 300) {
    return 'bg-red-950/80 border-red-700 text-red-300';
  }
  if (remainingSeconds <= 900) {
    return 'bg-amber-950/60 border-amber-700/80 text-amber-300';
  }
  return 'bg-[#0d1016] border-[#2b3342] text-emerald-400';
}

export function getScoreColor(score) {
  if (score >= 750) return 'text-emerald-400';
  if (score >= 450) return 'text-amber-400';
  return 'text-red-400';
}

export function getStageAccent(stageNum) {
  const accents = {
    1: { badge: 'bg-sky-950/70 text-sky-300 border-sky-800/70', dot: 'bg-sky-400' },
    2: { badge: 'bg-purple-950/70 text-purple-300 border-purple-800/70', dot: 'bg-purple-400' },
    3: { badge: 'bg-amber-950/70 text-amber-300 border-amber-800/70', dot: 'bg-amber-400' },
    4: { badge: 'bg-orange-950/70 text-orange-300 border-orange-800/70', dot: 'bg-orange-400' },
    5: { badge: 'bg-indigo-950/70 text-indigo-300 border-indigo-800/70', dot: 'bg-indigo-400' },
    6: { badge: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/70', dot: 'bg-emerald-400' },
  };
  return accents[stageNum] || accents[1];
}
