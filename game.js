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

// --- Tampilan ---
const boardEl = document.getElementById('board');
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
    c.textContent = '';
    c.className = 'cell';
    c.setAttribute('aria-label', `Kotak ${i + 1}, kosong`);
  });
  statusEl.textContent = 'Giliranmu!';
}

function place(i, who) {
  board[i] = who;
  cells[i].textContent = who === 'P' ? 'X' : 'O';
  cells[i].classList.add('filled');
  cells[i].setAttribute('aria-label', `Kotak ${i + 1}, ${who === 'P' ? 'kamu' : 'bot'}`);
}

function playerMove(i) {
  if (over || busy || board[i]) return;
  place(i, 'P');
  if (check()) return;
  busy = true;
  statusEl.textContent = 'Bot mikir...';
  setTimeout(() => {
    place(botMove(board), 'B');
    busy = false;
    if (!check()) statusEl.textContent = 'Giliranmu!';
  }, 450);
}

function check() {
  const result = winner(board);
  if (!result) return false;
  over = true;
  winLine(board)?.forEach(i => cells[i].classList.add('win'));
  statusEl.textContent = { P: 'Kamu menang!', B: 'Yah, kalah...', draw: 'Seri!' }[result];
  return true;
}

document.getElementById('restart').addEventListener('click', start);
start();
