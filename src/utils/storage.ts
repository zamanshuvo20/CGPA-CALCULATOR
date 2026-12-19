import type { AppData, CourseRow, Semester } from '../types/gpa';

export const STORAGE_KEY = 'iub_cgpa_calculator_data_v1';
export const THEME_STORAGE_KEY = 'iub_cgpa_theme_v1';

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyCourse(): CourseRow {
  return {
    id: createId('crs'),
    name: '',
    credits: '3',
    mode: 'letter',
    letterGrade: '',
    marks: '',
    isRetake: false,
    oldLetterGrade: '',
  };
}

export function createEmptySemester(name: string): Semester {
  return {
    id: createId('sem'),
    name,
    courses: [createEmptyCourse(), createEmptyCourse(), createEmptyCourse()],
  };
}

/**
 * Deterministic initial seed data so first paint showcases live GPA,
 * both Letter and Marks input modes, and the grade distribution chart.
 */
export function createSeedData(): AppData {
  return {
    semesters: [
      {
        id: 'sem_spring_2026',
        name: 'Spring 2026',
        courses: [
          {
            id: 'crs_csc101',
            name: 'CSC 101',
            credits: '3',
            mode: 'letter',
            letterGrade: 'A',
            marks: '',
            isRetake: false,
            oldLetterGrade: '',
          },
          {
            id: 'crs_mat104',
            name: 'MAT 104',
            credits: '3',
            mode: 'marks',
            letterGrade: '',
            marks: '86',
            isRetake: false,
            oldLetterGrade: '',
          },
          {
            id: 'crs_eng102',
            name: 'ENG 102',
            credits: '3',
            mode: 'letter',
            letterGrade: 'B+',
            marks: '',
            isRetake: false,
            oldLetterGrade: '',
          },
          {
            id: 'crs_phy101l',
            name: 'PHY 101L',
            credits: '1',
            mode: 'marks',
            letterGrade: '',
            marks: '78',
            isRetake: false,
            oldLetterGrade: '',
          },
        ],
      },
    ],
    previous: {
      credits: '',
      cgpa: '',
    },
    planner: {
      currentCgpa: '',
      completedCredits: '',
      targetCgpa: '3.50',
      upcomingCredits: '12',
    },
  };
}

export function createFreshBlankData(): AppData {
  return {
    semesters: [createEmptySemester('Semester 1')],
    previous: {
      credits: '',
      cgpa: '',
    },
    planner: {
      currentCgpa: '',
      completedCredits: '',
      targetCgpa: '',
      upcomingCredits: '12',
    },
  };
}

export function loadAppData(): AppData {
  if (typeof window === 'undefined') return createSeedData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || !Array.isArray(parsed.semesters) || parsed.semesters.length === 0) {
      return createSeedData();
    }
    return {
      semesters: parsed.semesters,
      previous: parsed.previous ?? { credits: '', cgpa: '' },
      planner: parsed.planner ?? {
        currentCgpa: '',
        completedCredits: '',
        targetCgpa: '',
        upcomingCredits: '12',
      },
    };
  } catch {
    return createSeedData();
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
