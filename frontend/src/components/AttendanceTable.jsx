import { useState, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const ATTENDANCE_CODES = [
  { code: 'P', label: 'Present', color: 'bg-emerald-500/80', text: 'text-white', border: 'border-emerald-400' },
  { code: 'A', label: 'Absent', color: 'bg-rose-500/80', text: 'text-white', border: 'border-rose-400' },
  { code: 'WH', label: 'Weekly Holiday', color: 'bg-violet-500/80', text: 'text-white', border: 'border-violet-400' },
  { code: 'GH', label: 'Gazette Holiday', color: 'bg-amber-500/80', text: 'text-white', border: 'border-amber-400' },
  { code: 'OH', label: 'Optional Holiday', color: 'bg-orange-500/80', text: 'text-white', border: 'border-orange-400' },
  { code: 'OT', label: 'On Tour', color: 'bg-sky-500/80', text: 'text-white', border: 'border-sky-400' },
  { code: '', label: 'Clear', color: 'bg-white/10', text: 'text-slate-400', border: 'border-white/20' },
];

function getCellStyle(code) {
  if (!code) return { bg: 'bg-indigo-950/30', text: 'text-slate-500' };
  const found = ATTENDANCE_CODES.find(c => c.code === code);
  if (!found) return { bg: 'bg-indigo-950/30', text: 'text-slate-500' };
  return { bg: found.color, text: found.text };
}

function AttendanceTable({ students = [], attendance_data = {}, holidays = [], month_days = 31 }) {
  const [attendance, setAttendance] = useState(() => {
    const init = {};
    students.forEach(s => {
      init[s.id] = attendance_data[s.id] || {};
    });
    return init;
  });

  const [modal, setModal] = useState(null);
  const [bulkDropdown, setBulkDropdown] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 });
  const tableContainerRef = useRef(null);

  const days = useMemo(() => Array.from({ length: month_days }, (_, i) => i + 1), [month_days]);

  const isHoliday = useCallback((day) => holidays.includes(day), [holidays]);

  const handleCellClick = useCallback((studentId, day, session) => {
    setModal({ studentId, day, session });
    setBulkDropdown(null);
  }, []);

  const applyCode = useCallback((code) => {
    if (!modal) return;
    const { studentId, day, session } = modal;
    setAttendance(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [`${day}-${session}`]: code,
      },
    }));
    setModal(null);
  }, [modal]);

  const handleBulkMark = useCallback((day, session, code) => {
    setAttendance(prev => {
      const next = { ...prev };
      students.forEach(s => {
        next[s.id] = { ...next[s.id], [`${day}-${session}`]: code };
      });
      return next;
    });
    setBulkDropdown(null);
  }, [students]);

  const handleMouseDown = useCallback((e) => {
    const container = tableContainerRef.current;
    if (!container) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, scrollLeft: container.scrollLeft });
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    const container = tableContainerRef.current;
    if (!container) return;
    const dx = e.clientX - dragStart.x;
    container.scrollLeft = dragStart.scrollLeft - dx;
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  // Daily summary: p = count of students marked P in that session (headcount, not 0.5)
  const dailySummary = useMemo(() => {
    const summary = {};
    days.forEach(day => {
      ['FN', 'AN'].forEach(session => {
        let p = 0, a = 0, h = 0;
        students.forEach(s => {
          const code = attendance[s.id]?.[`${day}-${session}`] || '';
          if (code === 'P') p++;
          else if (code === 'A') a++;
          else if (['WH', 'GH', 'OH', 'OT'].includes(code)) h++;
        });
        summary[`${day}-${session}`] = { p, a, h };
      });
    });
    return summary;
  }, [attendance, days, students]);

  // Scoring rules:
  //   Each session (FN / AN) is worth 0.5 of a day.
  //   P  → +0.5 (present for that half)
  //   A  → +0 present, +0.5 absent
  //   empty / holiday → neither counted
  const studentTotals = useMemo(() => {
    const totals = {};
    students.forEach(s => {
      let p = 0, a = 0;
      days.forEach(day => {
        ['FN', 'AN'].forEach(session => {
          const code = attendance[s.id]?.[`${day}-${session}`] || '';
          if (code === 'P') p += 0.5;
          else if (code === 'A') a += 0.5;
        });
      });
      totals[s.id] = { p, a };
    });
    return totals;
  }, [attendance, days, students]);

  const fmtVal = (v) => {
    if (v === 0) return '0';
    if (Number.isInteger(v)) return String(v);
    return v.toFixed(1);
  };

  return (
    <div className="mx-auto mt-6 print:mt-0">
      <div className="bg-indigo-950/70 rounded-2xl shadow-2xl border border-indigo-500/20 p-4 print:p-0 print:bg-transparent print:border-0 print:shadow-none">

        <div className="flex items-center justify-between mb-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/30 flex items-center justify-center">
              {(() => { const Icon = Icons['LayoutGrid'] || Icons['HelpCircle']; return <Icon size={16} className="text-indigo-300" />; })()}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white font-inter tracking-wide">Attendance Register</h2>
              <p className="text-xs text-indigo-300/70 font-inter">{month_days} days · {students.length} students</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {ATTENDANCE_CODES.filter(c => c.code !== '').map(c => (
                <span key={c.code} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold font-inter ${c.color} ${c.text}`}>
                  {c.code}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div
          ref={tableContainerRef}
          className={`overflow-x-auto overflow-y-auto max-h-[calc(100vh-200px)] print:max-h-none print:overflow-visible rounded-xl border border-indigo-500/20 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <table className="border-collapse text-xs font-inter" style={{ minWidth: `${120 + 40 + 180 + days.length * 56 + 80}px` }}>
            <thead>
              <tr>
                <th className="sticky left-0 z-30 bg-indigo-900 border-2 border-indigo-400/50 px-2 py-2 text-center text-indigo-200 font-semibold tracking-wider uppercase whitespace-nowrap" rowSpan={2} style={{ minWidth: '48px' }}>S.No</th>
                <th className="sticky z-20 bg-indigo-900 border-2 border-indigo-400/50 px-2 py-2 text-center text-indigo-200 font-semibold tracking-wider uppercase whitespace-nowrap" rowSpan={2} style={{ minWidth: '80px', left: '48px' }}>Adm No</th>
                <th className="sticky z-20 bg-indigo-900 border-2 border-indigo-400/50 px-3 py-2 text-left text-indigo-200 font-semibold tracking-wider uppercase whitespace-nowrap" rowSpan={2} style={{ minWidth: '160px', left: '128px' }}>Name</th>
                {days.map(day => (
                  <th
                    key={day}
                    className={`border-2 border-indigo-400/50 px-1 py-1 text-center font-bold tracking-wide whitespace-nowrap ${
                      isHoliday(day) ? 'bg-amber-900/40 text-amber-300' : 'bg-indigo-900 text-indigo-200'
                    }`}
                    colSpan={2}
                    style={{ minWidth: '56px' }}
                  >
                    <span className="text-xs">{day}</span>
                    {isHoliday(day) && (
                      <span className="ml-1 text-amber-400 text-xs">H</span>
                    )}
                  </th>
                ))}
                <th className="bg-indigo-900 border-2 border-indigo-400/50 px-2 py-2 text-center text-emerald-300 font-semibold tracking-wider uppercase whitespace-nowrap" rowSpan={2} style={{ minWidth: '52px' }} title="Days Present (FN=0.5, AN=0.5, Full=1.0)">Days P</th>
                <th className="bg-indigo-900 border-2 border-indigo-400/50 px-2 py-2 text-center text-rose-300 font-semibold tracking-wider uppercase whitespace-nowrap" rowSpan={2} style={{ minWidth: '52px' }} title="Days Absent (FN=0.5, AN=0.5, Full=1.0)">Days A</th>
              </tr>
              <tr>
                {days.map(day => (
                  ['FN', 'AN'].map(session => (
                    <th
                      key={`${day}-${session}`}
                      className={`relative border-2 border-indigo-400/50 py-1 text-center font-semibold tracking-wide group print:hidden ${
                        isHoliday(day) ? 'bg-amber-900/30 text-amber-400' : 'bg-indigo-950 text-indigo-400 hover:bg-indigo-800/60 hover:text-blue-300'
                      } cursor-pointer transition-colors duration-150`}
                      style={{ minWidth: '28px', fontSize: '10px' }}
                      onClick={() => setBulkDropdown(prev => prev === `${day}-${session}` ? null : `${day}-${session}`)}
                    >
                      {session}
                      <AnimatePresence>
                        {bulkDropdown === `${day}-${session}` && (
                          <motion.div
                            initial={{ opacity: 0, y: -4, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.95 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-50 bg-indigo-900 border border-indigo-500/40 rounded-xl shadow-2xl py-1 min-w-max"
                            onClick={e => e.stopPropagation()}
                          >
                            <div className="px-2 py-1 text-indigo-300 font-semibold text-xs border-b border-indigo-700 mb-1">Mark All</div>
                            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-indigo-800 w-full text-left text-xs text-emerald-300" onClick={() => handleBulkMark(day, session, 'P')}>
                              <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span>All Present
                            </button>
                            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-indigo-800 w-full text-left text-xs text-rose-300" onClick={() => handleBulkMark(day, session, 'A')}>
                              <span className="w-3 h-3 rounded-sm bg-rose-500 inline-block"></span>All Absent
                            </button>
                            <button className="flex items-center gap-2 px-3 py-1.5 hover:bg-indigo-800 w-full text-left text-xs text-slate-400" onClick={() => handleBulkMark(day, session, '')}>
                              <span className="w-3 h-3 rounded-sm bg-white/10 border border-white/20 inline-block"></span>Clear All
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </th>
                  ))
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => (
                <tr
                  key={student.id}
                  className="group hover:bg-indigo-800/20 transition-colors duration-100"
                >
                  <td className="sticky left-0 z-20 bg-indigo-950 group-hover:bg-indigo-900/80 border-2 border-indigo-400/30 px-2 py-1.5 text-center font-mono text-indigo-300 transition-colors">{idx + 1}</td>
                  <td className="sticky z-10 bg-indigo-950 group-hover:bg-indigo-900/80 border-2 border-indigo-400/30 px-2 py-1.5 text-center font-mono text-indigo-300 transition-colors whitespace-nowrap" style={{ left: '48px' }}>{student.admNo || student.id}</td>
                  <td className="sticky z-10 bg-indigo-950 group-hover:bg-indigo-900/80 border-2 border-indigo-400/30 px-3 py-1.5 font-semibold text-white whitespace-nowrap transition-colors" style={{ left: '128px' }}>{student.name}</td>
                  {days.map(day => (
                    ['FN', 'AN'].map(session => {
                      const code = attendance[student.id]?.[`${day}-${session}`] || '';
                      const { bg, text } = getCellStyle(code);
                      return (
                        <td
                          key={`${day}-${session}`}
                          className={`border-2 border-indigo-400/30 p-0 text-center cursor-pointer transition-all duration-100 hover:ring-2 hover:ring-blue-400 hover:ring-inset ${bg} ${text}`}
                          style={{ minWidth: '28px', height: '32px', fontSize: '10px' }}
                          onClick={() => handleCellClick(student.id, day, session)}
                          title={`${student.name} | Day ${day} ${session} | ${code || 'Empty'}`}
                        >
                          <span className="font-bold">{code}</span>
                        </td>
                      );
                    })
                  ))}
                  <td className="border-2 border-indigo-400/30 px-2 py-1.5 text-center font-bold text-emerald-400 bg-emerald-950/20">{fmtVal(studentTotals[student.id]?.p ?? 0)}</td>
                  <td className="border-2 border-indigo-400/30 px-2 py-1.5 text-center font-bold text-rose-400 bg-rose-950/20">{fmtVal(studentTotals[student.id]?.a ?? 0)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {['FN', 'AN'].map(session => (
                <tr key={`summary-${session}`} className="bg-indigo-900/60">
                  <td className="sticky left-0 z-20 bg-indigo-900 border-2 border-indigo-400/50 px-2 py-1.5 text-center font-bold text-indigo-300 text-xs" colSpan={3} style={{ minWidth: '288px' }}>
                    Daily Total — {session}
                  </td>
                  {days.map(day => (
                    ['FN', 'AN'].map(s => {
                      if (s !== session) {
                        return <td key={`${day}-${s}-empty`} className="border border-indigo-800/30 bg-indigo-950/20" />;
                      }
                      const { p, a } = dailySummary[`${day}-${session}`] || { p: 0, a: 0 };
                      return (
                        <td
                          key={`${day}-${session}-summary`}
                          className="border-2 border-indigo-400/50 px-0.5 py-1 text-center bg-indigo-900/40"
                          colSpan={1}
                          style={{ minWidth: '28px', fontSize: '9px' }}
                        >
                          <div className="font-bold text-emerald-400">{p}</div>
                          <div className="font-bold text-rose-400">{a}</div>
                        </td>
                      );
                    })
                  ))}
                  <td className="border-2 border-indigo-400/50 bg-indigo-900/40" colSpan={2}></td>
                </tr>
              ))}
            </tfoot>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm print:hidden"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 16 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-indigo-950 border border-indigo-500/30 rounded-2xl shadow-2xl p-6 w-80 max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-inter">Mark Attendance</h3>
                  <p className="text-xs text-indigo-300 mt-0.5">
                    {students.find(s => s.id === modal.studentId)?.name} · Day {modal.day} · {modal.session}
                  </p>
                </div>
                <button
                  onClick={() => setModal(null)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label="Close modal"
                >
                  {(() => { const Icon = Icons['X'] || Icons['HelpCircle']; return <Icon size={14} className="text-white" />; })()}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ATTENDANCE_CODES.map(c => (
                  <button
                    key={c.code || 'clear'}
                    onClick={() => applyCode(c.code)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 font-semibold text-xs transition-all duration-150 hover:scale-105 active:scale-95 ${c.color} ${c.text} ${c.border}`}
                    aria-label={c.label}
                  >
                    {c.code ? <span className="font-bold">{c.code}</span> : (
                      <>{(() => { const Icon = Icons['RotateCcw'] || Icons['HelpCircle']; return <Icon size={12} />; })()}</>
                    )}
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bulkDropdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="fixed inset-0 z-40 print:hidden"
            onClick={() => setBulkDropdown(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default AttendanceTable;
