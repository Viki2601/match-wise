import { Icon } from "./Icon";

export function PageHeader() {
  return (
    <header className="sticky top-0 border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <a href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-ink" aria-label="Matchwise home">
          <span className="text-[17px]">Match<span className="font-extrabold text-emerald-800">wise</span></span>
        </a>
        <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-accent sm:flex">
          <Icon name="shield" className="h-4 w-4" />
          Candidate-first, evidence-led
        </div>
      </div>
    </header>
  );
}