import type { CumulativeCalculation } from '../types/gpa';
import { getAcademicStanding } from '../utils/gradingScale';

interface PrintSummaryProps {
  summary: CumulativeCalculation;
}

/**
 * Clean print-only report rendered strictly when the user clicks "Save PDF".
 */
export function PrintSummary({ summary }: PrintSummaryProps) {
  const standing = getAcademicStanding(summary.cgpa);
  const creditsFormatted = Number.isInteger(summary.totalCredits)
    ? String(summary.totalCredits)
    : summary.totalCredits.toFixed(2);

  return (
    <div className="print-only hidden bg-white p-8 text-slate-900">
      <div className="flex items-end justify-between border-b-2 border-[#0B1F5C] pb-5">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#0B1F5C]">
            INDEPENDENT UNIVERSITY, BANGLADESH
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            IUB CGPA Report
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Based on the official IUB grading system
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-slate-500">Final CGPA</p>
          <p className="font-mono text-5xl font-bold tabular-nums text-[#0B1F5C]">
            {summary.cgpa !== null ? summary.cgpa.toFixed(2) : '—'}
          </p>
          <p className="text-xs font-semibold text-slate-700">{standing.label}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="text-xs text-slate-500">Total Credits</p>
          <p className="font-mono text-xl font-bold tabular-nums">{creditsFormatted}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Grade Points</p>
          <p className="font-mono text-xl font-bold tabular-nums">
            {summary.totalQualityPoints.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Courses</p>
          <p className="font-mono text-xl font-bold tabular-nums">
            {summary.validCourseCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Retakes Replaced</p>
          <p className="font-mono text-xl font-bold tabular-nums">
            {summary.retakesReplacedCount}
          </p>
        </div>
      </div>

      {summary.previousCredits > 0 && (
        <div className="mt-5 text-sm text-slate-700">
          <strong>Previous Record:</strong> {summary.previousCredits} credits at{' '}
          <span className="font-mono font-semibold">
            {summary.previousCgpa?.toFixed(2)}
          </span>{' '}
          CGPA
        </div>
      )}

      <div className="mt-6 space-y-6">
        {summary.semesters.map((sem) => {
          if (sem.evaluatedCourses.length === 0) return null;
          return (
            <div key={sem.semesterId}>
              <div className="mb-2 flex items-baseline justify-between border-b border-slate-200 pb-1.5">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {sem.semesterName}
                </h2>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0B1F5C]">
                  {sem.credits} cr · GPA {sem.gpa !== null ? sem.gpa.toFixed(2) : '—'}
                </span>
              </div>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500">
                    <th className="py-1.5">Course</th>
                    <th className="py-1.5">Credits</th>
                    <th className="py-1.5">Grade</th>
                    <th className="py-1.5 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sem.evaluatedCourses.map((course) => (
                    <tr key={course.courseId}>
                      <td className="py-1.5">
                        {course.name}
                        {course.isRetake && course.oldLetter
                          ? ` (Retake: ${course.oldLetter} → ${course.letter})`
                          : ''}
                      </td>
                      <td className="py-1.5 font-mono tabular-nums">{course.credits}</td>
                      <td className="py-1.5 font-mono font-semibold">
                        {course.letter} ({course.point.toFixed(1)})
                      </td>
                      <td className="py-1.5 text-right font-mono tabular-nums">
                        {course.qualityPoints.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      <p className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-500">
        Unofficial tool — verify with the university registrar.
      </p>
    </div>
  );
}
