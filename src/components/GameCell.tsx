import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface GameCellProps {
  value: string;
  index: number;
  onClick: () => void;
  isWinning: boolean;
  disabled: boolean;
  size?: number;
}

const GameCell = ({ value, onClick, isWinning, disabled, index, size = 3 }: GameCellProps) => {
  const textSize = size === 3 ? 'text-5xl md:text-6xl' : size === 4 ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl';
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 220, damping: 18 }}
      whileHover={!value && !disabled ? { scale: 1.06 } : undefined}
      whileTap={!value && !disabled ? { scale: 0.94 } : undefined}
      onClick={onClick}
      disabled={disabled || !!value}
      data-cell-index={index}
      className={cn(
        'cell-gradient aspect-square rounded-xl flex items-center justify-center relative overflow-hidden',
        textSize,
        'font-bold transition-colors duration-200',
        'border border-primary/25 backdrop-blur-sm',
        'disabled:cursor-not-allowed',
        !value && !disabled && 'hover:border-primary/70 hover:shadow-[0_0_20px_hsl(195_100%_60%/0.5)] cursor-pointer',
        isWinning && 'animate-celebrate ring-2 ring-accent shadow-[0_0_30px_hsl(195_100%_60%/0.9)]',
      )}
    >
      {value && (
        <span
          className={cn(
            'animate-pop-in drop-shadow-[0_0_12px_currentColor]',
            value === 'X' ? 'text-primary text-glow-cyan' : 'text-destructive text-glow-pink'
          )}
        >
          {value}
        </span>
      )}
    </motion.button>
  );
};

export default GameCell;
