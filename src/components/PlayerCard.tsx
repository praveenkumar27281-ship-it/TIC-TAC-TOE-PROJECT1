import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface PlayerCardProps {
  label: string;
  symbol: 'X' | 'O';
  name: string;
  isActive: boolean;
  isYou: boolean;
}

const PlayerCard = ({ label, symbol, name, isActive, isYou }: PlayerCardProps) => {
  const isX = symbol === 'X';
  return (
    <motion.div
      animate={isActive ? { scale: 1.05 } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      className={cn(
        'flex flex-col items-center gap-1 px-4 py-3 rounded-2xl transition-colors duration-300 glass',
        isActive && (isX ? 'glow-cyan' : 'glow-pink'),
      )}
    >
      <div
        className={cn(
          'w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold border-2',
          isX
            ? 'bg-primary/15 text-primary border-primary/60 text-glow-cyan'
            : 'bg-destructive/15 text-destructive border-destructive/60 text-glow-pink',
        )}
      >
        {symbol}
      </div>
      <span className="text-sm font-semibold text-foreground truncate max-w-[90px]">
        {name || label}
      </span>
      {isYou && (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/30 text-primary border border-primary/40">
          You
        </span>
      )}
    </motion.div>
  );
};

export default PlayerCard;
