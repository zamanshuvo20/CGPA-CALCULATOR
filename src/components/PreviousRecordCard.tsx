import { AlertCircle } from 'lucide-react';
import type { PreviousRecord } from '../types/gpa';

interface PreviousRecordCardProps {
  previous: PreviousRecord;
  errors: {
    credits?: string;
    cgpa?: string;
  };
  onChange: (next: PreviousRecord) => void;
}

/**
 * Optional previous academic record block allowing students to combine
 * their completed credits and existing CGPA with current semester(s).
 */
export function PreviousRecordCard({
  previous,
  errors,
  onChange,
}: PreviousRecordCardProps) {
  const hasValues = previous.credits.trim() !== '' || previous.cgpa.trim() !== '';

  return (
    <section
      aria-labelledby="previous-record-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0F172A]"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="previous-record-heading"
            className="text-base font-bold text-slate-900 sm:text-lg dark:text-white"
          >
            Previous Academic Record
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Optional — add your completed credits and current CGPA to calculate your new CGPA.
          </p>
        </div>
        {hasValues && (
          <button
            type="button"
            onClick={() => onChange({ credits: '', cgpa: '' })}
            className="min-h-[36px] shrink-0 whitespace-nowrap text-xs font-medium text-slate-500 underline-offset-4 hover:text-[#0B1F5C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:text-slate-400 dark:hover:text-blue-400"
          >
            Clear record
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prev-credits"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Previous Completed Credits
          </label>
          <input
            id="prev-credits"
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            placeholder="e.g., 60"
            value={previous.credits}
            onChange={(e) => onChange({ ...previous, credits: e.target.value })}
            aria-invalid={Boolean(errors.credits)}
            aria-describedby={errors.credits ? 'prev-credits-error' : undefined}
            className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
              errors.credits
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70'
                : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
            }`}
          />
          {errors.credits && (
            <p
              id="prev-credits-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.credits}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prev-cgpa"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Previous CGPA (0.00 – 4.00)
          </label>
          <input
            id="prev-cgpa"
            type="number"
            inputMode="decimal"
            min="0"
            max="4"
            step="0.01"
            placeholder="e.g., 3.25"
            value={previous.cgpa}
            onChange={(e) => onChange({ ...previous, cgpa: e.target.value })}
            aria-invalid={Boolean(errors.cgpa)}
            aria-describedby={errors.cgpa ? 'prev-cgpa-error' : undefined}
            className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
              errors.cgpa
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70'
                : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
            }`}
          />
          {errors.cgpa && (
            <p
              id="prev-cgpa-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.cgpa}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
