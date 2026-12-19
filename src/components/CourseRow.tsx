import { AlertCircle, ArrowRight, RotateCcw, Trash2 } from 'lucide-react';
import type {
  CourseRow as CourseRowType,
  CourseValidationError,
  LetterGrade,
} from '../types/gpa';
import {
  CREDIT_OPTIONS,
  IUB_GRADING_SCALE,
  getEntryByLetter,
  marksToGradeEntry,
} from '../utils/gradingScale';

interface CourseRowProps {
  course: CourseRowType;
  index: number;
  error?: CourseValidationError;
  canRemove: boolean;
  onUpdate: (patch: Partial<CourseRowType>) => void;
  onRemove: () => void;
}

/**
 * Single responsive course row supporting:
 * - Optional course name
 * - Credit selector (1, 2, 3, 4)
 * - Letter / Numerical Marks toggle with live auto-conversion
 * - Retake checkbox revealing old grade replacement controls
 */
export function CourseRow({
  course,
  index,
  error,
  canRemove,
  onUpdate,
  onRemove,
}: CourseRowProps) {
  const numericMarks = course.marks.trim() === '' ? null : Number(course.marks);
  const convertedFromMarks =
    course.mode === 'marks' && numericMarks !== null && Number.isFinite(numericMarks)
      ? marksToGradeEntry(numericMarks)
      : null;

  const activeEntry =
    course.mode === 'letter'
      ? course.letterGrade !== ''
        ? getEntryByLetter(course.letterGrade)
        : null
      : convertedFromMarks;

  const oldEntry =
    course.isRetake && course.oldLetterGrade !== ''
      ? getEntryByLetter(course.oldLetterGrade)
      : null;

  const pointDelta =
    activeEntry && oldEntry ? activeEntry.point - oldEntry.point : null;

  const courseLabel = course.name.trim() || `Course ${index + 1}`;

  return (
    <div className="animate-panel-in border-b border-slate-100 py-4 last:border-b-0 dark:border-slate-800/80">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2.5">
        {/* Course Name */}
        <div className="min-w-0 md:flex-1">
          <label
            htmlFor={`name-${course.id}`}
            className="mb-1 block text-xs font-medium text-slate-500 md:sr-only dark:text-slate-400"
          >
            Course Name (optional)
          </label>
          <input
            id={`name-${course.id}`}
            type="text"
            placeholder={`Course ${index + 1} (e.g., CSC 101)`}
            value={course.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0B1F5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-900 dark:focus:ring-blue-500/20"
          />
        </div>

        {/* Credits + Mode toggle */}
        <div className="flex items-end gap-2 md:shrink-0 md:items-center md:gap-2.5">
          {/* Credits Dropdown */}
          <div className="w-[92px] shrink-0 md:w-[78px]">
            <label
              htmlFor={`credits-${course.id}`}
              className="mb-1 block text-xs font-medium text-slate-500 md:sr-only dark:text-slate-400"
            >
              Credits
            </label>
            <select
              id={`credits-${course.id}`}
              value={course.credits}
              onChange={(e) => onUpdate({ credits: e.target.value })}
              aria-label={`Credits for ${courseLabel}`}
              aria-invalid={Boolean(error?.credits)}
              className={`h-11 w-full rounded-xl border bg-slate-50/70 px-2.5 font-mono text-sm tabular-nums text-slate-900 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900 ${
                error?.credits
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
              }`}
            >
              {CREDIT_OPTIONS.map((cr) => (
                <option key={cr} value={String(cr)}>
                  {cr} cr
                </option>
              ))}
            </select>
          </div>

          {/* Mode toggle: Letter | Marks */}
          <div className="flex-1 md:flex-none">
            <span className="mb-1 block text-xs font-medium text-slate-500 md:sr-only dark:text-slate-400">
              {course.isRetake ? 'New Grade Mode' : 'Grade Mode'}
            </span>
            <div
              role="group"
              aria-label={`Grade input mode for ${courseLabel}`}
              className="grid h-11 w-full grid-cols-2 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 md:inline-flex md:w-auto dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onUpdate({ mode: 'letter' })}
                aria-pressed={course.mode === 'letter'}
                className={`h-full rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B1F5C] ${
                  course.mode === 'letter'
                    ? 'bg-white text-[#0B1F5C] shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Letter
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ mode: 'marks' })}
                aria-pressed={course.mode === 'marks'}
                className={`h-full rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B1F5C] ${
                  course.mode === 'marks'
                    ? 'bg-white text-[#0B1F5C] shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Marks
              </button>
            </div>
          </div>
        </div>

        {/* Grade Input + Live Conversion + Delete */}
        <div className="flex items-end gap-2 md:shrink-0 md:items-center md:gap-2.5">
          <div className="min-w-0 flex-1 md:w-[116px] md:flex-none">
            <label
              htmlFor={course.mode === 'letter' ? `grade-${course.id}` : `marks-${course.id}`}
              className="mb-1 block text-xs font-medium text-slate-500 md:sr-only dark:text-slate-400"
            >
              {course.mode === 'letter'
                ? course.isRetake ? 'New Letter Grade' : 'Letter Grade'
                : course.isRetake ? 'New Marks (0–100)' : 'Marks (0–100)'}
            </label>
            {course.mode === 'letter' ? (
              <select
                id={`grade-${course.id}`}
                value={course.letterGrade}
                onChange={(e) =>
                  onUpdate({ letterGrade: e.target.value as LetterGrade | '' })
                }
                aria-label={`${course.isRetake ? 'New letter grade' : 'Letter grade'} for ${courseLabel}`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-[#0B1F5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-900 dark:focus:ring-blue-500/20"
              >
                <option value="">Grade</option>
                {IUB_GRADING_SCALE.map((entry) => (
                  <option key={entry.letter} value={entry.letter}>
                    {entry.letter} ({entry.point.toFixed(1)})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`marks-${course.id}`}
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="1"
                placeholder="0–100"
                value={course.marks}
                onChange={(e) => onUpdate({ marks: e.target.value })}
                aria-label={`${course.isRetake ? 'New numerical marks' : 'Numerical marks'} for ${courseLabel}`}
                aria-invalid={Boolean(error?.marks)}
                className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900 ${
                  error?.marks
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/70'
                    : 'border-slate-200 focus:border-[#0B1F5C] focus:ring-[#0B1F5C]/15 dark:border-slate-700 dark:focus:border-blue-500 dark:focus:ring-blue-500/20'
                }`}
              />
            )}
          </div>

          <div className="flex h-11 w-[74px] shrink-0 items-center justify-end whitespace-nowrap md:w-[76px]">
            {activeEntry ? (
              <div className="font-mono text-sm font-semibold tabular-nums text-[#0B1F5C] dark:text-blue-400">
                {activeEntry.letter}
                <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                <span>{activeEntry.point.toFixed(1)}</span>
              </div>
            ) : (
              <span className="font-mono text-sm text-slate-400 dark:text-slate-500">
                --
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Remove ${courseLabel}`}
            title={canRemove ? `Remove ${courseLabel}` : 'At least one course row is required'}
            className="inline-flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-400 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Inline validation errors */}
      {(error?.marks || error?.credits) && (
        <div
          role="alert"
          className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {error.marks && (
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {error.marks}
            </span>
          )}
          {error.credits && (
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {error.credits}
            </span>
          )}
        </div>
      )}

      {/* Retake / Grade Improvement Toggle Row */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <label
          htmlFor={`retake-${course.id}`}
          className="inline-flex min-h-[36px] cursor-pointer select-none items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0B1F5C] dark:text-slate-400 dark:hover:text-blue-300"
        >
          <input
            id={`retake-${course.id}`}
            type="checkbox"
            checked={course.isRetake}
            onChange={(e) =>
              onUpdate({
                isRetake: e.target.checked,
                oldLetterGrade: e.target.checked ? course.oldLetterGrade || 'D' : '',
              })
            }
            className="h-4 w-4 rounded border-slate-300 text-[#0B1F5C] accent-[#0B1F5C] focus:ring-2 focus:ring-[#0B1F5C]/25 dark:border-slate-600 dark:accent-blue-500"
          />
          <RotateCcw className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span>Retake / Grade Improvement</span>
        </label>

        {course.isRetake && (
          <div className="animate-panel-in flex flex-wrap items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-1.5 dark:bg-slate-800/70">
            <label
              htmlFor={`old-grade-${course.id}`}
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Previous grade:
            </label>
            <select
              id={`old-grade-${course.id}`}
              value={course.oldLetterGrade}
              onChange={(e) =>
                onUpdate({ oldLetterGrade: e.target.value as LetterGrade | '' })
              }
              aria-label={`Previous letter grade for retaken ${courseLabel}`}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-900 focus:border-[#0B1F5C] focus:outline-none focus:ring-2 focus:ring-[#0B1F5C]/15 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              <option value="">Select</option>
              {IUB_GRADING_SCALE.map((entry) => (
                <option key={entry.letter} value={entry.letter}>
                  {entry.letter} ({entry.point.toFixed(1)})
                </option>
              ))}
            </select>

            {oldEntry && activeEntry && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                <span>{oldEntry.letter}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span className="font-semibold text-slate-900 dark:text-white">
                  {activeEntry.letter}
                </span>
                {pointDelta !== null && (
                  <span
                    className={`font-semibold ${
                      pointDelta > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : pointDelta < 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    ({pointDelta > 0 ? `+${pointDelta.toFixed(1)}` : pointDelta.toFixed(1)} pt)
                  </span>
                )}
              </span>
            )}

            {error?.oldGrade && (
              <span role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {error.oldGrade}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
