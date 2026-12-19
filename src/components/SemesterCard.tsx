import { Plus, Trash2 } from 'lucide-react';
import type {
  CourseRow as CourseRowType,
  Semester,
  SemesterCalculation,
} from '../types/gpa';
import { getAcademicStanding } from '../utils/gradingScale';
import { CourseRow } from './CourseRow';

interface SemesterCardProps {
  semester: Semester;
  calculation: SemesterCalculation;
  canRemoveSemester: boolean;
  onRename: (name: string) => void;
  onRemoveSemester: () => void;
  onAddCourse: () => void;
  onUpdateCourse: (courseId: string, patch: Partial<CourseRowType>) => void;
  onRemoveCourse: (courseId: string) => void;
}

const GPA_TEXT_COLORS: Record<string, string> = {
  excellent: 'text-emerald-700 dark:text-emerald-400',
  good: 'text-blue-700 dark:text-blue-400',
  satisfactory: 'text-amber-700 dark:text-amber-400',
  warning: 'text-red-700 dark:text-red-400',
  none: 'text-slate-400 dark:text-slate-500',
};

export function SemesterCard({
  semester,
  calculation,
  canRemoveSemester,
  onRename,
  onRemoveSemester,
  onAddCourse,
  onUpdateCourse,
  onRemoveCourse,
}: SemesterCardProps) {
  const standing = getAcademicStanding(calculation.gpa);
  const creditsDisplay = Number.isInteger(calculation.credits)
    ? String(calculation.credits)
    : calculation.credits.toFixed(2);

  return (
    <section
      aria-label={semester.name || 'Semester'}
      className="animate-panel-in rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0F172A]"
    >
      {/* Semester header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <label htmlFor={`sem-name-${semester.id}`} className="sr-only">
            Semester Name
          </label>
          <input
            id={`sem-name-${semester.id}`}
            type="text"
            value={semester.name}
            onChange={(e) => onRename(e.target.value)}
            placeholder="Semester Name"
            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-1.5 py-1 font-display text-lg font-bold text-slate-900 transition-colors hover:border-slate-200 hover:bg-slate-50 focus:border-[#0B1F5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F5C]/15 dark:text-white dark:hover:border-slate-700 dark:hover:bg-slate-800/60 dark:focus:border-blue-500 dark:focus:bg-slate-900"
          />
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <div className="flex items-baseline gap-2 text-sm">
            <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
              {creditsDisplay} cr ·
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              GPA
            </span>
            <span
              className={`font-mono text-xl font-bold tabular-nums ${
                GPA_TEXT_COLORS[standing.tier]
              }`}
            >
              {calculation.gpa !== null ? calculation.gpa.toFixed(2) : '—'}
            </span>
          </div>

          {canRemoveSemester && (
            <button
              type="button"
              onClick={onRemoveSemester}
              aria-label={`Remove ${semester.name}`}
              title={`Remove ${semester.name}`}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop column headers */}
      <div className="hidden items-center gap-2.5 pb-2 text-xs font-medium text-slate-500 md:flex dark:text-slate-400">
        <div className="min-w-0 flex-1">Course (optional)</div>
        <div className="w-[78px] shrink-0">Credits</div>
        <div className="w-[122px] shrink-0">Mode</div>
        <div className="w-[116px] shrink-0">Grade / Marks</div>
        <div className="w-[76px] shrink-0 text-right">Point</div>
        <div className="w-[40px] shrink-0" aria-hidden="true" />
      </div>

      {/* Courses list */}
      <div>
        {semester.courses.map((course, idx) => (
          <CourseRow
            key={course.id}
            course={course}
            index={idx}
            error={calculation.errors[course.id]}
            canRemove={semester.courses.length > 1}
            onUpdate={(patch) => onUpdateCourse(course.id, patch)}
            onRemove={() => onRemoveCourse(course.id)}
          />
        ))}
      </div>

      {/* Semester Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onAddCourse}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-[#0B1F5C] transition-colors hover:border-[#0B1F5C]/40 hover:bg-[#EBF0FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:border-slate-700 dark:bg-slate-800/80 dark:text-blue-300 dark:hover:border-blue-500/50 dark:hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Course</span>
        </button>

        <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {calculation.validCourseCount}{' '}
          {calculation.validCourseCount === 1 ? 'course' : 'courses'} ·{' '}
          {creditsDisplay} cr · {calculation.qualityPoints.toFixed(2)} pts
        </div>
      </div>
    </section>
  );
}
