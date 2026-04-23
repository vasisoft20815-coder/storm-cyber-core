import { useState, useEffect, useCallback } from 'react';
import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function HeaderSection({
  month,
  year,
  institution_name: initialInstitution = 'Springfield Academy of Excellence',
  standard: initialStandard = 'X',
  section: initialSection = 'A',
  total_working_days = 26,
}) {
  const [institution, setInstitution] = useState(initialInstitution);
  const [standard, setStandard] = useState(initialStandard);
  const [section, setSection] = useState(initialSection);
  const [isPrint, setIsPrint] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const resolvedMonth = month ?? MONTHS[new Date().getMonth()];
  const resolvedYear = year ?? new Date().getFullYear();

  useEffect(() => {
    const mq = window.matchMedia('print');
    const handler = (e) => setIsPrint(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleInstitutionChange = useCallback((e) => {
    setInstitution(e.currentTarget.value);
  }, []);

  const handleStandardChange = useCallback((e) => {
    setStandard(e.currentTarget.value);
  }, []);

  const handleSectionChange = useCallback((e) => {
    setSection(e.currentTarget.value);
  }, []);

  const inputBaseClass = [
    'bg-transparent text-white placeholder-indigo-300 outline-none',
    'border-b-2 border-indigo-400/50 transition-all duration-200',
    'focus:border-indigo-300 hover:border-indigo-300',
    'font-inter text-sm font-semibold tracking-wide',
    'pb-0.5 min-w-0',
  ].join(' ');

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="sticky top-0 z-40 w-full print:static print:shadow-none"
      role="banner"
    >
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-800 shadow-lg shadow-indigo-900/40">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-8 -left-8 w-64 h-64 rounded-full bg-indigo-400 blur-3xl" />
          <div className="absolute -bottom-12 right-24 w-80 h-48 rounded-full bg-blue-400 blur-3xl" />
          <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-indigo-300/30 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-8 px-8 py-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/30 border border-indigo-400/40">
                {Icons.BookOpen && <Icons.BookOpen size={13} className="text-indigo-200" strokeWidth={2} />}
              </span>
              <span className="text-indigo-300 text-xs font-inter font-medium tracking-widest uppercase">
                attendance-register-ignite
              </span>
            </div>

            <h1 className="font-inter font-bold text-white tracking-tight leading-tight text-xl lg:text-2xl">
              REGISTER OF ATTENDANCE FOR MONTH OF:
              <span className="ml-2 text-indigo-200 font-extrabold">
                {resolvedMonth.toUpperCase()} {resolvedYear}
              </span>
            </h1>

            {isPrint ? (
              <p className="text-indigo-200 text-sm font-inter font-semibold mt-0.5">
                {institution}
              </p>
            ) : (
              <div className="flex items-center gap-1.5 mt-1">
                <Icons.Building2
                  size={13}
                  className="text-indigo-300 shrink-0"
                  strokeWidth={2}
                />
                <input
                  type="text"
                  value={institution}
                  onChange={handleInstitutionChange}
                  onFocus={() => setFocusedField('institution')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Institution Name"
                  aria-label="Institution Name"
                  className={`${inputBaseClass} w-72 text-base`}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 lg:gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-6">
                <div className="flex flex-col gap-0.5">
                  <label className="text-indigo-300 text-xs font-inter font-medium tracking-widest uppercase">
                    Standard
                  </label>
                  {isPrint ? (
                    <span className="text-white font-inter font-semibold text-sm">{standard}</span>
                  ) : (
                    <input
                      type="text"
                      value={standard}
                      onChange={handleStandardChange}
                      onFocus={() => setFocusedField('standard')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="e.g. X"
                      aria-label="Standard"
                      maxLength={10}
                      className={`${inputBaseClass} w-20 text-sm text-center`}
                    />
                  )}
                </div>

                <div className="w-px h-8 bg-indigo-600/50" />

                <div className="flex flex-col gap-0.5">
                  <label className="text-indigo-300 text-xs font-inter font-medium tracking-widest uppercase">
                    Section
                  </label>
                  {isPrint ? (
                    <span className="text-white font-inter font-semibold text-sm">{section}</span>
                  ) : (
                    <input
                      type="text"
                      value={section}
                      onChange={handleSectionChange}
                      onFocus={() => setFocusedField('section')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="e.g. A"
                      aria-label="Section"
                      maxLength={6}
                      className={`${inputBaseClass} w-16 text-sm text-center`}
                    />
                  )}
                </div>

                <div className="w-px h-8 bg-indigo-600/50" />

                <div className="flex flex-col gap-0.5">
                  <span className="text-indigo-300 text-xs font-inter font-medium tracking-widest uppercase">
                    Working Days
                  </span>
                  <motion.span
                    key={total_working_days}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="text-white font-inter font-extrabold text-2xl leading-none tracking-tight text-center"
                    aria-label={`Total working days: ${total_working_days}`}
                  >
                    <span className="text-indigo-200">{total_working_days}</span>
                  </motion.span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              <motion.a
                href="#attendance-table"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-100 text-xs font-inter font-semibold tracking-wide hover:bg-indigo-400/30 hover:border-indigo-300/50 transition-colors duration-200"
                aria-label="Navigate to attendance table"
              >
                {Icons.TableProperties && <Icons.TableProperties size={13} strokeWidth={2} />}
                View Register
              </motion.a>

              <motion.button
                onClick={() => window.print()}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-inter font-semibold tracking-wide hover:bg-white/20 hover:border-white/30 transition-colors duration-200"
                aria-label="Print attendance register"
              >
                {Icons.Printer && <Icons.Printer size={13} strokeWidth={2} />}
                Print
              </motion.button>
            </div>
          </div>
        </div>

        <div className="relative z-10 h-px bg-gradient-to-r from-indigo-600/0 via-indigo-400/50 to-blue-600/0" />

        {focusedField && (
          <motion.div
            key={focusedField}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-300 to-transparent"
          />
        )}
      </div>
    </motion.header>
  );
}
