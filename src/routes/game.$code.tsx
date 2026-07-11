import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo, useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { SiteHeader } from '@/components/site-header';
import { useChessSocket } from '@/hooks/use-chess-socket';

export const Route = createFileRoute('/game/$code')({
  component: GameRoom,
});

function GameRoom() {
  const { code } = Route.useParams();
  const { fen, history, turn, status, players, role, connected, error, move, resign, reset } =
    useChessSocket(code);

  const isOver = status === 'checkmate' || status === 'draw' || status === 'stalemate' || status === 'resigned';
  const myTurn =
    (role === 'white' && turn === 'w') || (role === 'black' && turn === 'b');
  const canMove = connected && !isOver && myTurn && status === 'playing';

  const statusLabel = (() => {
    if (!connected) return 'Connecting…';
    if (status === 'waiting') {
      if (role === 'white') return 'Waiting for opponent — share the link';
      return 'Waiting for white to move…';
    }
    if (status === 'checkmate') return `Checkmate — ${turn === 'w' ? 'Black' : 'White'} wins`;
    if (status === 'draw') return 'Draw';
    if (status === 'stalemate') return 'Stalemate — Draw';
    if (status === 'resigned') return 'Opponent resigned';
    if (myTurn) return `Your turn (${role})`;
    return `${turn === 'w' ? 'White' : 'Black'} to move`;
  })();

  const boardOrientation: 'white' | 'black' =
    role === 'black' ? 'black' : 'white';

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  // Compute legal destination squares for the selected piece (read-only, client-side)
  const legalSquares = useMemo(() => {
    if (!selectedSquare || !canMove) return new Set<string>();
    try {
      const chess = new Chess(fen);
      return new Set(
        chess.moves({ square: selectedSquare as Parameters<typeof chess.moves>[0]['square'], verbose: true })
          .map((m) => m.to),
      );
    } catch {
      return new Set<string>();
    }
  }, [selectedSquare, fen, canMove]);

  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (selectedSquare) {
      styles[selectedSquare] = { background: 'rgba(255, 255, 255, 0.25)' };
    }
    for (const sq of legalSquares) {
      styles[sq] = {
        background:
          'radial-gradient(circle, oklch(0 0 0 / 0.22) 28%, transparent 29%)',
      };
    }
    return styles;
  }, [selectedSquare, legalSquares]);

  const handleSquareClick = useCallback(
    (square: string) => {
      if (!canMove) return;

      // If clicking a legal destination square — make the move
      if (selectedSquare && legalSquares.has(square)) {
        move(selectedSquare, square);
        setSelectedSquare(null);
        return;
      }

      // Toggle selection: pick the clicked piece if it belongs to the active player
      const chess = new Chess(fen);
      const piece = chess.get(square as Parameters<typeof chess.get>[0]);
      const myColor = role === 'white' ? 'w' : 'b';
      if (piece && piece.color === myColor) {
        setSelectedSquare(square === selectedSquare ? null : square);
      } else {
        setSelectedSquare(null);
      }
    },
    [canMove, selectedSquare, legalSquares, move, fen, role],
  );

  const options = useMemo(
    () => ({
      position: fen,
      boardOrientation,
      onPieceDrop: ({
        sourceSquare,
        targetSquare,
      }: {
        sourceSquare: string;
        targetSquare: string | null;
      }) => {
        if (!canMove || !targetSquare) return false;
        move(sourceSquare, targetSquare);
        setSelectedSquare(null);
        return true;
      },
      onSquareClick: handleSquareClick,
      customSquareStyles,
      animationDurationInMs: 200,
      boardStyle: {
        borderRadius: 2,
        boxShadow: '0 30px 60px -30px oklch(0 0 0 / 0.35)',
      },
      darkSquareStyle: { backgroundColor: 'oklch(0.32 0.008 60)' },
      lightSquareStyle: { backgroundColor: 'oklch(0.94 0.008 80)' },
      arePiecesDraggable: canMove,
    }),
    [fen, boardOrientation, canMove, move, handleSquareClick, customSquareStyles],
  );

  // Group history into ply pairs
  const rows: Array<{ n: number; w?: string; b?: string }> = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({ n: i / 2 + 1, w: history[i], b: history[i + 1] });
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink-2">
      <SiteHeader />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Room</p>
            <h1 className="mt-1 truncate font-display text-4xl sm:text-5xl">{code}</h1>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-400'}`}
              />
              <span className="text-xs text-muted-foreground">
                {connected ? (
                  <>
                    {players.white ? '● White' : '○ White'}{' '}
                    {players.black ? '● Black' : '○ Black'}
                  </>
                ) : (
                  'Disconnected'
                )}
              </span>
              {role && (
                <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-xs capitalize text-muted-foreground">
                  You: {role}
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={share}
              className="rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:bg-paper-2"
            >
              Share link
            </button>
            <Link
              to="/play"
              className="rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:bg-paper-2"
            >
              Leave
            </Link>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 rounded-sm border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Board */}
          <div>
            <div className="mx-auto aspect-square w-full max-w-[640px]">
              <Chessboard options={options} />
            </div>
            <p className="mt-6 text-center font-display text-xl italic text-muted-foreground">
              {statusLabel}
            </p>
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-6">
            {/* Move history */}
            <div className="rounded-sm border border-border bg-card p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Moves</p>
              <div className="mt-3 max-h-[360px] overflow-y-auto">
                {rows.length === 0 ? (
                  <p className="py-6 text-center text-sm italic text-muted-foreground">
                    The board waits.
                  </p>
                ) : (
                  <ol className="divide-y divide-border">
                    {rows.map((r) => (
                      <li
                        key={r.n}
                        className="grid grid-cols-[2rem_1fr_1fr] gap-2 py-2 font-mono text-sm"
                      >
                        <span className="text-muted-foreground">{r.n}.</span>
                        <span>{r.w}</span>
                        <span>{r.b ?? ''}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {role !== 'spectator' && !isOver && status === 'playing' && (
                <button
                  onClick={resign}
                  className="flex-1 rounded-full border border-border px-4 py-2.5 text-sm transition-colors hover:bg-paper-2"
                >
                  Resign
                </button>
              )}
              {isOver && (
                <button
                  onClick={reset}
                  className="flex-1 rounded-full bg-ink-2 px-4 py-2.5 text-sm text-paper transition-opacity hover:opacity-90"
                >
                  New game
                </button>
              )}
            </div>

            {/* Role description */}
            <p className="text-xs leading-relaxed text-muted-foreground">
              {role === 'spectator'
                ? 'You are spectating this game.'
                : role
                  ? `You are playing as ${role}. ${status === 'waiting' ? 'Share this link so your opponent can join.' : ''}`
                  : 'Joining room…'}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
