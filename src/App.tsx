import { Calculator, Plus, Target } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { GradingScaleModal } from './components/GradingScaleModal';
import { Header } from './components/Header';
import { PreviousRecordCard } from './components/PreviousRecordCard';
import { PrintSummary } from './components/PrintSummary';
import { ResultSummaryCard } from './components/ResultSummaryCard';
import { SemesterCard } from './components/SemesterCard';
import { TargetPlanner } from './components/TargetPlanner';
import type { AppData, CourseRow, PreviousRecord, TargetPlannerInputs } from './types/gpa';
import { calculateCumulative } from './utils/gpaCalculator';
import {
  createEmptyCourse,
  createEmptySemester,
  createFreshBlankData,
  loadAppData,
  loadThemePreference,
  saveAppData,
  saveThemePreference,
} from './utils/storage';

type ActiveTab = 'calculator' | 'planner';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [scaleOpen, setScaleOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  // Persist app state to localStorage whenever it changes
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Keep <html> .dark class and localStorage synchronized
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const summary = useMemo(
    () => calculateCumulative(data.semesters, data.previous),
    [data.semesters, data.previous],
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handlePreviousChange = (previous: PreviousRecord) => {
    setData((prev) => ({ ...prev, previous }));
  };

  const handlePlannerChange = (planner: TargetPlannerInputs) => {
    setData((prev) => ({ ...prev, planner }));
  };

  const handleAddSemester = () => {
    setData((prev) => ({
      ...prev,
      semesters: [
        ...prev.semesters,
        createEmptySemester(`Semester ${prev.semesters.length + 1}`),
      ],
    }));
  };

  const handleRenameSemester = (semesterId: string, name: string) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((sem) =>
        sem.id === semesterId ? { ...sem, name } : sem,
      ),
    }));
  };

  const handleRemoveSemester = (semesterId: string) => {
    setData((prev) => {
      if (prev.semesters.length <= 1) return prev;
      return {
        ...prev,
        semesters: prev.semesters.filter((sem) => sem.id !== semesterId),
      };
    });
  };

  const handleAddCourse = (semesterId: string) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((sem) =>
        sem.id === semesterId
          ? { ...sem, courses: [...sem.courses, createEmptyCourse()] }
          : sem,
      ),
    }));
  };

  const handleUpdateCourse = (
    semesterId: string,
    courseId: string,
    patch: Partial<CourseRow>,
  ) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((sem) =>
        sem.id === semesterId
          ? {
              ...sem,
              courses: sem.courses.map((course) =>
                course.id === courseId ? { ...course, ...patch } : course,
              ),
            }
          : sem,
      ),
    }));
  };

  const handleRemoveCourse = (semesterId: string, courseId: string) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((sem) => {
        if (sem.id !== semesterId || sem.courses.length <= 1) return sem;
        return {
          ...sem,
          courses: sem.courses.filter((course) => course.id !== courseId),
        };
      }),
    }));
  };

  const handleConfirmReset = () => {
    setData(createFreshBlankData());
    setResetOpen(false);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenScale={() => setScaleOpen(true)}
        onOpenReset={() => setResetOpen(true)}
      />

      <main className="no-print mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Heading + View Switcher */}
        <div className="mb-6 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance font-display text-2xl font-extrabold tracking-tight text-[#0B1F5C] sm:text-3xl lg:text-4xl dark:text-white">
              IUB CGPA Calculator <span aria-hidden="true">🎓</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Based on the official IUB grading system
            </p>
          </div>

          {/* Primary workspace tabs */}
          <div
            role="tablist"
            aria-label="Calculator sections"
            className="inline-flex w-full shrink-0 rounded-xl border border-slate-200 bg-slate-100/90 p-1 sm:w-auto dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calculator'}
              onClick={() => setActiveTab('calculator')}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:flex-none ${
                activeTab === 'calculator'
                  ? 'bg-white text-[#0B1F5C] shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>GPA & CGPA</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'planner'}
              onClick={() => setActiveTab('planner')}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] sm:flex-none ${
                activeTab === 'planner'
                  ? 'bg-white text-[#0B1F5C] shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Target Planner</span>
            </button>
          </div>
        </div>

        {/* Workspace content */}
        {activeTab === 'calculator' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Primary inputs column */}
            <div className="space-y-6 lg:col-span-8">
              <PreviousRecordCard
                previous={data.previous}
                errors={summary.previousErrors}
                onChange={handlePreviousChange}
              />

              <div className="space-y-5">
                {data.semesters.map((semester, index) => (
                  <SemesterCard
                    key={semester.id}
                    semester={semester}
                    calculation={summary.semesters[index]}
                    canRemoveSemester={data.semesters.length > 1}
                    onRename={(name) => handleRenameSemester(semester.id, name)}
                    onRemoveSemester={() => handleRemoveSemester(semester.id)}
                    onAddCourse={() => handleAddCourse(semester.id)}
                    onUpdateCourse={(courseId, patch) =>
                      handleUpdateCourse(semester.id, courseId, patch)
                    }
                    onRemoveCourse={(courseId) =>
                      handleRemoveCourse(semester.id, courseId)
                    }
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddSemester}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 px-5 text-sm font-semibold text-[#0B1F5C] transition-colors hover:border-[#0B1F5C] hover:bg-[#EBF0FA]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F5C] dark:border-slate-700 dark:bg-slate-900/40 dark:text-blue-300 dark:hover:border-blue-500 dark:hover:bg-blue-950/30"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add Semester</span>
              </button>
            </div>

            {/* Sticky result summary column */}
            <div className="lg:sticky lg:top-20 lg:col-span-4">
              <ResultSummaryCard summary={summary} />
            </div>
          </div>
        ) : (
          <TargetPlanner
            inputs={data.planner}
            calculatedSummary={summary}
            onChange={handlePlannerChange}
          />
        )}
      </main>

      <footer className="no-print mt-12 border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-[#0B1224]/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-8 dark:text-slate-400">
          <p>Unofficial tool — verify with the university registrar.</p>
          <p>Changes save automatically in your browser.</p>
        </div>
      </footer>

      {/* Print-only PDF report */}
      <PrintSummary summary={summary} />

      {/* Modals */}
      <GradingScaleModal isOpen={scaleOpen} onClose={() => setScaleOpen(false)} />
      <ConfirmResetModal
        isOpen={resetOpen}
        onCancel={() => setResetOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
