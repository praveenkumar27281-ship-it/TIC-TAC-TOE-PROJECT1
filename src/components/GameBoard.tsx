import { useRef } from 'react';
import GameCell from './GameCell';
import WinningLine from './WinningLine';
import { BoardState, getBoardSize } from '@/lib/gameUtils';

interface GameBoardProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  winningCombo: number[] | null;
  disabled: boolean;
}

const GameBoard = ({ board, onCellClick, winningCombo, disabled }: GameBoardProps) => {
  const size = getBoardSize(board);
  const maxWidth = size === 3 ? 320 : size === 4 ? 380 : 440;
  const boardRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={boardRef}
      className="relative grid gap-2 md:gap-3 w-full mx-auto p-3 rounded-2xl glass card-glow"
      style={{
        gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
        maxWidth: `${maxWidth}px`,
      }}
    >
      {board.map((cell, i) => (
        <GameCell
          key={i}
          value={cell}
          index={i}
          onClick={() => onCellClick(i)}
          isWinning={winningCombo?.includes(i) ?? false}
          disabled={disabled}
          size={size}
        />
      ))}
      <WinningLine combo={winningCombo} size={size} boardRef={boardRef} />
    </div>
  );
};

export default GameBoard;
