import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteHeader } from '@/components/site-header';
import { MiniBoard } from '@/components/mini-board';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-paper text-ink-2">
      <SiteHeader />

      {/* Split-screen hero */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:py-24">
        <div className="max-w-xl">
          <p className="mb-6 text-xs uppercase tracking-[0.28em] text-muted-foreground">
            Est. 2026 · Vol. I
          </p>
          <h1 className="font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl lg:text-[92px]">
            Chess,
            <br />
            <span className="italic text-muted-foreground">quietly</span> played.
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            A calm, editorial room for real-time chess. Share a code, play a friend, spectate a
            game in progress — no accounts required.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              to="/play"
              className="rounded-full bg-ink-2 px-7 py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
            >
              Start a game
            </Link>
            <Link
              to="/archive"
              className="rounded-full border border-border px-7 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-paper-2"
            >
              Browse the archive
            </Link>
          </div>

          <dl className="mt-14 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {[
              { k: 'Realtime', v: 'Move-by-move' },
              { k: 'Spectate', v: 'Any open game' },
              { k: 'Guests', v: 'No sign-up' },
            ].map((s) => (
              <div key={s.k}>
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">{s.k}</dt>
                <dd className="mt-2 font-display text-xl">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute -inset-8 -z-10 grain rounded-sm opacity-70" />
          <div className="mx-auto aspect-square w-full max-w-[520px]">
            <MiniBoard />
          </div>
          <p className="mt-6 text-center text-xs uppercase tracking-[0.28em] text-muted-foreground">
            fig. 01 · a game in motion
          </p>
        </div>
      </section>

      {/* Feature strip */}
      <section className="border-y border-border bg-paper-2/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-border px-6 py-14 sm:grid-cols-3 sm:divide-x">
          {[
            {
              n: 'I.',
              t: 'Create a room',
              d: 'One click makes a private board with a shareable code. No forms.',
            },
            {
              n: 'II.',
              t: 'Play or watch',
              d: 'Move in real time. Others can spectate and follow the pgn.',
            },
            {
              n: 'III.',
              t: 'Keep the record',
              d: 'Finished games land in the archive, replay move by move.',
            },
          ].map((f) => (
            <div key={f.n} className="px-6 first:pl-0 last:pr-0 sm:px-10">
              <div className="font-display text-3xl italic text-muted-foreground">{f.n}</div>
              <h3 className="mt-3 font-display text-2xl">{f.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-7xl px-6 py-10 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-display text-lg text-foreground">Tempto</span>
          <span>© {new Date().getFullYear()} · Chess, quietly played.</span>
        </div>
      </footer>
    </div>
  );
}
