import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="border-b border-border/60 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" aria-label="Tempto — home" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-sm bg-ink-2 text-paper font-display text-lg leading-none">T</span>
          <span className="font-display text-2xl leading-none tracking-tight">Tempto</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground sm:flex">
          <Link to="/play" className="hover:text-foreground transition-colors">Play</Link>
          <Link to="/archive" className="hover:text-foreground transition-colors">Archive</Link>
          <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
        </nav>
        <Link
          to="/play"
          className="rounded-full bg-ink-2 px-5 py-2 text-sm text-paper transition-opacity hover:opacity-90"
        >
          Start a game
        </Link>
      </div>
    </header>
  );
}