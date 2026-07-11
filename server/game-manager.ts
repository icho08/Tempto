import { Chess } from 'chess.js';
import { WebSocket } from 'ws';
import type { Color, Role, ServerMessage, GameStatus } from './types.js';

interface PlayerEntry {
  ws: WebSocket;
  role: Role;
}

interface Room {
  code: string;
  game: Chess;
  players: Map<WebSocket, PlayerEntry>;
  whiteConnected: boolean;
  blackConnected: boolean;
  status: GameStatus;
  resignedBy?: Role;
}

export class GameManager {
  private rooms = new Map<string, Room>();

  private getOrCreate(code: string): Room {
    if (!this.rooms.has(code)) {
      this.rooms.set(code, {
        code,
        game: new Chess(),
        players: new Map(),
        whiteConnected: false,
        blackConnected: false,
        status: 'waiting',
      });
    }
    return this.rooms.get(code)!;
  }

  join(code: string, ws: WebSocket): Role {
    const room = this.getOrCreate(code);
    let role: Role;

    if (!room.whiteConnected) {
      role = 'white';
      room.whiteConnected = true;
    } else if (!room.blackConnected) {
      role = 'black';
      room.blackConnected = true;
      if (room.status === 'waiting') room.status = 'playing';
    } else {
      role = 'spectator';
    }

    room.players.set(ws, { ws, role });
    return role;
  }

  leave(code: string, ws: WebSocket): void {
    const room = this.rooms.get(code);
    if (!room) return;

    const player = room.players.get(ws);
    if (player?.role === 'white') room.whiteConnected = false;
    if (player?.role === 'black') room.blackConnected = false;

    room.players.delete(ws);

    if (room.players.size === 0) {
      this.rooms.delete(code);
    }
  }

  move(code: string, ws: WebSocket, from: string, to: string, promotion = 'q'): boolean {
    const room = this.rooms.get(code);
    if (!room) return false;

    const player = room.players.get(ws);
    if (!player || player.role === 'spectator') return false;
    if (room.status !== 'playing') return false;

    const turn = room.game.turn();
    if (player.role === 'white' && turn !== 'w') return false;
    if (player.role === 'black' && turn !== 'b') return false;

    try {
      const result = room.game.move({ from, to, promotion });
      if (!result) return false;
    } catch {
      return false;
    }

    if (room.game.isCheckmate()) room.status = 'checkmate';
    else if (room.game.isStalemate()) room.status = 'stalemate';
    else if (room.game.isDraw()) room.status = 'draw';

    this.broadcast(code);
    return true;
  }

  resign(code: string, ws: WebSocket): void {
    const room = this.rooms.get(code);
    if (!room) return;
    const player = room.players.get(ws);
    if (!player || player.role === 'spectator') return;
    if (room.status !== 'playing') return;
    room.status = 'resigned';
    room.resignedBy = player.role;
    this.broadcast(code);
  }

  reset(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    room.game.reset();
    room.resignedBy = undefined;
    room.status = room.whiteConnected && room.blackConnected ? 'playing' : 'waiting';
    this.broadcast(code);
  }

  getState(code: string) {
    const room = this.rooms.get(code);
    if (!room) return null;
    return {
      fen: room.game.fen(),
      history: room.game.history(),
      turn: room.game.turn() as Color,
      status: room.status,
      players: { white: room.whiteConnected, black: room.blackConnected },
    };
  }

  broadcast(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;

    const stateData = this.getState(code)!;
    const msg: ServerMessage = { type: 'state', ...stateData };
    const data = JSON.stringify(msg);

    for (const [ws] of room.players) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    }
  }
}
