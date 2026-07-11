import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

// A silent, self-playing decorative board for the landing hero.
export function MiniBoard() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());

  useEffect(() => {
    const id = setInterval(() => {
      const moves = game.moves();
      if (game.isGameOver() || moves.length === 0) {
        game.reset();
      } else {
        game.move(moves[Math.floor(Math.random() * moves.length)]!);
      }
      setFen(game.fen());
    }, 1600);
    return () => clearInterval(id);
  }, [game]);

  const options = useMemo(
    () => ({
      position: fen,
      allowDragging: false,
      animationDurationInMs: 500,
      boardStyle: {
        borderRadius: 2,
        boxShadow: "0 30px 60px -30px oklch(0 0 0 / 0.35)",
      },
      darkSquareStyle: { backgroundColor: "oklch(0.32 0.008 60)" },
      lightSquareStyle: { backgroundColor: "oklch(0.94 0.008 80)" },
    }),
    [fen],
  );

  return <Chessboard options={options} />;
}