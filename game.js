const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const cells = [];
let board, turn;

for (let i = 0; i < 9; i++) {
  const cell = document.createElement('button');
  cell.className = 'cell';
  cell.addEventListener('click', () => play(i));
  boardEl.append(cell);
  cells.push(cell);
}

function start() {
  board = Array(9).fill(null);
  turn = 'X';
  cells.forEach(c => (c.textContent = ''));
  statusEl.textContent = 'Giliran X';
}

function play(i) {
  if (board[i]) return;
  board[i] = turn;
  cells[i].textContent = turn;
  turn = turn === 'X' ? 'O' : 'X';
  statusEl.textContent = `Giliran ${turn}`;
}

document.getElementById('restart').addEventListener('click', start);
start();
