import { createFileRoute } from '@tanstack/react-router';
import { SiteHeader } from '@/components/site-header';

export const Route = createFileRoute('/about')({
  component: () => (
    <div className="min-h-screen bg-paper text-ink-2">
      <SiteHeader />
      <article className="mx-auto max-w-2xl px-6 py-24">
        <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Colophon</p>
        <h1 className="mt-4 font-display text-6xl leading-tight">
          Tempto is a <span className="italic">quiet</span> place for chess.
        </h1>
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-muted-foreground">
          <p>
            The board deserves attention. So we removed the ads, the ratings, the ladders, and the
            noise. A room, a code, a game.
          </p>
          <p>
            Play a friend across the city or the table. Share a link and let others watch. When the
            game ends, keep it in the archive — or don't.
          </p>
          <p>Typeset in Instrument Serif and Work Sans on paper. Built with care.</p>
        </div>
      </article>
    </div>
  ),
});
