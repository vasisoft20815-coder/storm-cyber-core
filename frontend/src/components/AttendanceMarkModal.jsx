import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const STATUS_OPTIONS = [
  {
    key: 'present',
    label: 'Present',
    bg: 'bg-emerald-500',
    hover: 'hover:bg-emerald-600',
    ring: 'ring-emerald-300',
    text: 'text-white',
    icon: 'CheckCircle',
  },
  {
    key: 'absent',
    label: 'Absent',
    bg: 'bg-rose-500',
    hover: 'hover:bg-rose-600',
    ring: 'ring-rose-300',
    text: 'text-white',
    icon: 'XCircle',
  },
  {
    key: 'holiday',
    label: 'Holiday',
    bg: 'bg-amber-500',
    hover: 'hover:bg-amber-600',
    ring: 'ring-amber-300',
    text: 'text-white',
    icon: 'Umbrella',
  },
  {
    key: 'weekend',
    label: 'Weekend',
    bg: 'bg-violet-500',
    hover: 'hover:bg-violet-600',
    ring: 'ring-violet-300',
    text: 'text-white',
    icon: 'Coffee',
  },
];

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.88, y: 24 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 340, damping: 28 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 16,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
};

const buttonVariants = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.06, y: -4, transition: { type: 'spring', stiffness: 400, damping: 15 } },
  tap: { scale: 0.96, y: 0 },
};

function AttendanceMarkModal({ selected_date, selected_student, onSelect }) {
  const isOpen = Boolean(selected_date && selected_student);

  const CloseIcon = Icons?.['X'] || Icons.HelpCircle;

  const formattedDate = selected_date
    ? new Date(selected_date).toLocaleDateString('en-GB', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const handleSelect = (statusKey) => {
    if (onSelect) {
      onSelect(statusKey);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.currentTarget === e.target) {
      if (onSelect) onSelect(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="attendance-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={handleBackdropClick}
          aria-modal="true"
          role="dialog"
          aria-label="Mark attendance status"
        >
          <motion.div
            key="attendance-modal"
            className="relative w-full max-w-md mx-4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl shadow-indigo-200/60 border border-white/60 p-8"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-50/60 via-white/40 to-blue-50/40 pointer-events-none" />

            <motion.button
              className="absolute top-4 right-4 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-700 transition-colors duration-150"
              onClick={() => onSelect && onSelect(null)}
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Close modal"
              transition={{ duration: 0.18 }}
            >
              <CloseIcon size={16} strokeWidth={2.5} />
            </motion.button>

            <div className="relative z-10 space-y-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100">
                    {(() => {
                      const CalIcon = Icons?.['CalendarDays'] || Icons.HelpCircle;
                      return <CalIcon size={14} className="text-indigo-600" strokeWidth={2} />;
                    })()}
                  </span>
                  <p className="text-xs font-semibold tracking-widest uppercase text-indigo-500 font-inter">
                    Mark Attendance
                  </p>
                </div>

                <h2 className="text-xl font-bold text-slate-800 font-inter leading-snug pt-1">
                  {selected_student}
                </h2>
                <p className="text-sm text-slate-500 font-inter">{formattedDate}</p>
              </div>

              <div className="h-px bg-gradient-to-r from-indigo-100 via-slate-200 to-transparent" />

              <div className="grid grid-cols-2 gap-3">
                {STATUS_OPTIONS.map((option) => {
                  const IconComponent = Icons?.[option.icon] || Icons.HelpCircle;
                  return (
                    <motion.button
                      key={option.key}
                      className={`flex items-center justify-center gap-2.5 py-4 px-5 rounded-2xl font-semibold text-sm font-inter tracking-wide ${option.bg} ${option.hover} ${option.text} ring-2 ring-offset-2 ring-transparent hover:${option.ring} transition-all duration-200 shadow-sm`}
                      variants={buttonVariants}
                      initial="rest"
                      whileHover="hover"
                      whileTap="tap"
                      onClick={() => handleSelect(option.key)}
                      aria-label={`Mark as ${option.label}`}
                    >
                      <IconComponent size={17} strokeWidth={2.2} />
                      <span>{option.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <p className="text-center text-xs text-slate-400 font-inter">
                Select a status to update the register.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AttendanceMarkModal;
