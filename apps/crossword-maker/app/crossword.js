// Pure crossword layout: parse entries, place intersecting answers, number cells.
// No DOM here so the logic can be unit-tested in Node.

export function normalizeAnswer(text) {
  return String(text || '').toUpperCase().replace(/[^A-Z]/g, '');
}

export function parseEntries(text) {
  const entries = [];
  const skipped = [];
  const seen = new Set();
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const sep = line.indexOf('|');
    const answerRaw = sep >= 0 ? line.slice(0, sep) : line;
    const clue = sep >= 0 ? line.slice(sep + 1).trim() : '';
    const answer = normalizeAnswer(answerRaw);
    if (answer.length < 2) { skipped.push({ line, reason: 'needs at least 2 letters A-Z' }); continue; }
    if (answer.length > 19) { skipped.push({ line, reason: 'longer than 19 letters' }); continue; }
    if (seen.has(answer)) { skipped.push({ line, reason: 'duplicate answer' }); continue; }
    seen.add(answer);
    entries.push({ answer, clue });
  }
  return { entries, skipped };
}

export function buildCrossword(entriesInput) {
  const entries = (entriesInput || []).filter((e) => e && e.answer);
  if (!entries.length) return null;

  const grid = new Map();
  const placed = [];
  const key = (r, c) => r + ',' + c;
  const ordered = entries.map((e, i) => ({ ...e, order: i })).sort((a, b) => b.answer.length - a.answer.length || a.order - b.order);

  function place(word, row, col, dir) {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < word.answer.length; i += 1) grid.set(key(row + dr * i, col + dc * i), word.answer[i]);
    placed.push({ answer: word.answer, clue: word.clue || '', order: word.order, row, col, dir });
  }

  const first = ordered[0];
  place(first, 0, -Math.floor(first.answer.length / 2), 'across');
  const unplaced = [];

  for (const word of ordered.slice(1)) {
    let best = null;
    for (const [cellKey, letter] of grid) {
      const [r, c] = cellKey.split(',').map(Number);
      for (let i = 0; i < word.answer.length; i += 1) {
        if (word.answer[i] !== letter) continue;
        for (const dir of ['across', 'down']) {
          const dr = dir === 'down' ? 1 : 0;
          const dc = dir === 'across' ? 1 : 0;
          const sr = r - dr * i;
          const sc = c - dc * i;
          if (grid.has(key(sr - dr, sc - dc))) continue;
          if (grid.has(key(sr + dr * word.answer.length, sc + dc * word.answer.length))) continue;
          let ok = true;
          let intersections = 0;
          for (let j = 0; j < word.answer.length; j += 1) {
            const rr = sr + dr * j;
            const cc = sc + dc * j;
            const current = grid.get(key(rr, cc));
            if (current) {
              if (current !== word.answer[j]) { ok = false; break; }
              intersections += 1;
            } else {
              const pr = dir === 'across' ? 1 : 0;
              const pc = dir === 'across' ? 0 : 1;
              if (grid.has(key(rr - pr, cc - pc)) || grid.has(key(rr + pr, cc + pc))) { ok = false; break; }
            }
          }
          if (!ok || intersections === 0) continue;
          const score = intersections * 100 - Math.abs(sr) - Math.abs(sc) - Math.abs(word.answer.length - 6);
          if (!best || score > best.score) best = { sr, sc, dir, score };
        }
      }
    }
    if (!best) { unplaced.push({ answer: word.answer, clue: word.clue || '' }); continue; }
    place(word, best.sr, best.sc, best.dir);
  }

  let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;
  for (const cellKey of grid.keys()) {
    const [r, c] = cellKey.split(',').map(Number);
    minR = Math.min(minR, r); maxR = Math.max(maxR, r);
    minC = Math.min(minC, c); maxC = Math.max(maxC, c);
  }
  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const cells = Array.from({ length: rows }, () => Array(cols).fill(''));
  for (const [cellKey, letter] of grid) {
    const [r, c] = cellKey.split(',').map(Number);
    cells[r - minR][c - minC] = letter;
  }
  const normalized = placed.map((p) => ({ ...p, row: p.row - minR, col: p.col - minC }));

  const byStart = new Map();
  for (const p of normalized) {
    const k = key(p.row, p.col);
    if (!byStart.has(k)) byStart.set(k, {});
    byStart.get(k)[p.dir] = p;
  }
  const numbers = Array.from({ length: rows }, () => Array(cols).fill(0));
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!cells[r][c]) continue;
      const start = byStart.get(key(r, c));
      const acrossStart = cells[r][c + 1] && !cells[r][c - 1];
      const downStart = cells[r + 1] && cells[r + 1][c] && !(cells[r - 1] && cells[r - 1][c]);
      if (acrossStart || downStart || start) {
        n += 1;
        numbers[r][c] = n;
        if (start) {
          if (start.across) start.across.number = n;
          if (start.down) start.down.number = n;
        }
      }
    }
  }
  const across = normalized.filter((p) => p.dir === 'across' && p.number).sort((a, b) => a.number - b.number);
  const down = normalized.filter((p) => p.dir === 'down' && p.number).sort((a, b) => a.number - b.number);

  return { rows, cols, cells, numbers, across, down, unplaced };
}
