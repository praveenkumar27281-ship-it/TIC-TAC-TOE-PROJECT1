import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, Bot, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { generateRoomCode } from '@/lib/gameUtils';
import { useSounds } from '@/hooks/useSounds';
import type { Difficulty } from '@/lib/aiPlayer';

type Mode = 'menu' | 'multiplayer' | 'ai';

const Home = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('menu');
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('ttt_player_name') || ''
  );
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [boardSize, setBoardSize] = useState<3 | 4 | 5>(
    () => (parseInt(localStorage.getItem('ttt_board_size') || '3', 10) as 3 | 4 | 5)
  );
  const { play, muted, toggleMute } = useSounds();

  const persistSize = (s: 3 | 4 | 5) => {
    setBoardSize(s);
    localStorage.setItem('ttt_board_size', String(s));
  };

  const playerId = () => {
    let id = localStorage.getItem('ttt_player_id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('ttt_player_id', id);
    }
    return id;
  };

  const createRoom = async () => {
    if (!playerName.trim()) { setError('Enter your name'); return; }
    setCreating(true);
    setError('');
    play('click');
    const code = generateRoomCode();
    const pid = playerId();

    const { error: insertError } = await supabase.from('game_rooms').insert({
      room_code: code,
      player_x: pid,
      status: 'waiting',
      board_size: boardSize,
      board_state: Array(boardSize * boardSize).fill(''),
    });

    if (insertError) {
      setError('Failed to create room');
      setCreating(false);
      return;
    }

    localStorage.setItem('ttt_player_name', playerName.trim());
    navigate(`/game/${code}`);
  };

  const joinRoom = () => {
    if (!playerName.trim()) { setError('Enter your name'); return; }
    if (!joinCode.trim()) { setError('Enter room ID'); return; }
    setError('');
    play('click');
    localStorage.setItem('ttt_player_name', playerName.trim());
    navigate(`/game/${joinCode.trim()}`);
  };

  const startAI = () => {
    if (!playerName.trim()) { setError('Enter your name'); return; }
    play('click');
    localStorage.setItem('ttt_player_name', playerName.trim());
    navigate(`/ai?difficulty=${difficulty}&size=${boardSize}`);
  };

  const SizePicker = () => (
    <div>
      <p className="text-center text-sm text-muted-foreground tracking-widest uppercase mb-2">Board Size</p>
      <div className="grid grid-cols-3 gap-2">
        {([3, 4, 5] as const).map((s) => (
          <motion.button
            key={s}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onMouseEnter={() => play('hover')}
            onClick={() => { play('click'); persistSize(s); }}
            className={`py-2 rounded-xl font-bold transition ${
              boardSize === s
                ? 'btn-info-gradient text-foreground glow-cyan'
                : 'glass text-muted-foreground hover:text-foreground'
            }`}
          >
            {s}×{s}
          </motion.button>
        ))}
      </div>
    </div>
  );

  const cardMotion = {
    initial: { opacity: 0, y: 16, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -16, scale: 0.98 },
    transition: { duration: 0.3 },
  };

  const difficultyStyles: Record<Difficulty, string> = {
    easy: 'btn-success-gradient glow-green',
    medium: 'btn-warning-gradient glow-cyan',
    hard: 'btn-danger-gradient glow-red',
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm tracking-[0.4em] text-primary/80 uppercase flex items-center justify-center gap-2"
          >
            <span className="text-primary">+</span> Welcome to <span className="text-primary">+</span>
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            className="text-5xl md:text-6xl font-extrabold text-glow tracking-wider animate-flicker"
          >
            <span className="text-primary">TIC</span>{' '}
            <span className="text-foreground">TAC</span>{' '}
            <span className="text-destructive">TOE</span>
          </motion.h1>
          <div className="neon-divider mx-auto max-w-[200px]" />
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-3xl p-6 card-glow"
        >
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Your Name</label>
            <input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 rounded-xl bg-muted/40 border border-primary/20 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary focus:border-primary/50 transition"
            />
          </div>

          <AnimatePresence mode="wait">
            {mode === 'menu' && (
              <motion.div key="menu" {...cardMotion} className="space-y-3 mt-4">
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onMouseEnter={() => play('hover')}
                  onClick={() => { play('click'); setMode('multiplayer'); setError(''); }}
                  className="w-full py-4 rounded-xl btn-info-gradient text-foreground font-bold text-lg glow-cyan flex items-center justify-center gap-3"
                >
                  <Wifi className="size-5" /> Play Online
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onMouseEnter={() => play('hover')}
                  onClick={() => { play('click'); setMode('ai'); setError(''); }}
                  className="w-full py-4 rounded-xl btn-secondary-gradient text-foreground font-bold text-lg glow-purple flex items-center justify-center gap-3"
                >
                  <Bot className="size-5" /> Play vs A.I.
                </motion.button>
              </motion.div>
            )}

            {mode === 'multiplayer' && (
              <motion.div key="mp" {...cardMotion} className="space-y-4 mt-4">
                <SizePicker />
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onMouseEnter={() => play('hover')}
                  onClick={createRoom}
                  disabled={creating}
                  className="w-full py-3 rounded-xl btn-info-gradient text-foreground font-bold text-lg glow-cyan disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Plus className="size-5" /> {creating ? 'Creating...' : 'Create Room'}
                </motion.button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 neon-divider" />
                  <span className="text-muted-foreground text-sm">or</span>
                  <div className="flex-1 neon-divider" />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Room ID</label>
                  <input
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Enter Room ID"
                    className="w-full px-4 py-3 rounded-xl bg-muted/40 border border-primary/20 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onMouseEnter={() => play('hover')}
                  onClick={joinRoom}
                  className="w-full py-3 rounded-xl btn-secondary-gradient text-foreground font-bold text-lg glow-purple"
                >
                  🚪 Join Room
                </motion.button>
              </motion.div>
            )}

            {mode === 'ai' && (
              <motion.div key="ai" {...cardMotion} className="space-y-4 mt-4">
                <p className="text-center text-sm text-muted-foreground tracking-widest uppercase">Select Difficulty</p>
                <div className="space-y-2">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                    <motion.button
                      key={d}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onMouseEnter={() => play('hover')}
                      onClick={() => { play('click'); setDifficulty(d); }}
                      className={`w-full py-3 rounded-xl font-bold text-lg capitalize transition ${
                        difficulty === d
                          ? `${difficultyStyles[d]} text-foreground`
                          : 'glass text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {d}
                    </motion.button>
                  ))}
                </div>

                <SizePicker />

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={startAI}
                  className="w-full py-3 rounded-xl btn-info-gradient text-foreground font-bold text-lg glow-cyan"
                >
                  ▶️ Start Game
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {mode !== 'menu' && (
            <button
              onClick={() => { play('click'); setMode('menu'); setError(''); }}
              className="w-full mt-3 text-sm text-muted-foreground hover:text-primary transition"
            >
              ← Back
            </button>
          )}

          {error && (
            <p className="text-destructive text-sm text-center font-medium mt-3 animate-flicker">{error}</p>
          )}
        </motion.div>

        {/* Sound toggle pill */}
        <div className="flex justify-center">
          <button
            onClick={toggleMute}
            className="glass rounded-full px-4 py-2 flex items-center gap-3 text-sm font-semibold text-foreground hover:glow-cyan transition"
          >
            <span className="text-muted-foreground">Sound:</span>
            <span className={muted ? 'text-destructive' : 'text-success'}>
              {muted ? 'OFF' : 'ON'}
            </span>
            <span className={`relative w-10 h-5 rounded-full transition ${muted ? 'bg-muted' : 'btn-success-gradient'}`}>
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-all ${muted ? 'left-0.5' : 'left-[22px]'}`}
              />
            </span>
          </button>
        </div>
        

        <p className="text-center text-muted-foreground/70 text-xs">
          © 2026 · Powered by Lovable Cloud
        </p>
      </div>
    </div>
  );
};

export default Home;
