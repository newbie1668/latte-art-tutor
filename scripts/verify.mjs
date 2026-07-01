import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const mode = process.argv[2] ?? '--all';
const shouldRunChecks = mode === '--all' || mode === '--check';
const shouldRunTests = mode === '--all' || mode === '--test';

if (!['--all', '--check', '--test'].includes(mode)) {
  console.error('Usage: node scripts/verify.mjs [--all|--check|--test]');
  process.exit(1);
}

if (shouldRunChecks) {
  runNode(['--check', 'scripts/serve.mjs']);
  runNode(['--check', 'scripts/verify.mjs']);
  runNode(['--check', 'api/diagnose.js']);
  runNode(['--check', 'src/app.js']);
  runNode(['--check', 'src/services/aiTutor.js']);
  runNode(['--check', 'src/services/serverTutor.js']);
  runNode(['--check', 'src/services/tutorSession.js']);
}

if (shouldRunTests) {
  const testFiles = readdirSync('tests')
    .filter((file) => file.endsWith('.test.mjs'))
    .sort()
    .map((file) => join('tests', file));

  runNode(['--test', ...testFiles]);
}

function runNode(args) {
  const result = spawnSync(process.execPath, args, {
    stdio: 'inherit',
    shell: false,
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
