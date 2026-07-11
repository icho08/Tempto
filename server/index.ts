import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { GameManager } from './game-manager.js';
import type { ClientMessage } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ?? 3001;

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const gm = new GameManager();

// Serve built frontend in production
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

wss.on('connection', (ws: WebSocket) => {
  let currentCode: string | null = null;

  ws.on('message', (raw) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw.toString()) as ClientMessage;
    } catch {
      return;
    }

    if (msg.type === 'join') {
      if (currentCode) {
        gm.leave(currentCode, ws);
        gm.broadcast(currentCode);
      }
      currentCode = msg.code;
      const role = gm.join(currentCode, ws);
      const state = gm.getState(currentCode)!;

      ws.send(JSON.stringify({ type: 'joined', role, ...state }));
      // Let others know someone joined
      gm.broadcast(currentCode);
      return;
    }

    if (!currentCode) return;

    if (msg.type === 'move') {
      const ok = gm.move(currentCode, ws, msg.from, msg.to, msg.promotion);
      if (!ok) ws.send(JSON.stringify({ type: 'error', message: 'Invalid move' }));
    } else if (msg.type === 'resign') {
      gm.resign(currentCode, ws);
    } else if (msg.type === 'reset') {
      gm.reset(currentCode);
    }
  });

  ws.on('close', () => {
    if (currentCode) {
      gm.leave(currentCode, ws);
      gm.broadcast(currentCode);
    }
  });
});

server.listen(PORT, () => {
  console.log(`[server] Listening on http://0.0.0.0:${PORT}`);
});
