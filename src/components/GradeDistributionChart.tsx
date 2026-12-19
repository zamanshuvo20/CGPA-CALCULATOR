import type { GradeDistributionItem } from '../types/gpa';

interface GradeDistributionChartProps {
  distribution: GradeDistributionItem[];
  totalCourses: number;
}

const BAR_COLORS: Record<string, string> = {
  A: 'bg-emerald-500 dark:bg-emerald-400',
  B: 'bg-blue-600 dark:bg-blue-400',
  C: 'bg-[#0B1F5C] dark:bg-indigo-400',
  D: 'bg-amber-500 dark:bg-amber-400',
  F: 'bg-red-500 dark:bg-red-400',
};

/**
 * Clean accessible horizontal bar chart displaying A, B, C, D, F counts.
 * Uses CSS transform scaleX for smooth GPU-composited bar animations.
 */
export function GradeDistributionChart({
  distribution,
  totalCourses,
}: GradeDistributionChartProps) {
  const maxCount = Math.max(1, ...distribution.map((item) => item.count));

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Grade Distribution
        </h3>
        <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {totalCourses} {totalCourses === 1 ? 'course' : 'courses'}
        </span>
      </div>

      <div className="space-y-2.5" role="list" aria-label="Grade distribution chart">
        {distribution.map((item) => {
          const ratio = totalCourses > 0 ? item.count / maxCount : 0;
          return (
            <div
              key={item.bucket}
              role="listitem"
              aria-label={`Grade ${item.bucket}: ${item.count} courses (${item.percentage}%)`}
              className="grid grid-cols-[1.5rem_1fr_3.75rem] items-center gap-3"
            >
              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                {item.bucket}
              </span>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full origin-left rounded-full transition-transform duration-300 ease-out ${
                    BAR_COLORS[item.bucket] ?? 'bg-[#0B1F5C]'
                  }`}
                  style={{
                    transform: `scaleX(${item.count > 0 ? Math.max(0.06, ratio) : 0})`,
                  }}
                />
              </div>

              <span className="text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                {item.count} <span className="text-slate-400 dark:text-slate-500">({item.percentage}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
