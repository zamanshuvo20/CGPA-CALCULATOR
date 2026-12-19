import { BookOpen, Moon, RotateCcw, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenScale: () => void;
  onOpenReset: () => void;
}

/**
 * Compact sticky top bar keeping total mobile fixed chrome well under 15% height.
 * Brand wordmark stays single-line; action buttons stay accessible with crisp contrast.
 */
export function Header({
  theme,
  onToggleTheme,
  onOpenScale,
  onOpenReset,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B1224]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        {/* Compact brand mark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B1F5C] dark:focus-visible:outline-blue-400"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F5C] font-display text-xs font-bold tracking-tight text-white dark:bg-blue-600"
          >
            IUB
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
            <span className="sm:hidden">CGPA</span>
            <span className="hidden sm:inline">CGPA Calculator</span>
          </span>
        </a>

        {/* Utility actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenScale}
            aria-label="Open grading scale table"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0B1F5C]/30 hover:bg-slate-50 hover:text-[#0B1F5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:px-3.5 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Scale</span>
            <span className="hidden sm:inline">Grading Scale</span>
          </button>

          <button
            type="button"
            onClick={onOpenReset}
            aria-label="Reset all calculator data"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:px-3.5 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-red-500/40 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Reset All</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1F5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-amber-300"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
