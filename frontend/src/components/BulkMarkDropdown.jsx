import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

export default function BulkMarkDropdown({ isOpen, onBulkMark, onClose }) {
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const options = [
    {
      id: 'present',
      label: 'All Present',
      description: 'Mark everyone as present',
      icon: 'CheckCircle',
      value: 'present',
      colorClass: 'text-emerald-600',
      bgHoverClass: 'hover:bg-emerald-50',
      dotClass: 'bg-emerald-500',
    },
    {
      id: 'absent',
      label: 'All Absent',
      description: 'Mark everyone as absent',
      icon: 'XCircle',
      value: 'absent',
      colorClass: 'text-rose-500',
      bgHoverClass: 'hover:bg-rose-50',
      dotClass: 'bg-rose-500',
    },
    {
      id: 'clear',
      label: 'Clear All',
      description: 'Remove all marks for this date',
      icon: 'RotateCcw',
      value: 'clear',
      colorClass: 'text-slate-500',
      bgHoverClass: 'hover:bg-slate-50',
      dotClass: 'bg-slate-400',
    },
  ];

  function handleOptionClick(value) {
    onBulkMark(value);
    onClose();
  }

  const containerVariants = {
    hidden: {
      opacity: 0,
      y: 6,
      scale: 0.97,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.18,
        ease: 'easeOut',
        staggerChildren: 0.04,
      },
    },
    exit: {
      opacity: 0,
      y: 4,
      scale: 0.97,
      transition: {
        duration: 0.13,
        ease: 'easeIn',
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -4 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.15, ease: 'easeOut' },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="menu"
          aria-label="Bulk attendance actions"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56"
        >
          <div className="rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_8px_32px_rgba(79,70,229,0.13),0_2px_8px_rgba(0,0,0,0.07)] overflow-hidden">
            <div className="px-4 pt-3 pb-2 border-b border-slate-100">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 font-inter">
                Bulk Mark
              </p>
            </div>

            <div className="p-1.5 flex flex-col gap-0.5">
              {options.map((option) => {
                const IconComponent = Icons[option.icon] || Icons.HelpCircle;

                return (
                  <motion.button
                    key={option.id}
                    variants={itemVariants}
                    role="menuitem"
                    aria-label={option.label}
                    onClick={() => handleOptionClick(option.value)}
                    className={`group w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-150 cursor-pointer text-left ${option.bgHoverClass} hover:shadow-[0_2px_12px_rgba(79,70,229,0.08)] active:scale-[0.98]`}
                  >
                    <div
                      className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-xl bg-white shadow-sm border border-slate-100/80 transition-transform duration-150 group-hover:scale-105 ${option.colorClass}`}
                    >
                      <IconComponent size={15} strokeWidth={2} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold font-inter leading-tight ${option.colorClass}`}>
                        {option.label}
                      </p>
                      <p className="text-[10px] text-slate-400 font-inter leading-tight mt-0.5 truncate">
                        {option.description}
                      </p>
                    </div>

                    <div
                      className={`flex-shrink-0 w-1.5 h-1.5 rounded-full ${option.dotClass} opacity-0 group-hover:opacity-100 transition-opacity duration-150`}
                    />
                  </motion.button>
                );
              })}
            </div>

            <div className="px-4 py-2 border-t border-slate-100 flex items-center gap-1.5">
              <Icons.Info size={10} className="text-slate-300" />
              <p className="text-[9px] text-slate-300 font-inter tracking-wide">
                Affects all students in this column
              </p>
            </div>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 bg-white border-r border-b border-slate-200/80 rotate-45 shadow-[2px_2px_4px_rgba(0,0,0,0.04)]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
