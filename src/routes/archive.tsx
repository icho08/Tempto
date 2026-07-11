import { createFileRoute } from '@tanstack/react-router';
import { SiteHeader } from '@/components/site-header';

export const Route = createFileRoute('/archive')({
  component: () => (
    <div className="min-h-screen bg-paper text-ink-2">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">The archive</p>
        <h1 className="mt-4 font-display text-6xl leading-tight">
          Kept, <span className="italic text-muted-foreground">for the record.</span>
        </h1>
        <p className="mx-auto mt-8 max-w-md text-muted-foreground">
          Finished games will appear here once realtime rooms are live. Coming in the next release,
          alongside replay and player profiles.
        </p>
      </div>
    </div>
  ),
});
