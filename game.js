// --- Logika game (P = pemain, B = bot) ---
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

const winLine = b => LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]);

function winner(b) {
  const line = winLine(b);
  return line ? b[line[0]] : b.every(Boolean) ? 'draw' : null;
}

// Bot: menang kalau bisa -> blok pemain -> ambil tengah -> acak (masih bisa dikalahkan lewat fork)
function botMove(b) {
  const empty = b.flatMap((v, i) => (v ? [] : [i]));
  const finishing = who => empty.find(i => { const t = b.slice(); t[i] = who; return winner(t) === who; });
  return finishing('B') ?? finishing('P') ?? (b[4] ? empty[Math.floor(Math.random() * empty.length)] : 4);
}

console.assert(winner(['P', 'P', 'P', null, null, null, null, null, null]) === 'P', 'baris');
console.assert(winner(['B', null, null, 'B', null, null, 'B', null, null]) === 'B', 'kolom');
console.assert(winner([null, null, 'P', null, 'P', null, 'P', null, null]) === 'P', 'diagonal');
console.assert(winner(['P', 'B', 'P', 'P', 'B', 'B', 'B', 'P', 'P']) === 'draw', 'seri');
console.assert(botMove(['B', 'B', null, 'P', 'P', null, null, null, null]) === 2, 'bot pilih menang');
console.assert(botMove(['P', 'P', null, null, 'B', null, null, null, null]) === 2, 'bot blok');

// --- Pixel art: tiap huruf = 1 pixel, '.' = transparan ---
const COLORS = { K: '#141014', W: '#fbfbf7', Y: '#ffd23f', P: '#ff8fab', B: '#7ec8ff', O: '#ff8c42', D: '#c85a1e' };

function pixelSvg(rows) {
  let rects = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (COLORS[c]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLORS[c]}"/>`;
  }));
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${rects}</svg>`;
}

// Kucing tuxedo hitam-putih, mata kuning
const CAT = [
  '.KK..........KK.',
  '.KPK........KPK.',
  '.KPPK......KPPK.',
  '.KKKKKKWWKKKKKK.',
  'KKKKKKWWWWKKKKKK',
  'KKKYYYKWWKYYYKKK',
  'KKKYKYKWWKYKYKKK',
  'KKKYYYWWWWYYYKKK',
  'KKKKKWWWWWWKKKKK',
  'KKKKWWWPPWWWKKKK',
  '.KKKWWWWWWWWKKK.',
  '..KKKWWWWWWKKK..',
  '...KKKKKKKKKK...',
];
const catFrame = rows => CAT.map((r, i) => rows[i] ?? r);
const CAT_FRAMES = {
  normal: CAT,
  blink: catFrame({ 5: 'KKKKKKKWWKKKKKKK', 6: 'KKKYYYKWWKYYYKKK', 7: 'KKKKKKWWWWKKKKKK' }),
  look: catFrame({ 6: 'KKKYYKKWWKYYKKKK' }),
  happy: catFrame({ 5: 'KKKKYKKWWKKYKKKK', 6: 'KKKYKYKWWKYKYKKK', 7: 'KKKKKKWWWWKKKKKK' }),
  sad: catFrame({ 5: 'KKKKKKKWWKKKKKKK', 6: 'KKKYYYKWWKYYYKKK', 7: 'KKKKYKWWWWKYKKKK', 8: 'KKKKBWWWWWWBKKKK' }),
};

const FISH = [
  '....OOOOO....',
  '..OOOOOOOO.OO',
  '.OKOOOOOOODOO',
  'OOOOOOOOOODO.',
  '.OOOOOOOOODOO',
  '..OOOOOOOO.OO',
  '....OOOOO....',
];

const SPRITES = { P: pixelSvg(CAT), B: pixelSvg(FISH) };

// --- Tampilan ---
const boardEl = document.getElementById('board');
const mascotEl = document.getElementById('mascot');
const setMascot = name => (mascotEl.innerHTML = pixelSvg(CAT_FRAMES[name]));
const statusEl = document.getElementById('status');
const cells = [];
let board, over, busy;

for (let i = 0; i < 9; i++) {
  const cell = document.createElement('button');
  cell.className = 'cell';
  cell.addEventListener('click', () => playerMove(i));
  boardEl.append(cell);
  cells.push(cell);
}

function start() {
  board = Array(9).fill(null);
  over = busy = false;
  cells.forEach((c, i) => {
    c.innerHTML = '';
    c.className = 'cell';
    c.setAttribute('aria-label', `Kotak ${i + 1}, kosong`);
  });
  statusEl.textContent = 'Giliranmu!';
  setMascot('normal');
}

function place(i, who) {
  board[i] = who;
  cells[i].innerHTML = SPRITES[who];
  cells[i].classList.add('filled');
  cells[i].setAttribute('aria-label', `Kotak ${i + 1}, ${who === 'P' ? 'kamu' : 'bot'}`);
}

function playerMove(i) {
  if (over || busy || board[i]) return;
  place(i, 'P');
  if (check()) return;
  busy = true;
  statusEl.textContent = 'Ikan mikir...';
  setMascot('look');
  setTimeout(() => {
    place(botMove(board), 'B');
    busy = false;
    if (!check()) {
      statusEl.textContent = 'Giliranmu!';
      setMascot('normal');
    }
  }, 450);
}

function check() {
  const result = winner(board);
  if (!result) return false;
  over = true;
  winLine(board)?.forEach(i => cells[i].classList.add('win'));
  statusEl.textContent = { P: 'Kamu menang! Meong!', B: 'Yah, kalah sama ikan...', draw: 'Seri!' }[result];
  setMascot({ P: 'happy', B: 'sad', draw: 'normal' }[result]);
  return true;
}

document.getElementById('restart').addEventListener('click', start);
start();
