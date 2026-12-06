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

// --- Audio 8-bit pakai Web Audio API (tanpa file suara) ---
let ctx, musicTimer, step = 0;
let muted = localStorage.getItem('muted') === '1';

function beep(freq, dur, { type = 'square', at = 0, vol = 0.15, to } = {}) {
  if (muted) return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

const SFX = {
  player: () => beep(660, 0.08),
  bot: () => beep(330, 0.08, { type: 'triangle' }),
  win: () => {
    [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.15, { at: i * 0.12 }));
    // "meong": nada naik lalu turun
    beep(500, 0.25, { type: 'sawtooth', at: 0.6, vol: 0.08, to: 900 });
    beep(900, 0.35, { type: 'sawtooth', at: 0.85, vol: 0.08, to: 450 });
  },
  lose: () => [392, 349, 311, 262].forEach((f, i) => beep(f, 0.3, { type: 'triangle', at: i * 0.25, vol: 0.2 })),
  draw: () => { beep(440, 0.2); beep(440, 0.2, { at: 0.25 }); },
};

// Musik latar: loop melodi pentatonik pendek + bass
const MELODY = [523, 0, 659, 784, 659, 0, 880, 784, 659, 0, 587, 659, 523, 0, 392, 0];
const BASS = [131, 196, 175, 196];

function startMusic() {
  if (musicTimer || muted) return;
  musicTimer = setInterval(() => {
    const note = MELODY[step % MELODY.length];
    if (note) beep(note, 0.16, { vol: 0.03 });
    if (step % 4 === 0) beep(BASS[(step / 4) % BASS.length], 0.35, { type: 'triangle', vol: 0.06 });
    step++;
  }, 220);
}

function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

const muteBtn = document.getElementById('mute');
function showMute() {
  muteBtn.textContent = muted ? 'Suara: OFF' : 'Suara: ON';
  muteBtn.setAttribute('aria-pressed', muted);
}
muteBtn.addEventListener('click', () => {
  muted = !muted;
  localStorage.setItem('muted', muted ? '1' : '0');
  muted ? stopMusic() : startMusic();
  showMute();
});
showMute();
// --- Tema warna (malam / siang), diingat di localStorage ---
const themeBtn = document.getElementById('theme');
function setTheme(name) {
  document.documentElement.dataset.theme = name;
  themeBtn.textContent = name === 'siang' ? 'Tema: Siang' : 'Tema: Malam';
  localStorage.setItem('theme', name);
}
themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'siang' ? 'malam' : 'siang'));
setTheme(localStorage.getItem('theme') || 'malam');

// Browser melarang autoplay: musik baru mulai setelah klik pertama
document.addEventListener('click', startMusic, { once: true });

// --- Tampilan ---
const boardEl = document.getElementById('board');
const mascotEl = document.getElementById('mascot');
let mascotState;
function setMascot(name) {
  mascotState = name;
  mascotEl.innerHTML = pixelSvg(CAT_FRAMES[name]);
}

// Jalankan ulang animasi CSS walau class-nya sama dengan sebelumnya
function animate(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// Kucing kedip sesekali saat santai
setInterval(() => {
  if (mascotState !== 'normal') return;
  mascotEl.innerHTML = pixelSvg(CAT_FRAMES.blink);
  setTimeout(() => mascotState === 'normal' && setMascot('normal'), 150);
}, 3000);

function confetti() {
  const colors = ['#ffd23f', '#ff8fab', '#7ec8ff', '#fbfbf7', '#ff8c42'];
  for (let i = 0; i < 40; i++) {
    const bit = document.createElement('div');
    bit.className = 'confetti';
    bit.style.left = `${Math.random() * 100}vw`;
    bit.style.background = colors[i % colors.length];
    bit.style.animationDelay = `${Math.random() * 0.5}s`;
    document.body.append(bit);
    setTimeout(() => bit.remove(), 2200);
  }
}
const statusEl = document.getElementById('status');
const cells = [];
let board, over, busy;

for (let i = 0; i < 9; i++) {
  const cell = document.createElement('button');
  cell.className = 'cell';
  cell.style.setProperty('--i', i);
  cell.addEventListener('click', () => playerMove(i));
  boardEl.append(cell);
  cells.push(cell);
}

function start() {
  board = Array(9).fill(null);
  over = busy = false;
  boardEl.className = 'board';
  mascotEl.className = 'mascot';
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
  SFX[who === 'P' ? 'player' : 'bot']();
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
  SFX[{ P: 'win', B: 'lose', draw: 'draw' }[result]]();
  if (result === 'P') { animate(mascotEl, 'jump'); confetti(); }
  if (result === 'B') { animate(boardEl, 'shake'); animate(mascotEl, 'sad'); }
  if (result === 'draw') animate(boardEl, 'dim');
  return true;
}

function restart() {
  if (busy) return; // tunggu bot selesai jalan
  busy = true;
  boardEl.classList.add('reset');
  setTimeout(start, 650); // 8 x 40ms delay + 300ms animasi
}

document.getElementById('restart').addEventListener('click', restart);
start();
