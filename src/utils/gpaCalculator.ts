import type {
  CourseRow,
  CourseValidationError,
  CumulativeCalculation,
  EvaluatedCourse,
  GradeBucket,
  GradeDistributionItem,
  PreviousRecord,
  Semester,
  SemesterCalculation,
  TargetPlannerInputs,
  TargetPlannerResult,
} from '../types/gpa';
import {
  GRADE_BUCKETS,
  getEntryByLetter,
  marksToGradeEntry,
} from './gradingScale';

const EPSILON = 1e-9;

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

/**
 * Evaluate a single course row, ignoring empty rows and returning clear errors.
 */
function evaluateCourseRow(
  course: CourseRow,
): { evaluated: EvaluatedCourse | null; error: CourseValidationError } {
  const error: CourseValidationError = {};
  const hasGradeInput =
    course.mode === 'letter'
      ? course.letterGrade !== ''
      : course.marks.trim() !== '';
  const hasAnyContent =
    course.name.trim() !== '' || hasGradeInput || course.isRetake;

  // Completely blank row: ignore in calculations and don't show noisy errors.
  if (!hasAnyContent) {
    return { evaluated: null, error };
  }

  // Validate credits (must be positive number when row has grade input)
  const parsedCredits = parseFiniteNumber(course.credits);
  if (hasGradeInput && (parsedCredits === null || parsedCredits <= 0)) {
    error.credits = 'Credits must be a positive number.';
  } else if (!hasGradeInput && course.credits.trim() !== '' && (parsedCredits === null || parsedCredits <= 0)) {
    error.credits = 'Credits must be a positive number.';
  }

  // No grade entered yet -> ignore row from math (incomplete row)
  if (!hasGradeInput) {
    return { evaluated: null, error };
  }

  // Resolve grade entry from Letter dropdown or Numerical Marks (0–100)
  let gradeEntry = null;
  if (course.mode === 'letter') {
    if (course.letterGrade !== '') {
      gradeEntry = getEntryByLetter(course.letterGrade);
    }
  } else {
    const parsedMarks = parseFiniteNumber(course.marks);
    if (parsedMarks === null || parsedMarks < 0 || parsedMarks > 100) {
      error.marks = 'Marks must be between 0 and 100.';
    } else {
      gradeEntry = marksToGradeEntry(parsedMarks);
    }
  }

  if (error.marks || error.credits || !gradeEntry || parsedCredits === null || parsedCredits <= 0) {
    return { evaluated: null, error };
  }

  // Validate retake old grade if checked
  let oldLetter = null;
  let oldPoint: number | null = null;
  let oldQualityPoints: number | null = null;
  let netPointDelta: number | null = null;

  if (course.isRetake) {
    if (course.oldLetterGrade === '') {
      error.oldGrade = 'Select the previous grade to replace it.';
    } else {
      const oldEntry = getEntryByLetter(course.oldLetterGrade);
      oldLetter = oldEntry.letter;
      oldPoint = oldEntry.point;
      oldQualityPoints = round4(oldEntry.point * parsedCredits);
      netPointDelta = round4(gradeEntry.point - oldEntry.point);
    }
  }

  const qualityPoints = round4(gradeEntry.point * parsedCredits);

  return {
    evaluated: {
      courseId: course.id,
      name: course.name.trim() || 'Untitled Course',
      credits: parsedCredits,
      letter: gradeEntry.letter,
      point: gradeEntry.point,
      qualityPoints,
      isRetake: course.isRetake && oldLetter !== null,
      oldLetter,
      oldPoint,
      oldQualityPoints,
      netPointDelta,
    },
    error,
  };
}

function round4(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

/**
 * Calculate GPA and validation state for a single semester.
 */
export function calculateSemester(semester: Semester): SemesterCalculation {
  const evaluatedCourses: EvaluatedCourse[] = [];
  const errors: Record<string, CourseValidationError> = {};

  let credits = 0;
  let qualityPoints = 0;
  let retakeCount = 0;
  let retakeCredits = 0;
  let retakeOldQualityPoints = 0;

  for (const course of semester.courses) {
    const { evaluated, error } = evaluateCourseRow(course);
    if (error.credits || error.marks || error.oldGrade) {
      errors[course.id] = error;
    }
    if (evaluated) {
      evaluatedCourses.push(evaluated);
      credits = round4(credits + evaluated.credits);
      qualityPoints = round4(qualityPoints + evaluated.qualityPoints);
      if (evaluated.isRetake && evaluated.oldQualityPoints !== null) {
        retakeCount += 1;
        retakeCredits = round4(retakeCredits + evaluated.credits);
        retakeOldQualityPoints = round4(
          retakeOldQualityPoints + evaluated.oldQualityPoints,
        );
      }
    }
  }

  const gpa = credits > 0 ? qualityPoints / credits : null;

  return {
    semesterId: semester.id,
    semesterName: semester.name.trim() || 'Semester',
    gpa,
    credits,
    qualityPoints,
    validCourseCount: evaluatedCourses.length,
    retakeCount,
    retakeCredits,
    retakeOldQualityPoints,
    evaluatedCourses,
    errors,
  };
}

/**
 * Compute cumulative CGPA across previous academic record and all semesters.
 * Retake attempts replace the old grade so the course credits are not counted twice.
 */
export function calculateCumulative(
  semesters: Semester[],
  previous: PreviousRecord,
): CumulativeCalculation {
  const semesterResults = semesters.map(calculateSemester);
  const previousErrors: CumulativeCalculation['previousErrors'] = {};

  const rawPrevCredits = previous.credits.trim();
  const rawPrevCgpa = previous.cgpa.trim();
  let previousCredits = 0;
  let previousCgpa: number | null = null;
  let previousQualityPoints = 0;

  if (rawPrevCredits !== '' || rawPrevCgpa !== '') {
    const parsedPrevCredits = parseFiniteNumber(rawPrevCredits);
    const parsedPrevCgpa = parseFiniteNumber(rawPrevCgpa);

    if (rawPrevCredits === '' && rawPrevCgpa !== '') {
      previousErrors.credits = 'Enter your completed credits.';
    } else if (parsedPrevCredits === null || parsedPrevCredits < 0) {
      previousErrors.credits = 'Credits must be 0 or greater.';
    }

    if (rawPrevCgpa === '' && rawPrevCredits !== '' && (parsedPrevCredits ?? 0) > 0) {
      previousErrors.cgpa = 'Enter your previous CGPA (0.00 – 4.00).';
    } else if (
      rawPrevCgpa !== '' &&
      (parsedPrevCgpa === null || parsedPrevCgpa < 0 || parsedPrevCgpa > 4)
    ) {
      previousErrors.cgpa = 'CGPA must be between 0.00 and 4.00.';
    }

    if (
      !previousErrors.credits &&
      !previousErrors.cgpa &&
      parsedPrevCredits !== null &&
      parsedPrevCredits > 0 &&
      parsedPrevCgpa !== null
    ) {
      previousCredits = parsedPrevCredits;
      previousCgpa = parsedPrevCgpa;
      previousQualityPoints = round4(parsedPrevCredits * parsedPrevCgpa);
    }
  }

  let currentSemestersCredits = 0;
  let currentSemestersQualityPoints = 0;
  let validCourseCount = 0;
  let totalRetakeCount = 0;
  let totalRetakeCredits = 0;
  let totalRetakeOldQualityPoints = 0;

  const bucketCounts: Record<GradeBucket, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    F: 0,
  };

  for (const sem of semesterResults) {
    currentSemestersCredits = round4(currentSemestersCredits + sem.credits);
    currentSemestersQualityPoints = round4(
      currentSemestersQualityPoints + sem.qualityPoints,
    );
    validCourseCount += sem.validCourseCount;
    totalRetakeCount += sem.retakeCount;
    totalRetakeCredits = round4(totalRetakeCredits + sem.retakeCredits);
    totalRetakeOldQualityPoints = round4(
      totalRetakeOldQualityPoints + sem.retakeOldQualityPoints,
    );

    for (const course of sem.evaluatedCourses) {
      const entry = getEntryByLetter(course.letter);
      bucketCounts[entry.bucket] += 1;
    }
  }

  // Determine how many retake credits have a prior attempt pool to replace
  const priorAvailableCredits = round4(
    previousCredits + Math.max(0, currentSemestersCredits - totalRetakeCredits),
  );
  let totalCredits = round4(previousCredits + currentSemestersCredits);
  let totalQualityPoints = round4(
    previousQualityPoints + currentSemestersQualityPoints,
  );
  let retakesReplacedCount = 0;
  let retakeUnappliedWarning = false;
  let retakePointsWarning = false;

  if (totalRetakeCount > 0) {
    // Only replace old attempts if there are enough prior credits to deduct from
    const canDeductFromPrevious =
      previousCredits + EPSILON >= totalRetakeCredits && previousCredits > 0;
    const canDeductAcrossSemesters =
      semesters.length > 1 && priorAvailableCredits + EPSILON >= totalRetakeCredits;

    if (canDeductFromPrevious || canDeductAcrossSemesters) {
      const candidatePoints = round4(totalQualityPoints - totalRetakeOldQualityPoints);
      const candidateCredits = round4(totalCredits - totalRetakeCredits);

      if (candidatePoints < -EPSILON) {
        retakePointsWarning = true;
      } else if (candidateCredits > 0) {
        totalCredits = candidateCredits;
        totalQualityPoints = Math.max(0, candidatePoints);
        retakesReplacedCount = totalRetakeCount;
      }
    } else {
      retakeUnappliedWarning = true;
    }
  }

  const cgpa =
    totalCredits > 0 ? Math.min(4, Math.max(0, totalQualityPoints / totalCredits)) : null;

  const distribution: GradeDistributionItem[] = GRADE_BUCKETS.map(
    ({ bucket, label }) => ({
      bucket,
      label,
      count: bucketCounts[bucket],
      percentage:
        validCourseCount > 0
          ? Math.round((bucketCounts[bucket] / validCourseCount) * 100)
          : 0,
    }),
  );

  return {
    semesters: semesterResults,
    previousCredits,
    previousCgpa,
    previousQualityPoints,
    previousErrors,
    currentSemestersCredits,
    currentSemestersQualityPoints,
    totalCredits,
    totalQualityPoints,
    cgpa,
    validCourseCount,
    retakeCount: totalRetakeCount,
    retakesReplacedCount,
    retakeUnappliedWarning,
    retakePointsWarning,
    distribution,
  };
}

/**
 * Calculate the required GPA in the upcoming semester to hit a target CGPA.
 */
export function calculateTargetGpa(
  inputs: TargetPlannerInputs,
): TargetPlannerResult {
  const errors: TargetPlannerResult['errors'] = {};
  const hasAny =
    inputs.currentCgpa.trim() !== '' ||
    inputs.completedCredits.trim() !== '' ||
    inputs.targetCgpa.trim() !== '' ||
    inputs.upcomingCredits.trim() !== '';

  if (!hasAny) {
    return {
      status: 'empty',
      requiredGpa: null,
      maxPossibleCgpa: null,
      minPossibleCgpa: null,
      message: 'Fill in your academic details to see the GPA you need next semester.',
      errors,
    };
  }

  const currentCgpa = parseFiniteNumber(inputs.currentCgpa);
  const completedCredits = parseFiniteNumber(inputs.completedCredits);
  const targetCgpa = parseFiniteNumber(inputs.targetCgpa);
  const upcomingCredits = parseFiniteNumber(inputs.upcomingCredits);

  if (inputs.currentCgpa.trim() !== '' && (currentCgpa === null || currentCgpa < 0 || currentCgpa > 4)) {
    errors.currentCgpa = 'Current CGPA must be between 0.00 and 4.00.';
  }
  if (inputs.completedCredits.trim() !== '' && (completedCredits === null || completedCredits < 0)) {
    errors.completedCredits = 'Completed credits cannot be negative.';
  }
  if (inputs.targetCgpa.trim() !== '' && (targetCgpa === null || targetCgpa < 0 || targetCgpa > 4)) {
    errors.targetCgpa = 'Target CGPA must be between 0.00 and 4.00.';
  }
  if (inputs.upcomingCredits.trim() !== '' && (upcomingCredits === null || upcomingCredits <= 0)) {
    errors.upcomingCredits = 'Upcoming credits must be greater than 0.';
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: 'invalid',
      requiredGpa: null,
      maxPossibleCgpa: null,
      minPossibleCgpa: null,
      message: 'Fix the highlighted fields to calculate your target GPA.',
      errors,
    };
  }

  // Wait silently until all four values are entered
  if (
    currentCgpa === null ||
    completedCredits === null ||
    targetCgpa === null ||
    upcomingCredits === null
  ) {
    return {
      status: 'empty',
      requiredGpa: null,
      maxPossibleCgpa: null,
      minPossibleCgpa: null,
      message: 'Complete all four fields to calculate your required GPA.',
      errors,
    };
  }

  const totalCredits = completedCredits + upcomingCredits;
  const currentPoints = currentCgpa * completedCredits;
  const requiredGpa = (targetCgpa * totalCredits - currentPoints) / upcomingCredits;
  const maxPossibleCgpa = (currentPoints + 4.0 * upcomingCredits) / totalCredits;
  const minPossibleCgpa = currentPoints / totalCredits;

  if (requiredGpa > 4.0 + EPSILON) {
    return {
      status: 'impossible',
      requiredGpa,
      maxPossibleCgpa,
      minPossibleCgpa,
      message: `Not reachable in one semester. Even earning a 4.00 across ${upcomingCredits} credits brings your CGPA to ${maxPossibleCgpa.toFixed(2)}.`,
      errors,
    };
  }

  if (requiredGpa <= EPSILON) {
    return {
      status: 'already_reached',
      requiredGpa: 0,
      maxPossibleCgpa,
      minPossibleCgpa,
      message: `You have already locked in this target! Even with 0.00 next semester your CGPA stays at ${minPossibleCgpa.toFixed(2)}.`,
      errors,
    };
  }

  return {
    status: 'achievable',
    requiredGpa,
    maxPossibleCgpa,
    minPossibleCgpa,
    message: `Aim for a ${requiredGpa.toFixed(2)} GPA across ${upcomingCredits} credits to reach ${targetCgpa.toFixed(2)}.`,
    errors,
  };
}
