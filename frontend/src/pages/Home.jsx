import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { faker } from '@faker-js/faker';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import HeaderSection from '../components/HeaderSection';
import DashboardSummary from '../components/DashboardSummary';
import HolidayManager from '../components/HolidayManager';
import StudentImportUploader from '../components/StudentImportUploader';
import Footer from '../components/Footer';

const AttendanceTable = lazy(() => import('../components/AttendanceTable'));

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const STORAGE_KEY = 'ari_register_v2';

function getDaysInMonth(month, year) {
  const idx = MONTHS.indexOf(month);
  if (idx === -1) return 31;
  return new Date(year, idx + 1, 0).getDate();
}

function generateStudents() {
  return Array.from({ length: 18 }, (_, i) => ({
    id: faker?.string?.uuid?.() ?? `s${i}`,
    admNo: `ADM${String(2024100 + i + 1)}`,
    name: faker?.person?.fullName?.() ?? `Student ${i + 1}`,
  }));
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    void e;
    return null;
  }
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    void e;
  }
}

function buildInitialState() {
  const saved = loadFromStorage();
  if (saved) return saved;
  const now = new Date();
  return {
    month: MONTHS[now.getMonth()],
    year: now.getFullYear(),
    students: generateStudents(),
    holidays: [
      { id: crypto.randomUUID(), date: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-15`, type: 'GH', reason: 'Independence Day' },
      { id: crypto.randomUUID(), date: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-26`, type: 'GH', reason: 'Republic Day' },
    ],
    attendance: {},
    institution: 'Springfield Academy of Excellence',
    standard: 'X',
    section: 'A',
  };
}

const YEAR_OPTIONS = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 2 + i);

export default function Home() {
  const [appState, setAppState] = useState(() => buildInitialState());
  const [controlsOpen, setControlsOpen] = useState(false);
  const [importKey, setImportKey] = useState(0);

  const { month, year, students, holidays, attendance } = appState;

  const monthDays = useMemo(() => getDaysInMonth(month, year), [month, year]);

  const holidayDayNumbers = useMemo(() => {
    return holidays
      .map(h => {
        const d = new Date(h.date + 'T00:00:00');
        const hMonth = MONTHS[d.getMonth()];
        const hYear = d.getFullYear();
        if (hMonth === month && hYear === year) return d.getDate();
        return null;
      })
      .filter(Boolean);
  }, [holidays, month, year]);

  const totalWorkingDays = useMemo(() => {
    return monthDays - holidayDayNumbers.length;
  }, [monthDays, holidayDayNumbers]);

  const summaryStats = useMemo(() => {
    const today = new Date().getDate();
    let presentToday = 0;
    let absentToday = 0;
    let totalPresent = 0;
    let totalCells = 0;

    students.forEach(s => {
      const rec = attendance[s.id] || {};
      ['FN', 'AN'].forEach(sess => {
        const code = rec[`${today}-${sess}`] || '';
        if (code === 'P') presentToday++;
        if (code === 'A') absentToday++;
      });
      for (let d = 1; d <= monthDays; d++) {
        ['FN', 'AN'].forEach(sess => {
          const code = rec[`${d}-${sess}`] || '';
          if (code === 'P') { totalPresent++; totalCells++; }
          else if (code === 'A') totalCells++;
        });
      }
    });

    const avgAttendance = totalCells > 0 ? Math.round((totalPresent / totalCells) * 100) : 0;

    return {
      totalStudents: students.length,
      totalWorkingDays,
      avgAttendance,
      presentToday,
      absentToday,
      holidaysCount: holidays.length,
    };
  }, [students, attendance, monthDays, totalWorkingDays, holidays]);

  useEffect(() => {
    saveToStorage(appState);
  }, [appState]);

  const handleMonthChange = useCallback((newMonth) => {
    setAppState(prev => ({ ...prev, month: newMonth }));
  }, []);

  const handleYearChange = useCallback((newYear) => {
    setAppState(prev => ({ ...prev, year: Number(newYear) }));
  }, []);

  const handleHolidayAdd = useCallback((holiday) => {
    setAppState(prev => ({ ...prev, holidays: [...prev.holidays, holiday] }));
  }, []);

  const handleHolidayEdit = useCallback((updated) => {
    setAppState(prev => ({
      ...prev,
      holidays: prev.holidays.map(h => h.id === updated.id ? updated : h),
    }));
  }, []);

  const handleHolidayDelete = useCallback((id) => {
    setAppState(prev => ({ ...prev, holidays: prev.holidays.filter(h => h.id !== id) }));
  }, []);

  const handleStudentUpload = useCallback((data) => {
    const mapped = data.map((row, i) => ({
      id: crypto.randomUUID(),
      admNo: row.admNo || `ADM${i + 1}`,
      name: row.name,
    }));
    setAppState(prev => ({ ...prev, students: mapped, attendance: {} }));
    setImportKey(k => k + 1);
  }, []);

  const handleClearStudents = useCallback(() => {
    setAppState(prev => ({ ...prev, students: [], attendance: {} }));
    setImportKey(k => k + 1);
  }, []);

  const handleResetToDemo = useCallback(() => {
    const fresh = buildInitialState();
    fresh.students = generateStudents();
    fresh.attendance = {};
    setAppState(fresh);
    setImportKey(k => k + 1);
  }, []);

  const Icon = useCallback(({ name, ...props }) => {
    const LIcon = Icons?.[name] || Icons.HelpCircle;
    return <LIcon {...props} />;
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0d1a] font-inter print:bg-white print:min-h-0">
      <div
        className="fixed inset-0 pointer-events-none print:hidden"
        aria-hidden="true"
      >
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_20%_20%,rgba(79,70,229,0.18)_0%,transparent_55%)]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_80%_10%,rgba(37,99,235,0.14)_0%,transparent_50%)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_50%_90%,rgba(99,102,241,0.10)_0%,transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: 'linear-gradient(rgba(165,180,252,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(165,180,252,0.5) 1px, transparent 1px)', backgroundSize: '48px 48px' }}
        />
      </div>

      <HeaderSection
        month={month}
        year={year}
        institution_name={appState.institution}
        standard={appState.standard}
        section={appState.section}
        total_working_days={totalWorkingDays}
      />

      <main
        className="relative z-10 w-full max-w-[1400px] mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-24 flex flex-col gap-6 print:px-0 print:pt-0 print:pb-0 print:max-w-none print:block"
        id="main-content"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut', delay: 0.05 }}
          className="print:hidden"
        >
          <DashboardSummary summary_stats={summaryStats} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut', delay: 0.12 }}
          className="print:hidden"
        >
          <div className="bg-indigo-900/40 border border-indigo-700/30 rounded-2xl backdrop-blur-sm shadow-lg shadow-indigo-950/40 overflow-hidden">
            <button
              onClick={() => setControlsOpen(v => !v)}
              className="w-full flex items-center justify-between px-6 py-4 hover:bg-indigo-800/30 transition-colors duration-200 group"
              aria-expanded={controlsOpen}
              aria-controls="controls-panel"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/25 flex items-center justify-center">
                  <Icon name="Settings2" size={15} className="text-indigo-300" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white font-inter tracking-wide">Register Configuration</p>
                  <p className="text-xs text-indigo-400/70 font-inter">Month · Year · Import Students · Holidays</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-700/40 border border-indigo-600/30 text-xs font-semibold text-indigo-200 font-inter">
                    <Icon name="Calendar" size={11} />
                    {month} {year}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-700/40 border border-indigo-600/30 text-xs font-semibold text-indigo-200 font-inter">
                    <Icon name="Users" size={11} />
                    {students.length} students
                  </span>
                </div>
                <motion.div
                  animate={{ rotate: controlsOpen ? 180 : 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  <Icon name="ChevronDown" size={16} className="text-indigo-300" />
                </motion.div>
              </div>
            </button>

            <AnimatePresence initial={false}>
              {controlsOpen && (
                <motion.div
                  id="controls-panel"
                  key="controls"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-indigo-700/30 px-6 py-6 flex flex-col gap-6">
                    <div className="flex flex-wrap items-end gap-5">
                      {/* Month Dropdown */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="month-select"
                          className="text-xs font-semibold text-indigo-300 uppercase tracking-widest font-inter flex items-center gap-1.5"
                        >
                          <Icons.Calendar size={11} className="text-indigo-400" />
                          Month
                        </label>
                        <div className="relative">
                          <select
                            id="month-select"
                            value={month}
                            onChange={e => handleMonthChange(e.target.value)}
                            className="appearance-none w-44 px-4 py-2.5 pr-9 rounded-xl bg-indigo-950/80 border border-indigo-600/50 text-white text-sm font-semibold font-inter cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-400 hover:border-indigo-500/80 transition-all duration-200 shadow-inner shadow-indigo-950/60"
                            aria-label="Select month"
                          >
                            {MONTHS.map(m => (
                              <option key={m} value={m} className="bg-[#0f1330] text-white">
                                {m}
                              </option>
                            ))}
                          </select>
                          <Icons.ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400"
                          />
                        </div>
                      </div>

                      {/* Year Dropdown */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="year-select"
                          className="text-xs font-semibold text-indigo-300 uppercase tracking-widest font-inter flex items-center gap-1.5"
                        >
                          <Icons.CalendarDays size={11} className="text-indigo-400" />
                          Year
                        </label>
                        <div className="relative">
                          <select
                            id="year-select"
                            value={year}
                            onChange={e => handleYearChange(e.target.value)}
                            className="appearance-none w-32 px-4 py-2.5 pr-9 rounded-xl bg-indigo-950/80 border border-indigo-600/50 text-white text-sm font-semibold font-inter cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-400 hover:border-indigo-500/80 transition-all duration-200 shadow-inner shadow-indigo-950/60"
                            aria-label="Select year"
                          >
                            {YEAR_OPTIONS.map(y => (
                              <option key={y} value={y} className="bg-[#0f1330] text-white">
                                {y}
                              </option>
                            ))}
                          </select>
                          <Icons.ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 ml-auto">
                        <label className="text-xs font-semibold text-indigo-300 uppercase tracking-widest font-inter">Quick Actions</label>
                        <div className="flex gap-2">
                          <motion.button
                            onClick={handleResetToDemo}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.15 }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-semibold font-inter hover:bg-violet-500/30 transition-colors duration-200"
                            aria-label="Reset to demo data"
                          >
                            <Icon name="RefreshCw" size={12} />
                            Demo Data
                          </motion.button>
                          <motion.button
                            onClick={handleClearStudents}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.15 }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-400 text-xs font-semibold font-inter hover:bg-rose-500/25 transition-colors duration-200"
                            aria-label="Clear all students"
                          >
                            <Icon name="Trash2" size={12} />
                            Clear All
                          </motion.button>
                          <motion.button
                            onClick={() => window.print()}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.15 }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-semibold font-inter hover:bg-emerald-500/25 transition-colors duration-200"
                            aria-label="Print register"
                          >
                            <Icon name="Printer" size={12} />
                            Print
                          </motion.button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-indigo-950/50 rounded-2xl border border-indigo-700/20 p-4">
                        <StudentImportUploader key={importKey} onUpload={handleStudentUpload} />
                      </div>
                      <div className="bg-white/[0.02] rounded-2xl border border-indigo-700/20 p-4">
                        <HolidayManager
                          holidays={holidays}
                          onAdd={handleHolidayAdd}
                          onEdit={handleHolidayEdit}
                          onDelete={handleHolidayDelete}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          id="attendance-table"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.18 }}
        >
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-64 rounded-2xl bg-indigo-950/70 border border-indigo-500/20">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-4 border-indigo-700 border-t-indigo-300 animate-spin" />
                  <p className="text-sm font-inter text-indigo-300">Loading attendance register…</p>
                </div>
              </div>
            }
          >
            <AttendanceTable
              key={`${month}-${year}-${students.length}`}
              students={students}
              attendance_data={attendance}
              holidays={holidayDayNumbers}
              month_days={monthDays}
            />
          </Suspense>
        </motion.div>

        {students.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center py-16 gap-5 print:hidden"
          >
            <div className="w-20 h-20 rounded-3xl bg-indigo-900/60 border border-indigo-700/40 flex items-center justify-center">
              <Icon name="Users" size={32} className="text-indigo-400" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white font-inter">No Students in Register</h3>
              <p className="text-sm text-indigo-300/70 font-inter max-w-xs">
                Import a CSV file or load demo data to populate the attendance register.
              </p>
            </div>
            <div className="flex gap-3">
              <motion.button
                onClick={() => setControlsOpen(true)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold font-inter shadow-lg shadow-indigo-500/30 transition-colors duration-200"
                aria-label="Open configuration to import students"
              >
                <Icon name="Upload" size={14} />
                Import Students
              </motion.button>
              <motion.button
                onClick={handleResetToDemo}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-900/80 border border-indigo-700/50 hover:bg-indigo-800/80 text-indigo-200 text-sm font-semibold font-inter transition-colors duration-200"
                aria-label="Load demo student data"
              >
                <Icon name="Sparkles" size={14} />
                Load Demo
              </motion.button>
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
