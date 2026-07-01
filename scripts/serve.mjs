import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

import { requestAiDiagnosis } from '../src/services/aiTutor.js';

const root = resolve(process.cwd());

loadEnvFile(resolve(root, '.env'));

const port = Number.parseInt(process.env.PORT ?? getFlagValue('--port') ?? '5173', 10);
const host = process.env.HOST ?? getFlagValue('--host') ?? '127.0.0.1';
const maxJsonBytes = 12_000_000;

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
]);

const server = createServer((request, response) => {
  void handleRequest(request, response).catch((error) => {
    console.error(error);
    respondJson(response, 500, {
      message: 'Tutor server failed unexpectedly.',
    });
  });
});

async function handleRequest(request, response) {
  const url = new URL(request.url ?? '/', `http://${host}:${port}`);

  if (url.pathname === '/api/diagnose') {
    await handleDiagnose(request, response);
    return;
  }

  const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const filePath = normalize(join(root, pathname));

  if (!isInsideRoot(filePath)) {
    response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Forbidden');
    return;
  }

  try {
    const stats = statSync(filePath);
    if (!stats.isFile()) {
      throw new Error('Not a file');
    }

    response.writeHead(200, {
      'Content-Type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream',
      'Content-Length': stats.size,
      'Cache-Control': 'no-store',
    });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}

async function handleDiagnose(request, response) {
  if (request.method !== 'POST') {
    response.writeHead(405, {
      'Allow': 'POST',
      'Content-Type': 'application/json; charset=utf-8',
    });
    response.end(JSON.stringify({
      message: 'Use POST to ask the AI tutor for a diagnosis.',
    }));
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey?.trim()) {
    respondJson(response, 503, {
      message: 'OpenAI key is not configured. Add OPENAI_API_KEY to .env and restart the local server.',
    });
    return;
  }

  let payload;

  try {
    payload = await readJsonBody(request);
  } catch (error) {
    respondJson(response, 400, {
      message: error instanceof Error ? error.message : 'Could not read the tutor request.',
    });
    return;
  }

  if (!payload?.pour?.imageDataUrl) {
    respondJson(response, 400, {
      message: 'The tutor needs a pour photo before it can diagnose.',
    });
    return;
  }

  try {
    const diagnosis = await requestAiDiagnosis({
      pour: payload.pour,
      apiKey,
      model: process.env.OPENAI_MODEL || undefined,
      createdAt: new Date().toISOString(),
    });

    respondJson(response, 200, { diagnosis });
  } catch (error) {
    respondJson(response, 502, {
      message: error instanceof Error ? error.message : 'OpenAI tutor could not diagnose this pour.',
    });
  }
}

server.listen(port, host, () => {
  console.log(`Pour Tutor running at http://${host}:${port}`);
});

function getFlagValue(flag) {
  const index = process.argv.indexOf(flag);
  return index === -1 ? null : process.argv[index + 1];
}

function isInsideRoot(filePath) {
  return filePath === root || filePath.startsWith(`${root}${sep}`);
}

function respondJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;

    if (size > maxJsonBytes) {
      throw new Error('That photo is too large for the local tutor server.');
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('The tutor request was not valid JSON.');
  }
}

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = unquoteEnvValue(trimmed.slice(separatorIndex + 1).trim());

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function unquoteEnvValue(value) {
  if (
    (value.startsWith('"') && value.endsWith('"'))
    || (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}
