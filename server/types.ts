export type Color = 'w' | 'b';
export type Role = 'white' | 'black' | 'spectator';
export type GameStatus = 'waiting' | 'playing' | 'checkmate' | 'draw' | 'stalemate' | 'resigned';

// Client → Server
export type ClientMessage =
  | { type: 'join'; code: string }
  | { type: 'move'; from: string; to: string; promotion?: string }
  | { type: 'resign' }
  | { type: 'reset' };

// Server → Client
export type ServerMessage =
  | {
      type: 'joined';
      role: Role;
      fen: string;
      history: string[];
      turn: Color;
      status: GameStatus;
      players: { white: boolean; black: boolean };
    }
  | {
      type: 'state';
      fen: string;
      history: string[];
      turn: Color;
      status: GameStatus;
      players: { white: boolean; black: boolean };
    }
  | { type: 'error'; message: string };
