import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { IUB_GRADING_SCALE } from '../utils/gradingScale';

interface GradingScaleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GradingScaleModal({ isOpen, onClose }: GradingScaleModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grading-scale-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog panel */}
      <div className="animate-modal-in relative z-10 flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#0F172A]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="grading-scale-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Official IUB Grading Scale
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Independent University, Bangladesh grading table
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close grading scale modal"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th scope="col" className="pb-2.5 pr-4">Marks</th>
                <th scope="col" className="pb-2.5 px-4">Letter Grade</th>
                <th scope="col" className="pb-2.5 pl-4 text-right">Grade Point</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {IUB_GRADING_SCALE.map((entry) => (
                <tr
                  key={entry.letter}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {entry.minMarks}–{entry.maxMarks}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0B1F5C] dark:text-blue-400">
                    {entry.letter}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {entry.point.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-[#0B1F5C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#081746] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
