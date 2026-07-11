import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { SiteHeader } from '@/components/site-header';

export const Route = createFileRoute('/play')({
  component: PlayPage,
});

function makeCode() {
  return Math.random().toString(36).slice(2, 8);
}

function PlayPage() {
  const nav = useNavigate();
  const [code, setCode] = useState('');

  return (
    <div className="min-h-screen bg-paper text-ink-2">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-6 pt-16 pb-24">
        <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">The lobby</p>
        <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">
          Choose your <span className="italic text-muted-foreground">opening</span>.
        </h1>

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          <div className="rounded-sm border border-border bg-card p-8">
            <div className="font-display text-3xl italic text-muted-foreground">I.</div>
            <h2 className="mt-2 font-display text-3xl">New room</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              A fresh board with a private code. Share it with a friend to begin.
            </p>
            <button
              onClick={() => nav({ to: '/game/$code', params: { code: makeCode() } })}
              className="mt-8 w-full rounded-full bg-ink-2 py-3.5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
            >
              Create room
            </button>
          </div>

          <div className="rounded-sm border border-border bg-card p-8">
            <div className="font-display text-3xl italic text-muted-foreground">II.</div>
            <h2 className="mt-2 font-display text-3xl">Join by code</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Enter the room code your opponent sent you.
            </p>
            <form
              className="mt-8 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim()) nav({ to: '/game/$code', params: { code: code.trim() } });
              }}
            >
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="a3f9k2"
                className="flex-1 rounded-full border border-border bg-paper px-5 py-3 text-sm outline-none focus:border-ink-2"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="rounded-full border border-ink-2 px-6 py-3 text-sm font-medium transition-colors hover:bg-ink-2 hover:text-paper"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <p className="mt-14 text-center text-xs uppercase tracking-[0.28em] text-muted-foreground">
          No account needed · Rooms are ephemeral
        </p>
      </div>
    </div>
  );
}
