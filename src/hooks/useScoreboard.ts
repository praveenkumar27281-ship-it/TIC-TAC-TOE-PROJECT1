import { useCallback, useEffect, useState } from 'react';

export type Score = { wins: number; losses: number; draws: number };

const KEY = (id: string) => `ttt_score_${id}`;
const empty: Score = { wins: 0, losses: 0, draws: 0 };

export function useScoreboard(id: string) {
  const [score, setScore] = useState<Score>(empty);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY(id));
      setScore(raw ? JSON.parse(raw) : empty);
    } catch {
      setScore(empty);
    }
  }, [id]);

  const persist = (s: Score) => {
    setScore(s);
    localStorage.setItem(KEY(id), JSON.stringify(s));
  };

  const recordWin = useCallback(() => persist({ ...score, wins: score.wins + 1 }), [score, id]);
  const recordLoss = useCallback(() => persist({ ...score, losses: score.losses + 1 }), [score, id]);
  const recordDraw = useCallback(() => persist({ ...score, draws: score.draws + 1 }), [score, id]);
  const reset = useCallback(() => persist(empty), [id]);

  return { score, recordWin, recordLoss, recordDraw, reset };
}
