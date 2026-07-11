// Shared game types (mirrored from server/types.ts for client use)
export type Color = 'w' | 'b';
export type Role = 'white' | 'black' | 'spectator';
export type GameStatus = 'waiting' | 'playing' | 'checkmate' | 'draw' | 'stalemate' | 'resigned';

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
