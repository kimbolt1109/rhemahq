import { parseEntries, buildCrossword } from './crossword.js';
import { validate, checkoutUrl } from './license.js';

const SAMPLE = [
  'WEB | The interconnected pages of the internet',
  'BROWSER | Program you use to visit websites',
  'PAPER | Material you print a puzzle on',
  'PRINT | Send a file to your printer',
  'PUZZLE | A word game like this one',
  'GRID | The boxed layout of a crossword',
  'CLUE | A hint that points to an answer',
  'WORD | A single unit of language',
  'GARDEN | Place where you grow plants',
  'ORANGE | Citrus fruit with a bright peel',
  'GRAIN | A small hard seed',
].join('\n');

const FREE_MAX_ENTRIES = 10;
const $ = (id) => document.getElementById(id);
let state = { isPro: false, crossword: null };

function setMessage(el, text, warn) {
  el.textContent = text || '';
  el.classList.toggle('warn', Boolean(warn));
}

function applyLicenseUi() {
  $('proBadge').textContent = state.isPro ? 'Pro active' : 'Free';
  $('keyToggle').hidden = !state.isPro;
  $('exportBtn').disabled = !state.isPro;
  $('exportBtn').title = state.isPro ? 'Download the puzzle as JSON' : 'Pro feature';
}

function gridCellSize(cols) {
  if (cols <= 11) return 36;
  if (cols <= 15) return 31;
  if (cols <= 19) return 26;
  return 22;
}

function renderGrid(el, cw, reveal) {
  el.style.setProperty('--cols', String(cw.cols));
  const cell = gridCellSize(cw.cols);
  el.innerHTML = '';
  for (let r = 0; r < cw.rows; r += 1) {
    for (let c = 0; c < cw.cols; c += 1) {
      const letter = cw.cells[r][c];
      const div = document.createElement('div');
      if (!letter) { div.className = 'cell'; el.appendChild(div); continue; }
      div.className = 'cell letter';
      div.style.setProperty('--cell', cell + 'px');
      if (cw.numbers[r][c]) {
        const n = document.createElement('span');
        n.className = 'num';
        n.textContent = String(cw.numbers[r][c]);
        div.appendChild(n);
      }
      if (reveal) div.appendChild(document.createTextNode(letter));
      el.appendChild(div);
    }
  }
}

function renderClues(listEl, words, revealAnswer) {
  listEl.innerHTML = '';
  for (const w of words) {
    if (!w.number) continue;
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = w.number + '.';
    const span = document.createElement('span');
    span.textContent = (w.clue || '(no clue)') + (revealAnswer ? ' — ' + w.answer : '');
    li.append(b, span);
    listEl.appendChild(li);
  }
}

function render() {
  const cw = state.crossword;
  if (!cw) return;
  const reveal = $('showAnswers').checked;
  const title = ($('title').value || 'Crossword').trim() || 'Crossword';
  $('outTitle').textContent = title;
  renderGrid($('grid'), cw, reveal);
  renderClues($('across'), cw.across, false);
  renderClues($('down'), cw.down, false);
  document.body.classList.toggle('print-key', state.isPro && $('printKey').checked);
  renderGrid($('keyGrid'), cw, true);
  renderClues($('keyAcross'), cw.across, true);
  renderClues($('keyDown'), cw.down, true);
}

function generate() {
  const raw = $('entries').value;
  const parsed = parseEntries(raw);
  const msg = $('message');
  if (!parsed.entries.length) {
    setMessage(msg, 'Add at least one line like: WORD | your clue', true);
    return;
  }
  const used = state.isPro ? parsed.entries : parsed.entries.slice(0, FREE_MAX_ENTRIES);
  const notes = [];
  if (!state.isPro && parsed.entries.length > FREE_MAX_ENTRIES) {
    notes.push(`Free edition builds up to ${FREE_MAX_ENTRIES} entries. Activate Pro to use all ${parsed.entries.length}.`);
  }
  if (parsed.skipped.length) {
    notes.push(`${parsed.skipped.length} line(s) skipped: ${parsed.skipped.slice(0, 3).map((s) => s.reason).join('; ')}.`);
  }
  const cw = buildCrossword(used);
  state.crossword = cw;
  $('count').textContent = `${used.length} entries · ${cw.rows}×${cw.cols} grid`;
  setMessage(msg, notes.join(' '), notes.length > 0);
  const un = $('unplaced');
  if (cw.unplaced.length) {
    un.hidden = false;
    un.textContent = `Not crossed (no matching letter): ${cw.unplaced.map((u) => u.answer).join(', ')}. Add or reorder words to fit them.`;
  } else {
    un.hidden = true;
  }
  render();
}

function downloadJson() {
  const cw = state.crossword;
  if (!state.isPro || !cw) return;
  const payload = {
    title: ($('title').value || 'Crossword').trim(),
    rows: cw.rows,
    cols: cw.cols,
    grid: cw.cells,
    numbers: cw.numbers,
    across: cw.across.map((w) => ({ number: w.number, answer: w.answer, clue: w.clue })),
    down: cw.down.map((w) => ({ number: w.number, answer: w.answer, clue: w.clue })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'crossword') + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function activate(rawKey) {
  const key = (rawKey || '').trim();
  const msg = $('licenseMsg');
  if (!key) { setMessage(msg, 'Paste your Sync Sanctuary Pro key first.', true); return; }
  setMessage(msg, 'Checking key…', false);
  const res = await validate(key);
  state.isPro = Boolean(res.valid);
  if (state.isPro) {
    localStorage.setItem('crossword.licenseKey', key);
  } else {
    localStorage.removeItem('crossword.licenseKey');
  }
  setMessage(msg, res.message || '', !res.valid);
  applyLicenseUi();
  generate();
}

async function init() {
  $('entries').value = SAMPLE;
  $('buyLink').href = checkoutUrl;
  applyLicenseUi();
  if (new URLSearchParams(location.search).get('answers') === '1') $('showAnswers').checked = true;

  $('generate').addEventListener('click', generate);
  $('sample').addEventListener('click', () => { $('entries').value = SAMPLE; generate(); });
  $('showAnswers').addEventListener('change', render);
  $('printKey').addEventListener('change', render);
  $('printBtn').addEventListener('click', () => window.print());
  $('exportBtn').addEventListener('click', downloadJson);
  $('activate').addEventListener('click', () => activate($('key').value));
  $('key').addEventListener('keydown', (e) => { if (e.key === 'Enter') activate($('key').value); });
  $('title').addEventListener('input', render);

  generate();
  const saved = localStorage.getItem('crossword.licenseKey');
  if (saved) {
    $('key').value = saved;
    const res = await validate(saved);
    state.isPro = Boolean(res.valid);
    $('proBadge').textContent = state.isPro ? 'Pro active' : 'Free';
    if (state.isPro) setMessage($('licenseMsg'), res.message || '', false);
    applyLicenseUi();
    generate();
  }
}

init();
