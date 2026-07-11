import { useEffect, useRef, useState, useCallback } from 'react';
import type { Role, GameStatus, ServerMessage, Color } from '@/types/game';

export type { Role, GameStatus };

export interface SocketGameState {
  fen: string;
  history: string[];
  turn: Color;
  status: GameStatus;
  players: { white: boolean; black: boolean };
  role: Role | null;
  connected: boolean;
  error: string | null;
}

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function useChessSocket(code: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, setState] = useState<SocketGameState>({
    fen: INITIAL_FEN,
    history: [],
    turn: 'w',
    status: 'waiting',
    players: { white: false, black: false },
    role: null,
    connected: false,
    error: null,
  });

  const send = useCallback((msg: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const move = useCallback(
    (from: string, to: string, promotion = 'q') => send({ type: 'move', from, to, promotion }),
    [send],
  );
  const resign = useCallback(() => send({ type: 'resign' }), [send]);
  const reset = useCallback(() => send({ type: 'reset' }), [send]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setState((s) => ({ ...s, connected: true, error: null }));
      ws.send(JSON.stringify({ type: 'join', code }));
    };

    ws.onclose = () => setState((s) => ({ ...s, connected: false }));

    ws.onerror = () =>
      setState((s) => ({ ...s, error: 'Connection lost — retrying…', connected: false }));

    ws.onmessage = (event) => {
      const msg: ServerMessage = JSON.parse(event.data as string);

      if (msg.type === 'joined') {
        setState((s) => ({
          ...s,
          role: msg.role,
          fen: msg.fen,
          history: msg.history,
          turn: msg.turn,
          status: msg.status,
          players: msg.players,
          error: null,
        }));
      } else if (msg.type === 'state') {
        setState((s) => ({
          ...s,
          fen: msg.fen,
          history: msg.history,
          turn: msg.turn,
          status: msg.status,
          players: msg.players,
        }));
      } else if (msg.type === 'error') {
        setState((s) => ({ ...s, error: msg.message }));
        setTimeout(() => setState((s) => ({ ...s, error: null })), 2500);
      }
    };

    return () => {
      ws.close();
    };
  }, [code]);

  return { ...state, move, resign, reset };
}
