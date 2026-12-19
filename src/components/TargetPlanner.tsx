import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  CheckCircle2,
  Target,
} from 'lucide-react';
import { useMemo } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import type { CumulativeCalculation, TargetPlannerInputs } from '../types/gpa';
import { calculateTargetGpa } from '../utils/gpaCalculator';

interface TargetPlannerProps {
  inputs: TargetPlannerInputs;
  calculatedSummary: CumulativeCalculation;
  onChange: (next: TargetPlannerInputs) => void;
}

const PRESET_CREDITS = [9, 12, 15, 18] as const;

export function TargetPlanner({
  inputs,
  calculatedSummary,
  onChange,
}: TargetPlannerProps) {
  const result = useMemo(() => calculateTargetGpa(inputs), [inputs]);
  const animatedRequired = useCountUp(
    result.requiredGpa !== null ? result.requiredGpa : null,
    300,
  );

  const canImportCurrent =
    calculatedSummary.cgpa !== null && calculatedSummary.totalCredits > 0;

  const handleUseCalculated = () => {
    if (!canImportCurrent || calculatedSummary.cgpa === null) return;
    onChange({
      ...inputs,
      currentCgpa: calculatedSummary.cgpa.toFixed(2),
      completedCredits: Number.isInteger(calculatedSummary.totalCredits)
        ? String(calculatedSummary.totalCredits)
        : calculatedSummary.totalCredits.toFixed(2),
    });
  };

  const scaleRatio =
    result.requiredGpa !== null
      ? Math.min(1, Math.max(0, result.requiredGpa / 4.0))
      : 0;

  return (
    <div className="animate-panel-in grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: Inputs */}
      <section
        aria-labelledby="target-planner-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0F172A]"
      >
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <h2
              id="target-planner-heading"
              className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white"
            >
              Target CGPA Planner
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Find out the exact GPA you need next semester to reach your goal.
            </p>
          </div>

          {canImportCurrent && (
            <button
              type="button"
              onClick={handleUseCalculated}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0B1F5C]/20 bg-[#EBF0FA] px-3.5 text-xs font-semibold text-[#0B1F5C] transition-colors hover:bg-[#dce5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:justify-start dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/50"
            >
              <ArrowDownLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Use calculated CGPA</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Current CGPA */}
          <div>
            <label
              htmlFor="planner-current-cgpa"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Current CGPA
            </label>
            <input
              id="planner-current-cgpa"
              type="number"
              inputMode="decimal"
              min="0"
              max="4"
              step="0.01"
              placeholder="e.g., 3.20"
              value={inputs.currentCgpa}
              onChange={(e) => onChange({ ...inputs, currentCgpa: e.target.value })}
              aria-invalid={Boolean(result.errors.currentCgpa)}
              className={`h-12 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-base tabular-nums text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
                result.errors.currentCgpa
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
              }`}
            />
            {result.errors.currentCgpa && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {result.errors.currentCgpa}
              </p>
            )}
          </div>

          {/* Completed Credits */}
          <div>
            <label
              htmlFor="planner-completed-credits"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Completed Credits
            </label>
            <input
              id="planner-completed-credits"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              placeholder="e.g., 60"
              value={inputs.completedCredits}
              onChange={(e) =>
                onChange({ ...inputs, completedCredits: e.target.value })
              }
              aria-invalid={Boolean(result.errors.completedCredits)}
              className={`h-12 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-base tabular-nums text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
                result.errors.completedCredits
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
              }`}
            />
            {result.errors.completedCredits && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {result.errors.completedCredits}
              </p>
            )}
          </div>

          {/* Target CGPA */}
          <div>
            <label
              htmlFor="planner-target-cgpa"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Target CGPA
            </label>
            <input
              id="planner-target-cgpa"
              type="number"
              inputMode="decimal"
              min="0"
              max="4"
              step="0.01"
              placeholder="e.g., 3.50"
              value={inputs.targetCgpa}
              onChange={(e) => onChange({ ...inputs, targetCgpa: e.target.value })}
              aria-invalid={Boolean(result.errors.targetCgpa)}
              className={`h-12 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-base tabular-nums text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
                result.errors.targetCgpa
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
              }`}
            />
            {result.errors.targetCgpa && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {result.errors.targetCgpa}
              </p>
            )}
          </div>

          {/* Upcoming Credits */}
          <div>
            <label
              htmlFor="planner-upcoming-credits"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Upcoming Semester Credits
            </label>
            <input
              id="planner-upcoming-credits"
              type="number"
              inputMode="decimal"
              min="1"
              step="1"
              placeholder="e.g., 12"
              value={inputs.upcomingCredits}
              onChange={(e) =>
                onChange({ ...inputs, upcomingCredits: e.target.value })
              }
              aria-invalid={Boolean(result.errors.upcomingCredits)}
              className={`h-12 w-full rounded-xl border bg-slate-50/70 px-3.5 font-mono text-base tabular-nums text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
                result.errors.upcomingCredits
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
              }`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESET_CREDITS.map((cr) => (
                <button
                  key={cr}
                  type="button"
                  onClick={() => onChange({ ...inputs, upcomingCredits: String(cr) })}
                  className={`min-h-[32px] rounded-lg px-2.5 font-mono text-xs font-medium transition-colors ${
                    inputs.upcomingCredits === String(cr)
                      ? 'bg-[#0B1F5C] text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {cr} cr
                </button>
              ))}
            </div>
            {result.errors.upcomingCredits && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {result.errors.upcomingCredits}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Right: Required GPA Result Card */}
      <aside
        aria-live="polite"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-[#0F172A]"
      >
        <div
          className={`p-6 text-white transition-colors duration-300 ${
            result.status === 'impossible'
              ? 'bg-red-700 dark:bg-red-900'
              : result.status === 'already_reached'
                ? 'bg-emerald-700 dark:bg-emerald-800'
                : result.status === 'achievable'
                  ? 'bg-[#0B1F5C] dark:bg-blue-900'
                  : 'bg-[#0B1F5C] dark:bg-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-white/80">
              Required Semester GPA
            </span>
            {result.status === 'impossible' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-100">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Above 4.00 Limit
              </span>
            ) : result.status === 'already_reached' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Target Secured
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                Goal Forecast
              </span>
            )}
          </div>

          <div className="mt-3 flex items-baseline gap-2.5">
            <span
              data-testid="required-gpa-value"
              className={`font-mono text-5xl font-bold leading-none tabular-nums sm:text-6xl ${
                animatedRequired === null ? 'text-white/55 tracking-wider' : ''
              }`}
            >
              {animatedRequired !== null ? animatedRequired.toFixed(2) : '--'}
            </span>
            <span className="font-mono text-sm font-medium text-white/75">/ 4.00</span>
          </div>

          {/* Scale bar */}
          <div className="mt-5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className={`h-full origin-left rounded-full transition-transform duration-300 ease-out ${
                  result.status === 'impossible'
                    ? 'bg-red-200'
                    : result.status === 'already_reached'
                      ? 'bg-emerald-200'
                      : 'bg-blue-200'
                }`}
                style={{ transform: `scaleX(${scaleRatio})` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-white/70">
              <span>0.00</span>
              <span>2.00</span>
              <span>3.00</span>
              <span>4.00</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <p
            data-testid="planner-message"
            className={`text-sm leading-relaxed ${
              result.status === 'impossible'
                ? 'font-medium text-red-700 dark:text-red-300'
                : result.status === 'already_reached'
                  ? 'font-medium text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {result.message}
          </p>

          {result.maxPossibleCgpa !== null && result.minPossibleCgpa !== null && (
            <dl className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Best Case (4.00 GPA)
                </dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {result.maxPossibleCgpa.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Floor (0.00 GPA)
                </dt>
                <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {result.minPossibleCgpa.toFixed(2)}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </aside>
    </div>
  );
}
