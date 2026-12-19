import test from 'node:test';
import assert from 'node:assert/strict';
import { getAcademicStanding, marksToGradeEntry } from './gradingScale';
import {
  calculateCumulative,
  calculateSemester,
  calculateTargetGpa,
} from './gpaCalculator';
import type { CourseRow, Semester } from '../types/gpa';

function makeCourse(overrides: Partial<CourseRow> = {}): CourseRow {
  return {
    id: overrides.id ?? Math.random().toString(36).slice(2),
    name: overrides.name ?? '',
    credits: overrides.credits ?? '3',
    mode: overrides.mode ?? 'letter',
    letterGrade: overrides.letterGrade ?? '',
    marks: overrides.marks ?? '',
    isRetake: overrides.isRetake ?? false,
    oldLetterGrade: overrides.oldLetterGrade ?? '',
  };
}

test('marksToGradeEntry converts every IUB grading boundary accurately', () => {
  const cases: Array<[number, string, number]> = [
    [100, 'A', 4.0],
    [90, 'A', 4.0],
    [89, 'A-', 3.7],
    [85, 'A-', 3.7],
    [84, 'B+', 3.3],
    [80, 'B+', 3.3],
    [79, 'B', 3.0],
    [75, 'B', 3.0],
    [74, 'B-', 2.7],
    [70, 'B-', 2.7],
    [69, 'C+', 2.3],
    [65, 'C+', 2.3],
    [64, 'C', 2.0],
    [60, 'C', 2.0],
    [59, 'C-', 1.7],
    [55, 'C-', 1.7],
    [54, 'D+', 1.3],
    [50, 'D+', 1.3],
    [49, 'D', 1.0],
    [45, 'D', 1.0],
    [44, 'F', 0.0],
    [0, 'F', 0.0],
  ];

  for (const [marks, letter, point] of cases) {
    const entry = marksToGradeEntry(marks);
    assert.ok(entry, `Expected entry for marks=${marks}`);
    assert.equal(entry.letter, letter, `Wrong letter for marks=${marks}`);
    assert.equal(entry.point, point, `Wrong point for marks=${marks}`);
  }

  assert.equal(marksToGradeEntry(-1), null);
  assert.equal(marksToGradeEntry(101), null);
  assert.equal(marksToGradeEntry(Number.NaN), null);
});

test('getAcademicStanding maps exact GPA thresholds', () => {
  assert.equal(getAcademicStanding(null).tier, 'none');
  assert.equal(getAcademicStanding(4.0).tier, 'excellent');
  assert.equal(getAcademicStanding(3.5).tier, 'excellent');
  assert.equal(getAcademicStanding(3.49).tier, 'good');
  assert.equal(getAcademicStanding(3.0).tier, 'good');
  assert.equal(getAcademicStanding(2.99).tier, 'satisfactory');
  assert.equal(getAcademicStanding(2.0).tier, 'satisfactory');
  assert.equal(getAcademicStanding(1.99).tier, 'warning');
  assert.equal(getAcademicStanding(0).tier, 'warning');
});

test('calculateSemester ignores empty rows and mixes letter + marks modes', () => {
  const sem: Semester = {
    id: 's1',
    name: 'Spring 2026',
    courses: [
      makeCourse({ id: 'c1', name: 'CSC 101', credits: '3', mode: 'letter', letterGrade: 'A' }), // 12.0
      makeCourse({ id: 'c2', name: 'MAT 104', credits: '3', mode: 'marks', marks: '82' }), // B+ = 3.3 -> 9.9
      makeCourse({ id: 'c3', name: 'PHY 101L', credits: '1', mode: 'marks', marks: '91' }), // A = 4.0 -> 4.0
      makeCourse({ id: 'c4' }), // completely blank -> ignored
    ],
  };

  const result = calculateSemester(sem);
  assert.equal(result.validCourseCount, 3);
  assert.equal(result.credits, 7);
  assert.equal(result.qualityPoints, 25.9);
  assert.ok(result.gpa !== null);
  assert.ok(Math.abs(result.gpa - 3.7) < 1e-6);
  assert.equal(Object.keys(result.errors).length, 0);
});

test('calculateSemester flags out-of-range marks and invalid credits', () => {
  const sem: Semester = {
    id: 's1',
    name: 'Spring 2026',
    courses: [
      makeCourse({ id: 'c1', mode: 'marks', marks: '105', credits: '3' }),
      makeCourse({ id: 'c2', mode: 'letter', letterGrade: 'A', credits: '0' }),
    ],
  };

  const result = calculateSemester(sem);
  assert.equal(result.validCourseCount, 0);
  assert.equal(result.gpa, null);
  assert.ok(result.errors.c1?.marks);
  assert.ok(result.errors.c2?.credits);
});

test('calculateCumulative combines previous CGPA and multiple semesters', () => {
  const s1: Semester = {
    id: 's1',
    name: 'Sem 1',
    courses: [
      makeCourse({ id: 'a', credits: '3', mode: 'letter', letterGrade: 'A' }), // 12
    ],
  };
  const s2: Semester = {
    id: 's2',
    name: 'Sem 2',
    courses: [
      makeCourse({ id: 'b', credits: '3', mode: 'letter', letterGrade: 'B' }), // 9
    ],
  };

  // prev: 30 cr @ 3.00 = 90 pts + 12 + 9 = 111 / 36 = 3.0833
  const result = calculateCumulative([s1, s2], { credits: '30', cgpa: '3.00' });
  assert.equal(result.totalCredits, 36);
  assert.equal(result.totalQualityPoints, 111);
  assert.ok(result.cgpa !== null);
  assert.ok(Math.abs(result.cgpa - 111 / 36) < 1e-6);
});

test('retake replaces old grade without double counting credits against previous record', () => {
  const sem: Semester = {
    id: 's1',
    name: 'Retake Sem',
    courses: [
      makeCourse({
        id: 'r1',
        name: 'MAT 101',
        credits: '3',
        mode: 'letter',
        letterGrade: 'A', // 4.0 -> 12
        isRetake: true,
        oldLetterGrade: 'D', // 1.0 -> 3
      }),
    ],
  };

  // 30 cr @ 3.00 = 90 pts. Replace D(3) with A(12) => 99 / 30 = 3.30
  const result = calculateCumulative([sem], { credits: '30', cgpa: '3.00' });
  assert.equal(result.totalCredits, 30);
  assert.equal(result.totalQualityPoints, 99);
  assert.equal(result.retakesReplacedCount, 1);
  assert.equal(result.retakeUnappliedWarning, false);
  assert.ok(result.cgpa !== null);
  assert.ok(Math.abs(result.cgpa - 3.3) < 1e-6);
});

test('retake works across multiple semesters without previous record', () => {
  const s1: Semester = {
    id: 's1',
    name: 'Fall 2025',
    courses: [
      makeCourse({ id: 'c1', name: 'CSC 101', credits: '3', mode: 'letter', letterGrade: 'D' }), // 3
      makeCourse({ id: 'c2', name: 'ENG 101', credits: '3', mode: 'letter', letterGrade: 'B' }), // 9
    ],
  };
  const s2: Semester = {
    id: 's2',
    name: 'Spring 2026',
    courses: [
      makeCourse({
        id: 'c3',
        name: 'CSC 101',
        credits: '3',
        mode: 'letter',
        letterGrade: 'A', // 12
        isRetake: true,
        oldLetterGrade: 'D', // 3
      }),
    ],
  };

  // Replace D(3) with A(12) -> total credits = 6 (not 9), points = 21 -> 3.50
  const result = calculateCumulative([s1, s2], { credits: '', cgpa: '' });
  assert.equal(result.totalCredits, 6);
  assert.equal(result.totalQualityPoints, 21);
  assert.equal(result.retakesReplacedCount, 1);
  assert.ok(result.cgpa !== null);
  assert.ok(Math.abs(result.cgpa - 3.5) < 1e-6);
});

test('grade distribution groups A/B/C/D/F accurately', () => {
  const sem: Semester = {
    id: 's1',
    name: 'Sem 1',
    courses: [
      makeCourse({ letterGrade: 'A' }),
      makeCourse({ letterGrade: 'A-' }),
      makeCourse({ letterGrade: 'B+' }),
      makeCourse({ letterGrade: 'C-' }),
      makeCourse({ letterGrade: 'F' }),
    ],
  };

  const result = calculateCumulative([sem], { credits: '', cgpa: '' });
  const counts = Object.fromEntries(result.distribution.map((d) => [d.bucket, d.count]));
  assert.deepEqual(counts, { A: 2, B: 1, C: 1, D: 0, F: 1 });
});

test('calculateTargetGpa handles achievable, impossible, already reached, and invalid states', () => {
  // Achievable: current 3.20 (60 cr), target 3.30, upcoming 15 cr -> need 3.70
  const ok = calculateTargetGpa({
    currentCgpa: '3.20',
    completedCredits: '60',
    targetCgpa: '3.30',
    upcomingCredits: '15',
  });
  assert.equal(ok.status, 'achievable');
  assert.ok(ok.requiredGpa !== null && Math.abs(ok.requiredGpa - 3.7) < 1e-6);

  // Impossible: needs > 4.0
  const impossible = calculateTargetGpa({
    currentCgpa: '2.50',
    completedCredits: '90',
    targetCgpa: '3.50',
    upcomingCredits: '12',
  });
  assert.equal(impossible.status, 'impossible');
  assert.ok(impossible.requiredGpa !== null && impossible.requiredGpa > 4.0);

  // Already reached: needs <= 0
  const reached = calculateTargetGpa({
    currentCgpa: '3.80',
    completedCredits: '60',
    targetCgpa: '3.00',
    upcomingCredits: '12',
  });
  assert.equal(reached.status, 'already_reached');
  assert.equal(reached.requiredGpa, 0);

  // Invalid inputs
  const invalid = calculateTargetGpa({
    currentCgpa: '4.5',
    completedCredits: '-5',
    targetCgpa: '3.5',
    upcomingCredits: '0',
  });
  assert.equal(invalid.status, 'invalid');
  assert.ok(invalid.errors.currentCgpa);
  assert.ok(invalid.errors.completedCredits);
  assert.ok(invalid.errors.upcomingCredits);
});
