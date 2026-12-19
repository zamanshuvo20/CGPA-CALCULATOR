/**
 * Core data structures for the IUB CGPA Calculator.
 */

export type GradeInputMode = 'letter' | 'marks';

export type LetterGrade =
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D+'
  | 'D'
  | 'F';

export type GradeBucket = 'A' | 'B' | 'C' | 'D' | 'F';

export interface GradeScaleEntry {
  letter: LetterGrade;
  minMarks: number;
  maxMarks: number;
  point: number;
  bucket: GradeBucket;
  label: string;
}

export interface CourseRow {
  id: string;
  name: string;
  /** Stored as string so empty/partial states validate cleanly in inputs */
  credits: string;
  mode: GradeInputMode;
  letterGrade: LetterGrade | '';
  marks: string;
  isRetake: boolean;
  oldLetterGrade: LetterGrade | '';
}

export interface Semester {
  id: string;
  name: string;
  courses: CourseRow[];
}

export interface PreviousRecord {
  credits: string;
  cgpa: string;
}

export interface TargetPlannerInputs {
  currentCgpa: string;
  completedCredits: string;
  targetCgpa: string;
  upcomingCredits: string;
}

export interface AppData {
  semesters: Semester[];
  previous: PreviousRecord;
  planner: TargetPlannerInputs;
}

export interface EvaluatedCourse {
  courseId: string;
  name: string;
  credits: number;
  letter: LetterGrade;
  point: number;
  qualityPoints: number;
  isRetake: boolean;
  oldLetter: LetterGrade | null;
  oldPoint: number | null;
  oldQualityPoints: number | null;
  netPointDelta: number | null;
}

export interface CourseValidationError {
  credits?: string;
  marks?: string;
  oldGrade?: string;
}

export interface SemesterCalculation {
  semesterId: string;
  semesterName: string;
  gpa: number | null;
  credits: number;
  qualityPoints: number;
  validCourseCount: number;
  retakeCount: number;
  retakeCredits: number;
  retakeOldQualityPoints: number;
  evaluatedCourses: EvaluatedCourse[];
  errors: Record<string, CourseValidationError>;
}

export interface GradeDistributionItem {
  bucket: GradeBucket;
  label: string;
  count: number;
  percentage: number;
}

export interface CumulativeCalculation {
  semesters: SemesterCalculation[];
  previousCredits: number;
  previousCgpa: number | null;
  previousQualityPoints: number;
  previousErrors: {
    credits?: string;
    cgpa?: string;
  };
  currentSemestersCredits: number;
  currentSemestersQualityPoints: number;
  totalCredits: number;
  totalQualityPoints: number;
  cgpa: number | null;
  validCourseCount: number;
  retakeCount: number;
  retakesReplacedCount: number;
  retakeUnappliedWarning: boolean;
  retakePointsWarning: boolean;
  distribution: GradeDistributionItem[];
}

export type TargetStatus =
  | 'empty'
  | 'invalid'
  | 'achievable'
  | 'already_reached'
  | 'impossible';

export interface TargetPlannerResult {
  status: TargetStatus;
  requiredGpa: number | null;
  maxPossibleCgpa: number | null;
  minPossibleCgpa: number | null;
  message: string;
  errors: {
    currentCgpa?: string;
    completedCredits?: string;
    targetCgpa?: string;
    upcomingCredits?: string;
  };
}

export type StandingTier = 'excellent' | 'good' | 'satisfactory' | 'warning' | 'none';

export interface AcademicStanding {
  tier: StandingTier;
  label: string;
  description: string;
}
