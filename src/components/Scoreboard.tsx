import { motion } from 'framer-motion';
import { Score } from '@/hooks/useScoreboard';

interface Props {
  score: Score;
  youLabel?: string;
  oppLabel?: string;
  onReset?: () => void;
}

const Scoreboard = ({ score, youLabel = 'You', oppLabel = 'Opp', onReset }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl px-4 py-3 flex items-center justify-between gap-3 card-glow"
    >
      <div className="flex items-center gap-4 flex-1 justify-around text-center">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{youLabel}</div>
          <div className="text-xl font-extrabold text-primary text-glow-cyan">{score.wins}</div>
        </div>
        <div className="w-px h-8 bg-border/40" />
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Draws</div>
          <div className="text-xl font-extrabold text-warning">{score.draws}</div>
        </div>
        <div className="w-px h-8 bg-border/40" />
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{oppLabel}</div>
          <div className="text-xl font-extrabold text-destructive text-glow-pink">{score.losses}</div>
        </div>
      </div>
      {onReset && (
        <button
          onClick={onReset}
          className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition px-2 py-1 rounded-md border border-border/30"
        >
          Reset
        </button>
      )}
    </motion.div>
  );
};

export default Scoreboard;
