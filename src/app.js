import { TARGET_PATTERNS } from './domain/diagnosis.js';
import { updatePourNote, validateImageFile } from './domain/pour.js';
import { requestAiDiagnosis } from './services/aiTutor.js';
import { getPracticeFocus } from './services/practiceFocus.js';
import { calculateProgress } from './services/progress.js';
import { createPourStore } from './services/pourStore.js';
import { createTutorSession } from './services/tutorSession.js';

const API_KEY_STORAGE_KEY = 'latte-art-tutor:openai-key';
const app = document.querySelector('#app');
const store = createPourStore();
const session = createTutorSession({
  store,
  aiTutor: requestAiDiagnosis,
});

let selectedFile = null;
let selectedImageDataUrl = '';
let statusMessage = '';
let isSubmitting = false;
let formState = {
  targetPattern: 'heart',
  problemHint: '',
  photoQuality: 'good',
  userNote: '',
  apiKey: readApiKey(),
};

const problemHints = [
  { value: '', label: 'What looks off?', text: '' },
  { value: 'too narrow in the middle', label: 'Too narrow', text: 'too narrow in the middle' },
  { value: 'blobby and heavy', label: 'Blobby', text: 'blobby and heavy' },
  { value: 'washed out contrast', label: 'Washed out', text: 'washed out contrast' },
  { value: 'milk looks bubbly', label: 'Bubbly milk', text: 'milk looks bubbly' },
  { value: 'milk is sinking', label: 'Sinking lines', text: 'milk is sinking' },
  { value: 'off center and crooked', label: 'Off center', text: 'off center and crooked' },
  { value: 'pull through dragged the shape', label: 'Messy finish', text: 'pull through dragged the shape' },
];

const photoQualityOptions = [
  { value: 'good', label: 'Clear photo' },
  { value: 'blurry', label: 'Blurry' },
  { value: 'dark', label: 'Too dark' },
  { value: 'not-latte-art', label: 'Not latte art' },
];

render();

function render() {
  const pours = store.listPours();
  const progress = calculateProgress(pours);
  const practiceFocus = getPracticeFocus(pours);
  const topIssue = progress.recurringIssues[0];

  app.innerHTML = `
    <main class="app-shell">
      <header class="topbar">
        <div>
          <p class="eyebrow">Private critique feed</p>
          <h1>Pour Tutor</h1>
        </div>
        <div class="day-mark" aria-label="${progress.currentStreak} day streak">
          <span>${progress.currentStreak}</span>
          <small>day streak</small>
        </div>
      </header>

      <section class="progress-band" aria-label="Practice progress">
        <div>
          <strong>${progress.totalPours}</strong>
          <span>pours</span>
        </div>
        <div>
          <strong>${progress.practiceDays}</strong>
          <span>practice days</span>
        </div>
        <div>
          <strong>${topIssue ? topIssue.count : 0}</strong>
          <span>${topIssue ? escapeHtml(topIssue.title) : 'recurring issue'}</span>
        </div>
      </section>

      ${renderPracticeFocus(practiceFocus)}

      <section class="composer" aria-labelledby="composer-title">
        <div class="composer-head">
          <div>
            <p class="eyebrow">New post</p>
            <h2 id="composer-title">Ask for critique</h2>
          </div>
          <button class="icon-button" type="button" data-action="clear-selection" aria-label="Clear selected photo" title="Clear selected photo">
            ${iconClose()}
          </button>
        </div>

        <form id="pour-form" class="pour-form">
          <label class="upload-target ${selectedImageDataUrl ? 'has-preview' : ''}">
            <input id="photo-input" type="file" accept="image/jpeg,image/png,image/webp" capture="environment">
            ${selectedImageDataUrl ? `
              <img src="${escapeAttribute(selectedImageDataUrl)}" alt="Selected latte art preview">
            ` : `
              <span class="upload-art" aria-hidden="true">${sampleCupSvg()}</span>
              <span class="upload-copy">Add pour photo</span>
            `}
          </label>

          <div class="field-grid">
            <label>
              <span>Target</span>
              <select id="target-pattern">
                ${TARGET_PATTERNS.map((pattern) => `
                  <option value="${pattern.id}" ${pattern.id === formState.targetPattern ? 'selected' : ''}>${escapeHtml(pattern.label)}</option>
                `).join('')}
              </select>
            </label>
            <label>
              <span>Read</span>
              <select id="problem-hint">
                ${problemHints.map((hint) => `
                  <option value="${escapeAttribute(hint.text)}" ${hint.text === formState.problemHint ? 'selected' : ''}>${escapeHtml(hint.label)}</option>
                `).join('')}
              </select>
            </label>
          </div>

          <label>
            <span>Photo</span>
            <select id="photo-quality">
              ${photoQualityOptions.map((option) => `
                <option value="${option.value}" ${option.value === formState.photoQuality ? 'selected' : ''}>${escapeHtml(option.label)}</option>
              `).join('')}
            </select>
          </label>

          <label>
            <span>Practice note</span>
            <textarea id="user-note" maxlength="180" rows="3" placeholder="What were you trying to fix?">${escapeHtml(formState.userNote)}</textarea>
          </label>

          <details class="ai-settings" ${formState.apiKey ? 'open' : ''}>
            <summary>AI tutor</summary>
            <label>
              <span>OpenAI key</span>
              <input id="api-key" type="password" autocomplete="off" placeholder="sk-..." value="${escapeAttribute(formState.apiKey)}">
            </label>
          </details>

          ${statusMessage ? `<p class="form-status" role="status">${escapeHtml(statusMessage)}</p>` : ''}

          <button class="primary-action" type="submit" ${isSubmitting ? 'disabled' : ''}>
            ${iconCamera()}
            <span>${isSubmitting ? 'Reading pour' : 'Ask tutor'}</span>
          </button>
        </form>
      </section>

      <section class="feed" aria-label="Saved pour critiques">
        ${pours.length ? pours.map(renderPourCard).join('') : renderEmptyState()}
      </section>
    </main>
  `;

  bindEvents();
}

function renderPracticeFocus(focus) {
  if (!focus) {
    return `
      <section class="practice-focus is-empty" aria-label="Today's practice focus">
        <p class="eyebrow">Today&rsquo;s focus</p>
        <h2>Start with one clear pour</h2>
        <p>Take a photo after practice and the tutor will save one correction cue for next time.</p>
      </section>
    `;
  }

  return `
    <section class="practice-focus" aria-label="Today's practice focus">
      <div>
        <p class="eyebrow">Today&rsquo;s focus</p>
        <h2>${escapeHtml(focus.issueTitle)}</h2>
        <p>${escapeHtml(focus.correctionCue)}</p>
        <span>${escapeHtml(focus.nextDrillTitle)}</span>
      </div>
      <button class="icon-button" type="button" data-action="jump-to-pour" data-id="${escapeAttribute(focus.pourId)}" aria-label="Open previous pour" title="Open previous pour">
        ${iconArrowDown()}
      </button>
    </section>
  `;
}

function renderPourCard(pour) {
  const diagnosis = pour.diagnosis;
  const created = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(pour.createdAt));

  return `
    <article class="pour-card" data-pour-id="${escapeAttribute(pour.id)}">
      <img class="pour-image" src="${escapeAttribute(pour.imageDataUrl)}" alt="Latte art pour from ${escapeAttribute(created)}">
      <div class="post-meta">
        <span>${escapeHtml(created)}</span>
        <span>${escapeHtml(pour.targetPattern)}</span>
        <span>${escapeHtml(sourceLabel(diagnosis.source))}</span>
        <span>${escapeHtml(diagnosis.confidence.level)} confidence</span>
      </div>
      <h2>${escapeHtml(diagnosis.primaryIssue.title)}</h2>
      <p class="summary">${escapeHtml(diagnosis.summary)}</p>

      <dl class="tutor-block">
        <div>
          <dt>Visible clue</dt>
          <dd>${escapeHtml(diagnosis.visibleEvidence[0])}</dd>
        </div>
        <div>
          <dt>Fix next</dt>
          <dd>${escapeHtml(diagnosis.correctionCue)}</dd>
        </div>
        <div>
          <dt>Drill</dt>
          <dd>
            <strong>${escapeHtml(diagnosis.nextDrill.title)}</strong>
            <ol>
              ${diagnosis.nextDrill.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
          </dd>
        </div>
      </dl>

      <div class="glossary-row">
        ${diagnosis.glossaryTerms.map((entry) => `
          <details>
            <summary>${escapeHtml(entry.term)}</summary>
            <p>${escapeHtml(entry.definition)}</p>
          </details>
        `).join('')}
      </div>

      <label class="note-edit">
        <span>Your note</span>
        <textarea data-note-for="${escapeAttribute(pour.id)}" rows="2">${escapeHtml(pour.userNote)}</textarea>
      </label>

      <div class="card-actions">
        <button type="button" class="${pour.helpfulRating === 'helpful' ? 'is-selected' : ''}" data-action="rate" data-id="${escapeAttribute(pour.id)}" data-rating="helpful" aria-label="Mark tutor critique as helpful" title="Helpful">
          ${iconThumbUp()}
        </button>
        <button type="button" class="${pour.helpfulRating === 'not-helpful' ? 'is-selected' : ''}" data-action="rate" data-id="${escapeAttribute(pour.id)}" data-rating="not-helpful" aria-label="Mark tutor critique as not helpful" title="Not helpful">
          ${iconThumbDown()}
        </button>
        <button type="button" data-action="save-note" data-id="${escapeAttribute(pour.id)}">
          Save note
        </button>
      </div>
    </article>
  `;
}

function renderEmptyState() {
  return `
    <div class="empty-state">
      <div class="empty-visual" aria-hidden="true">${sampleCupSvg()}</div>
      <h2>First pour goes here</h2>
      <p>Your tutor reply will appear as a saved critique post.</p>
    </div>
  `;
}

function bindEvents() {
  document.querySelector('#photo-input')?.addEventListener('change', handleFileChange);
  document.querySelector('#pour-form')?.addEventListener('submit', handleSubmit);
  document.querySelector('#target-pattern')?.addEventListener('change', (event) => {
    formState.targetPattern = event.target.value;
  });
  document.querySelector('#problem-hint')?.addEventListener('change', (event) => {
    formState.problemHint = event.target.value;
  });
  document.querySelector('#photo-quality')?.addEventListener('change', (event) => {
    formState.photoQuality = event.target.value;
  });
  document.querySelector('#user-note')?.addEventListener('input', (event) => {
    formState.userNote = event.target.value;
  });
  document.querySelector('#api-key')?.addEventListener('input', (event) => {
    formState.apiKey = event.target.value.trim();
    writeApiKey(formState.apiKey);
  });

  document.querySelectorAll('[data-action="clear-selection"]').forEach((button) => {
    button.addEventListener('click', () => {
      clearSelection();
      render();
    });
  });
  document.querySelectorAll('[data-action="rate"]').forEach((button) => {
    button.addEventListener('click', handleRating);
  });
  document.querySelectorAll('[data-action="save-note"]').forEach((button) => {
    button.addEventListener('click', handleNoteSave);
  });
  document.querySelectorAll('[data-action="jump-to-pour"]').forEach((button) => {
    button.addEventListener('click', handleJumpToPour);
  });
}

function handleFileChange(event) {
  const file = event.target.files?.[0];
  const validation = validateImageFile(file);

  if (!validation.valid) {
    selectedFile = null;
    selectedImageDataUrl = '';
    statusMessage = validation.message;
    render();
    return;
  }

  selectedFile = file;
  selectedImageDataUrl = '';
  statusMessage = 'Loading preview...';
  render();

  const reader = new FileReader();
  reader.addEventListener('load', () => {
    selectedImageDataUrl = String(reader.result);
    statusMessage = '';
    render();
  });
  reader.addEventListener('error', () => {
    selectedFile = null;
    selectedImageDataUrl = '';
    statusMessage = 'That photo could not be opened. Try another image.';
    render();
  });
  reader.readAsDataURL(file);
}

async function handleSubmit(event) {
  event.preventDefault();

  if (isSubmitting) {
    return;
  }

  if (selectedFile && !selectedImageDataUrl) {
    statusMessage = 'Photo still loading. Try again in a moment.';
    render();
    return;
  }

  isSubmitting = true;
  statusMessage = formState.apiKey
    ? 'AI tutor is reading the photo...'
    : 'Tutor is preparing the critique...';
  render();

  let result;

  try {
    result = await session.submitPour({
      file: selectedFile,
      imageDataUrl: selectedImageDataUrl,
      targetPattern: formState.targetPattern,
      problemHint: formState.problemHint,
      photoQuality: formState.photoQuality,
      userNote: formState.userNote,
      apiKey: formState.apiKey,
    });
  } catch {
    isSubmitting = false;
    statusMessage = 'That critique could not be saved. Try again.';
    render();
    return;
  }

  isSubmitting = false;

  if (!result.ok) {
    statusMessage = result.message;
    render();
    return;
  }

  clearSelection();
  formState = {
    targetPattern: 'heart',
    problemHint: '',
    photoQuality: 'good',
    userNote: '',
    apiKey: formState.apiKey,
  };
  statusMessage = result.aiUsed
    ? 'AI tutor critique saved.'
    : 'Tutor fallback critique saved.';
  render();
}

function handleRating(event) {
  const id = event.currentTarget.dataset.id;
  const rating = event.currentTarget.dataset.rating;
  const pour = store.listPours().find((item) => item.id === id);

  if (!pour) {
    return;
  }

  const nextRating = pour.helpfulRating === rating ? null : rating;
  session.ratePour(pour, nextRating);
  render();
}

function handleNoteSave(event) {
  const id = event.currentTarget.dataset.id;
  const pour = store.listPours().find((item) => item.id === id);
  const note = [...document.querySelectorAll('[data-note-for]')]
    .find((field) => field.dataset.noteFor === id)?.value ?? '';

  if (!pour) {
    return;
  }

  store.updatePour(updatePourNote(pour, note));
  render();
}

function handleJumpToPour(event) {
  const pourCard = document.querySelector(`[data-pour-id="${cssEscape(event.currentTarget.dataset.id)}"]`);
  pourCard?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

function clearSelection() {
  selectedFile = null;
  selectedImageDataUrl = '';
  statusMessage = '';
}

function sourceLabel(source) {
  return source === 'ai' ? 'AI tutor' : 'Local fallback';
}

function readApiKey() {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeApiKey(apiKey) {
  try {
    if (apiKey) {
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // Local storage can be unavailable in private browsing contexts.
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function cssEscape(value) {
  if (globalThis.CSS?.escape) {
    return globalThis.CSS.escape(value);
  }

  return String(value).replace(/["\\]/g, '\\$&');
}

function iconCamera() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7.5h3l1.4-2h5.2l1.4 2h3a2 2 0 0 1 2 2v8.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2Z"></path>
      <circle cx="12" cy="13.4" r="3.3"></circle>
    </svg>
  `;
}

function iconClose() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7 7 10 10M17 7 7 17"></path>
    </svg>
  `;
}

function iconArrowDown() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M6 13l6 6 6-6"></path>
    </svg>
  `;
}

function iconThumbUp() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10v10H4V10h3Zm3.2 10H17a2 2 0 0 0 1.9-1.4l1.5-5A2 2 0 0 0 18.5 11H15l.5-3.4a2 2 0 0 0-.6-1.7L14 5l-4 5v10Z"></path>
    </svg>
  `;
}

function iconThumbDown() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 14V4H4v10h3Zm3.2-10H17a2 2 0 0 1 1.9 1.4l1.5 5A2 2 0 0 1 18.5 13H15l.5 3.4a2 2 0 0 1-.6 1.7L14 19l-4-5V4Z"></path>
    </svg>
  `;
}

function sampleCupSvg() {
  return `
    <svg viewBox="0 0 180 180" role="img" aria-label="Latte art cup illustration">
      <rect x="0" y="0" width="180" height="180" rx="34" fill="#f4efe6"></rect>
      <circle cx="90" cy="88" r="62" fill="#2b1912"></circle>
      <circle cx="90" cy="88" r="52" fill="#9f5a34"></circle>
      <path d="M90 123C63 104 50 87 59 72c8-13 25-10 31 3 6-13 23-16 31-3 9 15-4 32-31 51Z" fill="#f8efe2"></path>
      <path d="M91 119c0-28-19-31-19-46" fill="none" stroke="#9f5a34" stroke-width="4" stroke-linecap="round"></path>
      <path d="M90 119c0-28 19-31 19-46" fill="none" stroke="#9f5a34" stroke-width="4" stroke-linecap="round"></path>
      <path d="M141 88h10c13 0 20 8 20 18s-8 18-22 18h-13" fill="none" stroke="#2b1912" stroke-width="9" stroke-linecap="round"></path>
    </svg>
  `;
}
