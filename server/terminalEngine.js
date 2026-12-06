import { STAGE4_FILES, sha256 } from './artifacts.js';

const FILE_NAMES = Object.keys(STAGE4_FILES);

export function runTerminalCommand(rawCommand) {
  const trimmed = (rawCommand || '').trim();
  if (!trimmed) {
    return { output: '' };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case 'help':
      return {
        output: [
          'Available SOC Forensic Terminal Commands:',
          '  ls [-la]               List files in /var/registrar/bin/',
          '  pwd                    Print current working directory',
          '  cat <file>             Display contents of a file',
          '  sha256sum <file|*>     Compute SHA-256 hash of a file (or all binaries with *)',
          '  grep <pattern> <file>  Search for a text pattern inside a file',
          '  strings <file>         Extract readable ASCII strings from a binary',
          '  clear                  Clear terminal output',
        ].join('\n'),
      };

    case 'pwd':
      return { output: '/var/registrar/bin' };

    case 'ls': {
      const longMode = args.some((a) => a.includes('l'));
      if (!longMode) {
        return { output: FILE_NAMES.join('   ') };
      }
      const lines = [
        'total 48',
        '-rwxr-xr-x 1 root root  42184 Oct 15 09:12 authd.bin',
        '-rwxr-xr-x 1 root root  38912 Oct 15 09:12 backup_agent.bin',
        '-rw-r--r-- 1 root root    612 Dec 04 02:16 behavior_trace.log',
        '-rwxr-xr-x 1 root root  51200 Oct 15 09:12 grade_sync.bin',
        '-rw-r--r-- 1 root root    430 Oct 15 09:15 known_good.sha256',
        '-rwxr-xr-x 1 root root  29440 Oct 15 09:12 net_monitor.bin',
        '-rwxr-xr-x 1 root root  67840 Dec 04 02:16 svc_registrar.bin',
      ];
      return { output: lines.join('\n') };
    }

    case 'cat': {
      if (args.length === 0) {
        return { output: 'cat: missing file operand. Try: cat known_good.sha256' };
      }
      const file = args[0].replace(/^(\.\/|\/var\/registrar\/bin\/)/, '');
      if (!(file in STAGE4_FILES)) {
        return { output: `cat: ${args[0]}: No such file or directory` };
      }
      return { output: STAGE4_FILES[file] };
    }

    case 'strings': {
      if (args.length === 0) {
        return { output: 'strings: missing file operand. Try: strings svc_registrar.bin' };
      }
      const file = args[0].replace(/^(\.\/|\/var\/registrar\/bin\/)/, '');
      if (!(file in STAGE4_FILES)) {
        return { output: `strings: ${args[0]}: No such file or directory` };
      }
      return { output: STAGE4_FILES[file] };
    }

    case 'sha256sum': {
      if (args.length === 0) {
        return { output: 'sha256sum: missing file operand. Try: sha256sum * or sha256sum svc_registrar.bin' };
      }
      const targets =
        args[0] === '*' || args[0] === '*.bin'
          ? FILE_NAMES.filter((f) => f.endsWith('.bin'))
          : args.map((a) => a.replace(/^(\.\/|\/var\/registrar\/bin\/)/, ''));

      const lines = targets.map((file) => {
        if (!(file in STAGE4_FILES)) {
          return `sha256sum: ${file}: No such file or directory`;
        }
        return `${sha256(STAGE4_FILES[file])}  ${file}`;
      });
      return { output: lines.join('\n') };
    }

    case 'grep': {
      if (args.length < 2) {
        return { output: 'Usage: grep <pattern> <file>' };
      }
      const pattern = args[0].toLowerCase();
      const file = args[1].replace(/^(\.\/|\/var\/registrar\/bin\/)/, '');
      if (!(file in STAGE4_FILES)) {
        return { output: `grep: ${args[1]}: No such file or directory` };
      }
      const matches = STAGE4_FILES[file]
        .split('\n')
        .filter((line) => line.toLowerCase().includes(pattern));
      return { output: matches.length ? matches.join('\n') : '(no matches found)' };
    }

    case 'whoami':
      return { output: 'soc-analyst' };

    case 'id':
      return { output: 'uid=1001(soc-analyst) gid=1001(incident-response) groups=1001(incident-response),27(readonly)' };

    default:
      return {
        output: `bash: ${cmd}: command not found. Type 'help' to see supported forensic commands.`,
      };
  }
}
