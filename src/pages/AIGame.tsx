import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GameBoard from '@/components/GameBoard';
import StatusBanner from '@/components/StatusBanner';
import PlayerCard from '@/components/PlayerCard';
import SoundToggle from '@/components/SoundToggle';
import Scoreboard from '@/components/Scoreboard';
import AITrashTalk, { TalkMessage } from '@/components/AITrashTalk';
import { BoardState, Player, checkDraw, checkWinner, emptyBoard } from '@/lib/gameUtils';
import { Difficulty, getAIMove } from '@/lib/aiPlayer';
import { useSounds } from '@/hooks/useSounds';
import { useScoreboard } from '@/hooks/useScoreboard';
import { fireWinConfetti } from '@/lib/confetti';
import { pickLine, TalkEvent } from '@/lib/aiTrashTalk';

const AIGame = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const difficulty = (params.get('difficulty') as Difficulty) || 'medium';
  const sizeParam = parseInt(params.get('size') || '3', 10);
  const size = [3, 4, 5].includes(sizeParam) ? sizeParam : 3;
  const playerName = localStorage.getItem('ttt_player_name') || 'You';

  const humanSymbol: Player = 'X';
  const aiSymbol: Player = 'O';

  const [board, setBoard] = useState<BoardState>(() => emptyBoard(size));
  const [turn, setTurn] = useState<Player>('X');
  const [finished, setFinished] = useState(false);
  const recordedRef = useRef(false);
  const { play, muted, toggleMute } = useSounds();
  const { score, recordWin, recordLoss, recordDraw, reset: resetScore } =
    useScoreboard(`ai_${difficulty}_${size}`);

  // Sarcastic AI banter
  const [talkEnabled, setTalkEnabled] = useState<boolean>(
    () => localStorage.getItem('ttt_ai_banter') !== '0'
  );
  const [talkMessages, setTalkMessages] = useState<TalkMessage[]>([]);
  const talkIdRef = useRef(0);
  const pushTalk = (event: TalkEvent, from: 'ai' | 'you' = 'ai') => {
    setTalkMessages((prev) => [
      ...prev.slice(-19),
      { id: ++talkIdRef.current, text: pickLine(event), from },
    ]);
  };
  const toggleTalk = () => {
    setTalkEnabled((v) => {
      const next = !v;
      localStorage.setItem('ttt_ai_banter', next ? '1' : '0');
      return next;
    });
  };

  // Greet once
  useEffect(() => {
    if (talkMessages.length === 0) pushTalk('start', 'ai');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { winner: winnerSymbol, combo: winningCombo } = useMemo(
    () => checkWinner(board),
    [board]
  );
  const isDraw = !winnerSymbol && checkDraw(board);

  // End-of-game effects
  useEffect(() => {
    if ((winnerSymbol || isDraw) && !recordedRef.current) {
      recordedRef.current = true;
      setFinished(true);
      const t = setTimeout(() => {
        if (winnerSymbol === humanSymbol) {
          play('win');
          recordWin();
          fireWinConfetti();
          pushTalk('humanWin', 'ai');
        } else if (winnerSymbol === aiSymbol) {
          play('draw');
          recordLoss();
          pushTalk('aiWin', 'ai');
        } else {
          play('draw');
          recordDraw();
          pushTalk('draw', 'ai');
        }
      }, 200);
      return () => clearTimeout(t);
    }
  }, [winnerSymbol, isDraw, play, humanSymbol, aiSymbol, recordWin, recordLoss, recordDraw]);

  // AI turn
  useEffect(() => {
    if (finished || turn !== aiSymbol) return;
    const t = setTimeout(() => {
      const move = getAIMove(board, aiSymbol, difficulty);
      if (move < 0) return;
      const next = [...board];
      next[move] = aiSymbol;
      setBoard(next);
      play('click');
      setTurn(humanSymbol);
      // Occasional banter from AI
      if (Math.random() < 0.55) pushTalk('aiMove', 'ai');
    }, 500);
    return () => clearTimeout(t);
  }, [turn, finished, board, difficulty, aiSymbol, humanSymbol, play]);

  const handleCellClick = (i: number) => {
    if (finished || board[i] || turn !== humanSymbol) return;
    const next = [...board];
    next[i] = humanSymbol;
    setBoard(next);
    play('click');
    setTurn(aiSymbol);
    if (Math.random() < 0.4) pushTalk('humanMove', 'ai');
  };

  const reset = () => {
    setBoard(emptyBoard(size));
    setTurn('X');
    setFinished(false);
    recordedRef.current = false;
    setTalkMessages([]);
    talkIdRef.current = 0;
    setTimeout(() => pushTalk('start', 'ai'), 100);
  };

  const status = (() => {
    if (winnerSymbol === humanSymbol) return '🎉 You Win!';
    if (winnerSymbol === aiSymbol) return '🤖 AI Wins!';
    if (isDraw) return "🤝 It's a Draw!";
    return turn === humanSymbol ? '🎯 Your Turn' : '🤖 AI Thinking...';
  })();

  const statusType: 'info' | 'win' | 'draw' | 'waiting' =
    winnerSymbol ? 'win' : isDraw ? 'draw' : turn === humanSymbol ? 'info' : 'waiting';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="w-9" />
          <h1 className="text-2xl font-extrabold text-glow text-center">
            <span className="text-accent">Tic</span>{' '}
            <span className="text-foreground">Tac</span>{' '}
            <span className="text-destructive">Toe</span>
          </h1>
          <SoundToggle muted={muted} onToggle={toggleMute} />
        </div>

        <div className="flex justify-center gap-2 flex-wrap">
          <div className="bg-primary/20 border border-primary/40 rounded-full px-4 py-1 text-sm font-bold text-primary capitalize">
            🤖 {difficulty}
          </div>
          <div className="bg-accent/20 border border-accent/40 rounded-full px-4 py-1 text-sm font-bold text-accent">
            {size}×{size}
          </div>
        </div>

        <Scoreboard score={score} youLabel="You" oppLabel="AI" onReset={resetScore} />

        <div className="flex justify-between items-center gap-4">
          <PlayerCard label="You" symbol="X" name={playerName} isActive={turn === 'X' && !finished} isYou />
          <div className="text-2xl font-bold text-muted-foreground">VS</div>
          <PlayerCard label="AI" symbol="O" name="Computer" isActive={turn === 'O' && !finished} isYou={false} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={status}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
          >
            <StatusBanner message={status} type={statusType} />
          </motion.div>
        </AnimatePresence>

        <GameBoard
          board={board}
          onCellClick={handleCellClick}
          winningCombo={winningCombo}
          disabled={finished || turn !== humanSymbol}
        />

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={reset}
            className="flex-1 py-3 rounded-xl btn-success-gradient text-foreground font-bold text-lg"
          >
            🔄 Restart
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/')}
            className="flex-1 py-3 rounded-xl btn-danger-gradient text-foreground font-bold text-lg"
          >
            🏠 Menu
          </motion.button>
        </div>

        <AITrashTalk messages={talkMessages} enabled={talkEnabled} onToggle={toggleTalk} />
      </div>
    </motion.div>
  );
};

export default AIGame;
