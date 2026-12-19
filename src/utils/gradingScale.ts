import type {
  AcademicStanding,
  GradeBucket,
  GradeScaleEntry,
  LetterGrade,
} from '../types/gpa';

/**
 * Official Independent University, Bangladesh (IUB) Undergraduate Grading Scale.
 * Hard-coded strictly according to specification.
 */
export const IUB_GRADING_SCALE: readonly GradeScaleEntry[] = [
  { letter: 'A', minMarks: 90, maxMarks: 100, point: 4.0, bucket: 'A', label: 'Excellent' },
  { letter: 'A-', minMarks: 85, maxMarks: 89, point: 3.7, bucket: 'A', label: 'Excellent' },
  { letter: 'B+', minMarks: 80, maxMarks: 84, point: 3.3, bucket: 'B', label: 'Very Good' },
  { letter: 'B', minMarks: 75, maxMarks: 79, point: 3.0, bucket: 'B', label: 'Good' },
  { letter: 'B-', minMarks: 70, maxMarks: 74, point: 2.7, bucket: 'B', label: 'Good' },
  { letter: 'C+', minMarks: 65, maxMarks: 69, point: 2.3, bucket: 'C', label: 'Average' },
  { letter: 'C', minMarks: 60, maxMarks: 64, point: 2.0, bucket: 'C', label: 'Average' },
  { letter: 'C-', minMarks: 55, maxMarks: 59, point: 1.7, bucket: 'C', label: 'Below Average' },
  { letter: 'D+', minMarks: 50, maxMarks: 54, point: 1.3, bucket: 'D', label: 'Passing' },
  { letter: 'D', minMarks: 45, maxMarks: 49, point: 1.0, bucket: 'D', label: 'Passing' },
  { letter: 'F', minMarks: 0, maxMarks: 44, point: 0.0, bucket: 'F', label: 'Fail' },
] as const;

export const CREDIT_OPTIONS = [1, 2, 3, 4] as const;

export const GRADE_BUCKETS: readonly { bucket: GradeBucket; label: string }[] = [
  { bucket: 'A', label: 'A / A-' },
  { bucket: 'B', label: 'B+ / B / B-' },
  { bucket: 'C', label: 'C+ / C / C-' },
  { bucket: 'D', label: 'D+ / D' },
  { bucket: 'F', label: 'F' },
] as const;

const SCALE_BY_LETTER = new Map<LetterGrade, GradeScaleEntry>(
  IUB_GRADING_SCALE.map((entry) => [entry.letter, entry]),
);

/**
 * Look up a grading scale entry from a letter grade.
 */
export function getEntryByLetter(letter: LetterGrade): GradeScaleEntry {
  const entry = SCALE_BY_LETTER.get(letter);
  if (!entry) {
    return IUB_GRADING_SCALE[IUB_GRADING_SCALE.length - 1];
  }
  return entry;
}

/**
 * Convert numerical marks (0–100) into an official IUB grade entry.
 * Returns null if marks are outside [0, 100] or not a finite number.
 */
export function marksToGradeEntry(marks: number): GradeScaleEntry | null {
  if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
    return null;
  }

  for (const entry of IUB_GRADING_SCALE) {
    if (marks >= entry.minMarks) {
      return entry;
    }
  }
  return IUB_GRADING_SCALE[IUB_GRADING_SCALE.length - 1];
}

/**
 * Classify a GPA / CGPA value into a color-coded + text-labeled academic standing.
 * Thresholds match prompt specification: green >= 3.5, blue >= 3.0, yellow >= 2.0, red < 2.0.
 */
export function getAcademicStanding(gpa: number | null): AcademicStanding {
  if (gpa === null || !Number.isFinite(gpa)) {
    return {
      tier: 'none',
      label: 'No Grades Yet',
      description: 'Add a course grade or marks to calculate your GPA.',
    };
  }
  if (gpa >= 3.5) {
    return {
      tier: 'excellent',
      label: 'Excellent Standing',
      description: 'Strong academic performance (3.50 – 4.00).',
    };
  }
  if (gpa >= 3.0) {
    return {
      tier: 'good',
      label: 'Good Standing',
      description: 'Solid upward progress (3.00 – 3.49).',
    };
  }
  if (gpa >= 2.0) {
    return {
      tier: 'satisfactory',
      label: 'Satisfactory',
      description: 'Meeting graduation minimum (2.00 – 2.99).',
    };
  }
  return {
    tier: 'warning',
    label: 'Needs Improvement',
    description: 'Below minimum 2.00 CGPA threshold.',
  };
}
