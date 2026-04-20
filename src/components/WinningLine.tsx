import { motion } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';

interface Props {
  combo: number[] | null;
  size: number;
  boardRef: React.RefObject<HTMLDivElement>;
}

/**
 * Draws an animated glowing SVG line across the winning cells.
 * Computes start/end from the actual rendered cell positions inside the board.
 */
const WinningLine = ({ combo, size, boardRef }: Props) => {
  const [coords, setCoords] = useState<{ x1: number; y1: number; x2: number; y2: number; w: number; h: number } | null>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (!combo || !boardRef.current) {
      setCoords(null);
      return;
    }

    const compute = () => {
      const board = boardRef.current;
      if (!board) return;
      const cells = board.querySelectorAll<HTMLElement>('[data-cell-index]');
      if (cells.length === 0) return;
      const first = cells[combo[0]];
      const last = cells[combo[combo.length - 1]];
      if (!first || !last) return;
      const boardRect = board.getBoundingClientRect();
      const fr = first.getBoundingClientRect();
      const lr = last.getBoundingClientRect();
      setCoords({
        x1: fr.left - boardRect.left + fr.width / 2,
        y1: fr.top - boardRect.top + fr.height / 2,
        x2: lr.left - boardRect.left + lr.width / 2,
        y2: lr.top - boardRect.top + lr.height / 2,
        w: boardRect.width,
        h: boardRect.height,
      });
    };

    // Wait a frame so layout is stable
    rafRef.current = requestAnimationFrame(compute);
    const onResize = () => compute();
    window.addEventListener('resize', onResize);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [combo, size, boardRef]);

  if (!combo || !coords) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      viewBox={`0 0 ${coords.w} ${coords.h}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="winGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(195 100% 70%)" />
          <stop offset="50%" stopColor="hsl(280 90% 70%)" />
          <stop offset="100%" stopColor="hsl(320 100% 70%)" />
        </linearGradient>
        <filter id="winGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <motion.line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x1}
        y2={coords.y1}
        stroke="url(#winGrad)"
        strokeWidth={8}
        strokeLinecap="round"
        filter="url(#winGlow)"
        animate={{ x2: coords.x2, y2: coords.y2 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      />
      <motion.line
        x1={coords.x1}
        y1={coords.y1}
        x2={coords.x1}
        y2={coords.y1}
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        animate={{ x2: coords.x2, y2: coords.y2, opacity: [1, 0.6, 1] }}
        transition={{ duration: 0.55, ease: 'easeOut', opacity: { duration: 1.6, repeat: Infinity } }}
      />
    </svg>
  );
};

export default WinningLine;
