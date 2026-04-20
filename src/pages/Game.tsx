import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGameRoom } from '@/hooks/useGameRoom';
import { checkWinner } from '@/lib/gameUtils';
import GameBoard from '@/components/GameBoard';
import PlayerCard from '@/components/PlayerCard';
import StatusBanner from '@/components/StatusBanner';
import GameChat from '@/components/GameChat';
import VoiceChat from '@/components/VoiceChat';
import Scoreboard from '@/components/Scoreboard';
import { useScoreboard } from '@/hooks/useScoreboard';
import { fireWinConfetti } from '@/lib/confetti';

const Game = () => {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();

  const playerId = localStorage.getItem('ttt_player_id') || '';
  const playerName = localStorage.getItem('ttt_player_name') || 'Player';

  const { room, mySymbol, error, loading, makeMove, resetGame } = useGameRoom(
    roomCode || '',
    playerId
  );

  const { score, recordWin, recordLoss, recordDraw, reset: resetScore } =
    useScoreboard(`mp_${roomCode}`);
  const recordedRef = useRef(false);

  useEffect(() => {
    if (!room || room.status !== 'finished' || !mySymbol) return;
    if (recordedRef.current) return;
    recordedRef.current = true;
    if (room.winner === 'draw') {
      recordDraw();
    } else if (room.winner === mySymbol) {
      recordWin();
      fireWinConfetti();
    } else if (room.winner) {
      recordLoss();
    }
  }, [room?.status, room?.winner, mySymbol, recordWin, recordLoss, recordDraw]);

  useEffect(() => {
    if (room?.status === 'playing') recordedRef.current = false;
  }, [room?.status]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-foreground text-xl animate-float">Loading game...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-card/70 rounded-2xl p-8 text-center space-y-4 border border-border/30">
          <p className="text-destructive text-lg font-bold">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 rounded-xl btn-info-gradient text-foreground font-semibold"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!room) return null;

  const { winner: winnerSymbol, combo: winningCombo } = checkWinner(room.board_state);
  const isMyTurn = room.current_turn === mySymbol && room.status === 'playing';
  const isFinished = room.status === 'finished';
  const isWaiting = room.status === 'waiting';

  const getStatusMessage = () => {
    if (isWaiting) return '⏳ Waiting for opponent...';
    if (room.winner === 'draw') return "🤝 It's a Draw!";
    if (winnerSymbol) {
      return winnerSymbol === mySymbol ? '🎉 You Win!' : '😢 You Lose!';
    }
    return isMyTurn ? "🎯 Your Turn" : "⏳ Opponent's Turn";
  };

  const getStatusType = (): 'info' | 'win' | 'draw' | 'waiting' => {
    if (isWaiting) return 'waiting';
    if (room.winner === 'draw') return 'draw';
    if (winnerSymbol) return 'win';
    return isMyTurn ? 'info' : 'waiting';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-glow">
            <span className="text-accent">Tic</span>{' '}
            <span className="text-foreground">Tac</span>{' '}
            <span className="text-destructive">Toe</span>
          </h1>
        </div>

        {/* Room ID badge */}
        <div className="flex justify-center gap-2 flex-wrap">
          <div className="bg-accent/20 border border-accent/40 rounded-full px-4 py-1 text-sm font-bold text-accent">
            Room: {roomCode}
          </div>
          <div className="bg-primary/20 border border-primary/40 rounded-full px-4 py-1 text-sm font-bold text-primary">
            {room.board_size}×{room.board_size}
          </div>
        </div>

        <Scoreboard score={score} youLabel="You" oppLabel="Opp" onReset={resetScore} />

        {/* Player Cards */}
        <div className="flex justify-between items-center gap-4">
          <PlayerCard
            label="Player X"
            symbol="X"
            name={room.player_x === playerId ? playerName : 'Opponent'}
            isActive={room.current_turn === 'X' && room.status === 'playing'}
            isYou={mySymbol === 'X'}
          />
          <div className="text-2xl font-bold text-muted-foreground">VS</div>
          <PlayerCard
            label="Player O"
            symbol="O"
            name={room.player_o === playerId ? playerName : (room.player_o ? 'Opponent' : '???')}
            isActive={room.current_turn === 'O' && room.status === 'playing'}
            isYou={mySymbol === 'O'}
          />
        </div>

        {/* Status */}
        <StatusBanner message={getStatusMessage()} type={getStatusType()} />

        {/* Board */}
        <GameBoard
          board={room.board_state}
          onCellClick={makeMove}
          winningCombo={winningCombo}
          disabled={!isMyTurn || isFinished}
        />

        {/* Action Buttons */}
        {isFinished && (
          <div className="flex gap-3">
            <button
              onClick={resetGame}
              className="flex-1 py-3 rounded-xl btn-success-gradient text-foreground font-bold text-lg hover:brightness-110 transition"
            >
              🔄 Play Again
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 rounded-xl btn-danger-gradient text-foreground font-bold text-lg hover:brightness-110 transition"
            >
              🚪 Exit Room
            </button>
          </div>
        )}

        {!isFinished && (
          <div className="flex justify-center">
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 rounded-xl bg-muted/50 border border-border/30 text-muted-foreground font-semibold hover:brightness-110 transition text-sm"
            >
              Leave Game
            </button>
          </div>
        )}

        {/* Voice + Chat */}
        <VoiceChat roomCode={roomCode || ''} peerId={playerId} />
        <GameChat playerName={playerName} />
      </div>
    </div>
  );
};

export default Game;
