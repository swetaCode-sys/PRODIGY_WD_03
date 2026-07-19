const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const modePvPBtn = document.getElementById('modePvP');
const modeAIBtn = document.getElementById('modeAI');
const restartBtn = document.getElementById('restartBtn');
const resetScoresBtn = document.getElementById('resetScoresBtn');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreDEl = document.getElementById('scoreD');

const WIN_LINES = [
  [0,1,2], [3,4,5], [6,7,8], // rows
  [0,3,6], [1,4,7], [2,5,8], // columns
  [0,4,8], [2,4,6]           // diagonals
];

let board = Array(9).fill(null);
let currentPlayer = 'X';
let gameOver = false;
let vsAI = false;
let scores = { X: 0, O: 0, D: 0 };

// Build the 9 cells once
for (let i = 0; i < 9; i++) {
  const cell = document.createElement('div');
  cell.className = 'cell';
  cell.dataset.index = i;
  cell.addEventListener('click', () => handleCellClick(i));
  boardEl.appendChild(cell);
}
const cellEls = boardEl.querySelectorAll('.cell');

function handleCellClick(index) {
  if (gameOver || board[index]) return;
  placeMark(index, currentPlayer);

  const result = checkWinner();
  if (result) return endGame(result);

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();

  if (vsAI && currentPlayer === 'O' && !gameOver) {
    setTimeout(aiMove, 400);
  }
}

function placeMark(index, player) {
  board[index] = player;
  const cellEl = cellEls[index];
  cellEl.textContent = player;
  cellEl.classList.add('filled', player.toLowerCase());
}

function checkWinner() {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(cell => cell)) return { winner: 'draw' };
  return null;
}

function endGame(result) {
  gameOver = true;
  if (result.winner === 'draw') {
    statusEl.textContent = "It's a draw!";
    scores.D++;
    scoreDEl.textContent = scores.D;
  } else {
    statusEl.textContent = `${result.winner} wins!`;
    result.line.forEach(i => cellEls[i].classList.add('win'));
    scores[result.winner]++;
    (result.winner === 'X' ? scoreXEl : scoreOEl).textContent = scores[result.winner];
  }
}

function updateStatus() {
  statusEl.textContent = `${currentPlayer}'s turn`;
}

function resetBoard() {
  board = Array(9).fill(null);
  currentPlayer = 'X';
  gameOver = false;
  cellEls.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });
  updateStatus();
}

restartBtn.addEventListener('click', resetBoard);

resetScoresBtn.addEventListener('click', () => {
  scores = { X: 0, O: 0, D: 0 };
  scoreXEl.textContent = 0;
  scoreOEl.textContent = 0;
  scoreDEl.textContent = 0;
});

modePvPBtn.addEventListener('click', () => {
  vsAI = false;
  modePvPBtn.classList.add('active');
  modeAIBtn.classList.remove('active');
  resetBoard();
});

modeAIBtn.addEventListener('click', () => {
  vsAI = true;
  modeAIBtn.classList.add('active');
  modePvPBtn.classList.remove('active');
  resetBoard();
});

// ---- Simple unbeatable AI using minimax ----
function aiMove() {
  if (gameOver) return;
  const bestIndex = minimax(board, 'O').index;
  placeMark(bestIndex, 'O');

  const result = checkWinner();
  if (result) return endGame(result);

  currentPlayer = 'X';
  updateStatus();
}

function minimax(newBoard, player) {
  const emptySpots = newBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter(val => val !== null);

  const winCheck = checkWinnerFor(newBoard);
  if (winCheck === 'X') return { score: -10 };
  if (winCheck === 'O') return { score: 10 };
  if (emptySpots.length === 0) return { score: 0 };

  const moves = [];
  for (const spot of emptySpots) {
    const move = { index: spot };
    newBoard[spot] = player;

    if (player === 'O') {
      move.score = minimax(newBoard, 'X').score;
    } else {
      move.score = minimax(newBoard, 'O').score;
    }

    newBoard[spot] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let bestScore = -Infinity;
    for (const move of moves) {
      if (move.score > bestScore) { bestScore = move.score; bestMove = move; }
    }
  } else {
    let bestScore = Infinity;
    for (const move of moves) {
      if (move.score < bestScore) { bestScore = move.score; bestMove = move; }
    }
  }
  return bestMove;
}

function checkWinnerFor(b) {
  for (const line of WIN_LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return null;
}

updateStatus();