const DEFAULT_STORAGE_KEY = 'latte-art-tutor:pours';

export function createPourStore({
  storage = globalThis.localStorage,
  key = DEFAULT_STORAGE_KEY,
} = {}) {
  function listPours() {
    return readPours(storage, key).sort(sortNewestFirst);
  }

  function savePour(pour) {
    const pours = readPours(storage, key);
    const nextPours = upsertPour(pours, pour);
    writePours(storage, key, nextPours);
    return pour;
  }

  function updatePour(pour) {
    return savePour(pour);
  }

  function deletePour(id) {
    const pours = readPours(storage, key);
    const nextPours = pours.filter((pour) => pour.id !== id);

    if (nextPours.length === pours.length) {
      return false;
    }

    if (nextPours.length === 0) {
      storage.removeItem(key);
    } else {
      writePours(storage, key, nextPours);
    }

    return true;
  }

  function clear() {
    storage.removeItem(key);
  }

  return {
    listPours,
    savePour,
    updatePour,
    deletePour,
    clear,
  };
}

function upsertPour(pours, pour) {
  const existingIndex = pours.findIndex((item) => item.id === pour.id);

  if (existingIndex === -1) {
    return [...pours, pour];
  }

  return pours.map((item, index) => (index === existingIndex ? pour : item));
}

function readPours(storage, key) {
  try {
    const raw = storage.getItem(key);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePours(storage, key, pours) {
  storage.setItem(key, JSON.stringify(pours));
}

function sortNewestFirst(a, b) {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}
