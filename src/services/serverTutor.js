export async function requestServerDiagnosis({
  pour,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('A fetch implementation is required for server tutor diagnosis.');
  }

  const response = await fetchImpl('/api/diagnose', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pour }),
  });
  const payload = await readJsonPayload(response);

  if (!response.ok) {
    throw new Error(payload?.message || `Server tutor failed with status ${response.status}.`);
  }

  if (!payload?.diagnosis) {
    throw new Error('Server tutor response did not include a diagnosis.');
  }

  return payload.diagnosis;
}

async function readJsonPayload(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}
