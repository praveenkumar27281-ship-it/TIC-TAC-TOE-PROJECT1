import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { BoardState, checkWinner, checkDraw, emptyBoard, getBoardSize } from '@/lib/gameUtils';
import { Json } from '@/integrations/supabase/types';

export type GameRoom = {
  id: string;
  room_code: string;
  board_state: BoardState;
  current_turn: string;
  player_x: string | null;
  player_o: string | null;
  winner: string | null;
  status: string;
  board_size: number;
};

export function useGameRoom(roomCode: string, playerId: string) {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [mySymbol, setMySymbol] = useState<'X' | 'O' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const parseBoard = (bs: Json, size: number): BoardState => {
    if (Array.isArray(bs) && bs.length === size * size) return bs.map(String);
    return emptyBoard(size);
  };

  useEffect(() => {
    if (!roomCode) return;

    const fetchRoom = async () => {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('room_code', roomCode)
        .single();

      if (fetchError || !data) {
        setError('Room not found');
        setLoading(false);
        return;
      }

      const size = (data as any).board_size || 3;
      const parsed: GameRoom = {
        ...data,
        board_size: size,
        board_state: parseBoard(data.board_state, size),
      };
      setRoom(parsed);

      if (data.player_x === playerId) setMySymbol('X');
      else if (data.player_o === playerId) setMySymbol('O');
      else if (!data.player_x) {
        await supabase.from('game_rooms').update({ player_x: playerId, status: data.player_o ? 'playing' : 'waiting' }).eq('id', data.id);
        setMySymbol('X');
      } else if (!data.player_o) {
        await supabase.from('game_rooms').update({ player_o: playerId, status: 'playing' }).eq('id', data.id);
        setMySymbol('O');
      } else {
        setError('Room is full');
      }

      setLoading(false);
    };

    fetchRoom();

    const channel = supabase
      .channel(`room-${roomCode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'game_rooms', filter: `room_code=eq.${roomCode}` },
        (payload) => {
          if (payload.new && typeof payload.new === 'object' && 'board_state' in payload.new) {
            const newData = payload.new as any;
            const size = newData.board_size || 3;
            setRoom({
              ...newData,
              board_size: size,
              board_state: parseBoard(newData.board_state, size),
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomCode, playerId]);

  const makeMove = useCallback(
    async (index: number) => {
      if (!room || !mySymbol) return;
      if (room.status !== 'playing') return;
      if (room.current_turn !== mySymbol) return;
      if (room.board_state[index] !== '') return;
      if (room.winner) return;

      const newBoard = [...room.board_state];
      newBoard[index] = mySymbol;

      const { winner } = checkWinner(newBoard);
      const isDraw = checkDraw(newBoard);

      const updates: any = {
        board_state: newBoard as unknown as Json,
        current_turn: mySymbol === 'X' ? 'O' : 'X',
        updated_at: new Date().toISOString(),
      };

      if (winner) {
        updates.winner = winner;
        updates.status = 'finished';
      } else if (isDraw) {
        updates.winner = 'draw';
        updates.status = 'finished';
      }

      await supabase.from('game_rooms').update(updates).eq('id', room.id);
    },
    [room, mySymbol]
  );

  const resetGame = useCallback(async () => {
    if (!room) return;
    await supabase.from('game_rooms').update({
      board_state: emptyBoard(room.board_size) as unknown as Json,
      current_turn: 'X',
      winner: null,
      status: 'playing',
      updated_at: new Date().toISOString(),
    }).eq('id', room.id);
  }, [room]);

  return { room, mySymbol, error, loading, makeMove, resetGame };
}
