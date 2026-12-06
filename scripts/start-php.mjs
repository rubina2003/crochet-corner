import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

function findPhpExecutable() {
  const probe = spawnSync('php', ['-v'], { stdio: 'ignore', shell: true });
  if (probe.status === 0) {
    return 'php';
  }

  const candidates = [
    'D:\\xampp\\php\\php.exe',
    'C:\\xampp\\php\\php.exe',
    'C:\\php\\php.exe',
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

const phpBin = findPhpExecutable();
if (!phpBin) {
  console.error(
    'Could not find PHP executable. Ensure PHP is on PATH or XAMPP is installed at D:\\xampp or C:\\xampp.'
  );
  process.exit(1);
}

const apiDir = resolve(process.cwd(), 'api');
console.log(`Starting PHP API server (${phpBin}) on http://127.0.0.1:8000 serving ${apiDir}`);

const child = spawn(phpBin, ['-S', '127.0.0.1:8000', '-t', apiDir], {
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
