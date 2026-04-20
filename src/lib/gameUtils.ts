// Generic NxN tic tac toe utilities. Win condition: N in a row (row/col/diagonal).
export type BoardState = string[];
export type Player = 'X' | 'O';

export function getBoardSize(board: BoardState): number {
  return Math.round(Math.sqrt(board.length));
}

export function emptyBoard(size: number): BoardState {
  return Array(size * size).fill('');
}

export function getWinningCombos(size: number): number[][] {
  const combos: number[][] = [];
  // rows
  for (let r = 0; r < size; r++) {
    combos.push(Array.from({ length: size }, (_, c) => r * size + c));
  }
  // cols
  for (let c = 0; c < size; c++) {
    combos.push(Array.from({ length: size }, (_, r) => r * size + c));
  }
  // diagonals
  combos.push(Array.from({ length: size }, (_, i) => i * size + i));
  combos.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
  return combos;
}

// Cache combos per size
const comboCache = new Map<number, number[][]>();
function combosFor(size: number) {
  let c = comboCache.get(size);
  if (!c) { c = getWinningCombos(size); comboCache.set(size, c); }
  return c;
}

export function checkWinner(board: BoardState): { winner: Player | null; combo: number[] | null } {
  const size = getBoardSize(board);
  for (const combo of combosFor(size)) {
    const first = board[combo[0]];
    if (!first) continue;
    if (combo.every((i) => board[i] === first)) {
      return { winner: first as Player, combo };
    }
  }
  return { winner: null, combo: null };
}

export function checkDraw(board: BoardState): boolean {
  return board.every((cell) => cell !== '') && !checkWinner(board).winner;
}

export function generateRoomCode(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

// Backward compatibility
export const WINNING_COMBOS = getWinningCombos(3);
