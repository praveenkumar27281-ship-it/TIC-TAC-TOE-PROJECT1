import { BoardState, Player, checkWinner, checkDraw, getBoardSize, getWinningCombos } from './gameUtils';

export type Difficulty = 'easy' | 'medium' | 'hard';

const emptyIndices = (b: BoardState) =>
  b.map((c, i) => (c === '' ? i : -1)).filter((i) => i !== -1);

function randomMove(board: BoardState): number {
  const empties = emptyIndices(board);
  return empties[Math.floor(Math.random() * empties.length)];
}

// Minimax with alpha-beta — only feasible for 3x3.
function minimax(
  board: BoardState,
  isMaximizing: boolean,
  aiSymbol: Player,
  humanSymbol: Player,
  depth: number,
  alpha: number,
  beta: number
): number {
  const { winner } = checkWinner(board);
  if (winner === aiSymbol) return 10 - depth;
  if (winner === humanSymbol) return depth - 10;
  if (checkDraw(board)) return 0;

  const symbol = isMaximizing ? aiSymbol : humanSymbol;
  let best = isMaximizing ? -Infinity : Infinity;

  for (const i of emptyIndices(board)) {
    const next = [...board];
    next[i] = symbol;
    const score = minimax(next, !isMaximizing, aiSymbol, humanSymbol, depth + 1, alpha, beta);
    if (isMaximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, score);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break;
  }
  return best;
}

function bestMoveMinimax(board: BoardState, aiSymbol: Player): number {
  const humanSymbol: Player = aiSymbol === 'X' ? 'O' : 'X';
  let bestScore = -Infinity;
  let move = -1;
  for (const i of emptyIndices(board)) {
    const next = [...board];
    next[i] = aiSymbol;
    const score = minimax(next, false, aiSymbol, humanSymbol, 0, -Infinity, Infinity);
    if (score > bestScore) { bestScore = score; move = i; }
  }
  return move;
}

// Heuristic for larger boards: score each empty cell by counting threats
// (lines that already contain own / opponent pieces and no opposite).
function heuristicMove(board: BoardState, aiSymbol: Player): number {
  const humanSymbol: Player = aiSymbol === 'X' ? 'O' : 'X';
  const size = getBoardSize(board);
  const combos = getWinningCombos(size);
  const empties = emptyIndices(board);

  // Immediate win
  for (const i of empties) {
    const next = [...board]; next[i] = aiSymbol;
    if (checkWinner(next).winner === aiSymbol) return i;
  }
  // Block opponent immediate win
  for (const i of empties) {
    const next = [...board]; next[i] = humanSymbol;
    if (checkWinner(next).winner === humanSymbol) return i;
  }

  const scoreFor = (sym: Player, count: number) => {
    if (count === size - 1) return 50;
    if (count === size - 2) return 8;
    if (count === size - 3) return 2;
    return count;
  };

  let bestScore = -Infinity;
  let bestMove = empties[0];
  for (const i of empties) {
    let score = 0;
    for (const combo of combos) {
      if (!combo.includes(i)) continue;
      let ai = 0, hu = 0;
      for (const j of combo) {
        if (board[j] === aiSymbol) ai++;
        else if (board[j] === humanSymbol) hu++;
      }
      if (hu === 0) score += scoreFor(aiSymbol, ai + 1);
      if (ai === 0) score += scoreFor(humanSymbol, hu) * 0.8; // defensive value
    }
    // center bias
    const row = Math.floor(i / size);
    const col = i % size;
    const center = (size - 1) / 2;
    score += (size - (Math.abs(row - center) + Math.abs(col - center))) * 0.3;

    if (score > bestScore) { bestScore = score; bestMove = i; }
  }
  return bestMove;
}

export function getAIMove(
  board: BoardState,
  aiSymbol: Player,
  difficulty: Difficulty
): number {
  const empties = emptyIndices(board);
  if (empties.length === 0) return -1;
  const size = getBoardSize(board);

  if (difficulty === 'easy') return randomMove(board);

  if (difficulty === 'medium') {
    return Math.random() < 0.6
      ? (size === 3 ? bestMoveMinimax(board, aiSymbol) : heuristicMove(board, aiSymbol))
      : randomMove(board);
  }

  // hard
  return size === 3 ? bestMoveMinimax(board, aiSymbol) : heuristicMove(board, aiSymbol);
}
