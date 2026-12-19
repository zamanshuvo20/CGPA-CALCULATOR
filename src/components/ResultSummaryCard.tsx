import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  Info,
  Printer,
  TrendingUp,
} from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';
import type { CumulativeCalculation, StandingTier } from '../types/gpa';
import { downloadSummaryImage } from '../utils/exportSummary';
import { getAcademicStanding } from '../utils/gradingScale';
import { GradeDistributionChart } from './GradeDistributionChart';

interface ResultSummaryCardProps {
  summary: CumulativeCalculation;
}

const STANDING_HERO_STYLES: Record<
  StandingTier,
  {
    bg: string;
    bar: string;
    label: string;
    Icon: typeof Award;
  }
> = {
  excellent: {
    bg: 'bg-emerald-700 dark:bg-emerald-800',
    bar: 'bg-emerald-300',
    label: 'text-emerald-100',
    Icon: Award,
  },
  good: {
    bg: 'bg-[#0B1F5C] dark:bg-blue-900',
    bar: 'bg-blue-300',
    label: 'text-blue-100',
    Icon: CheckCircle2,
  },
  satisfactory: {
    bg: 'bg-amber-600 dark:bg-amber-800',
    bar: 'bg-amber-200',
    label: 'text-amber-50',
    Icon: TrendingUp,
  },
  warning: {
    bg: 'bg-red-700 dark:bg-red-900',
    bar: 'bg-red-300',
    label: 'text-red-100',
    Icon: AlertTriangle,
  },
  none: {
    bg: 'bg-[#0B1F5C] dark:bg-slate-800',
    bar: 'bg-white/40',
    label: 'text-blue-100/90',
    Icon: Info,
  },
};

export function ResultSummaryCard({ summary }: ResultSummaryCardProps) {
  const standing = getAcademicStanding(summary.cgpa);
  const heroStyle = STANDING_HERO_STYLES[standing.tier];
  const StandingIcon = heroStyle.Icon;

  const animatedCgpa = useCountUp(summary.cgpa, 320);
  const displayCgpa = animatedCgpa !== null ? animatedCgpa.toFixed(2) : '—';
  const scaleRatio =
    summary.cgpa !== null ? Math.min(1, Math.max(0, summary.cgpa / 4.0)) : 0;

  const creditsFormatted = Number.isInteger(summary.totalCredits)
    ? String(summary.totalCredits)
    : summary.totalCredits.toFixed(2);

  const hasMultipleSemesters = summary.semesters.length > 1;
  const headingLabel =
    summary.previousCredits > 0 || hasMultipleSemesters
      ? 'Cumulative CGPA'
      : 'Semester GPA';

  return (
    <aside
      aria-label="Calculation results summary"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0F172A]"
    >
      {/* Color-coded hero GPA/CGPA display */}
      <div
        className={`${heroStyle.bg} p-6 text-white transition-colors duration-300`}
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-white/80">
            {headingLabel}
          </span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${heroStyle.label}`}>
            <StandingIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{standing.label}</span>
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2.5">
          <span
            data-testid="main-cgpa-value"
            className="font-mono text-5xl font-bold leading-none tracking-tight tabular-nums sm:text-6xl"
          >
            {displayCgpa}
          </span>
          <span className="font-mono text-sm font-medium text-white/75">/ 4.00</span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-white/85">
          {standing.description}
        </p>

        {/* Scale progress bar */}
        <div className="mt-5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className={`h-full origin-left rounded-full transition-transform duration-300 ease-out ${heroStyle.bar}`}
              style={{ transform: `scaleX(${scaleRatio})` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums text-white/70">
            <span>0.00</span>
            <span>2.00</span>
            <span>3.00</span>
            <span>3.50</span>
            <span>4.00</span>
          </div>
        </div>
      </div>

      {/* Body metrics & chart */}
      <div className="space-y-6 p-5 sm:p-6">
        {/* Retake notices when applicable */}
        {summary.retakeUnappliedWarning && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>
              Add your previous completed credits and CGPA (or the original semester) so retaken credits replace the old attempt instead of adding to a blank history.
            </span>
          </div>
        )}

        {summary.retakePointsWarning && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-900 dark:border-red-800/70 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span>
              The previous grade points to replace exceed your entered prior grade points. Double-check your previous CGPA or retake grade.
            </span>
          </div>
        )}

        {/* Key numeric metrics grid */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-b border-slate-100 pb-5 dark:border-slate-800">
          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Credits
            </dt>
            <dd
              data-testid="total-credits-value"
              className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white"
            >
              {creditsFormatted}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Grade Points
            </dt>
            <dd
              data-testid="total-points-value"
              className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white"
            >
              {summary.totalQualityPoints.toFixed(2)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Courses Counted
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-800 dark:text-slate-200">
              {summary.validCourseCount}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Retakes Replaced
            </dt>
            <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-800 dark:text-slate-200">
              {summary.retakesReplacedCount}
            </dd>
          </div>
        </dl>

        {/* Grade Distribution Chart */}
        <GradeDistributionChart
          distribution={summary.distribution}
          totalCourses={summary.validCourseCount}
        />

        {/* Export actions */}
        <div className="no-print grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => downloadSummaryImage(summary)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B1F5C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#081746] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:text-sm dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Screenshot</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0B1F5C]/30 hover:bg-slate-50 hover:text-[#0B1F5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Save PDF</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
