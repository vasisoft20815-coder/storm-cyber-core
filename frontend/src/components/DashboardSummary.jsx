import * as Icons from 'lucide-react';

const STAT_CONFIG = [
  {
    key: 'totalStudents',
    label: 'Total Students',
    iconName: 'Users',
    accent: 'text-indigo-300',
    bg: 'bg-indigo-500/20',
  },
  {
    key: 'totalWorkingDays',
    label: 'Working Days',
    iconName: 'CalendarDays',
    accent: 'text-blue-300',
    bg: 'bg-blue-500/20',
  },
  {
    key: 'avgAttendance',
    label: 'Avg Attendance',
    iconName: 'TrendingUp',
    accent: 'text-emerald-300',
    bg: 'bg-emerald-500/20',
    format: (v) => `${v}%`,
  },
  {
    key: 'presentToday',
    label: 'Present Today',
    iconName: 'UserCheck',
    accent: 'text-sky-300',
    bg: 'bg-sky-500/20',
  },
  {
    key: 'absentToday',
    label: 'Absent Today',
    iconName: 'UserX',
    accent: 'text-rose-300',
    bg: 'bg-rose-500/20',
  },
  {
    key: 'holidaysCount',
    label: 'Holidays',
    iconName: 'Palmtree',
    accent: 'text-amber-300',
    bg: 'bg-amber-500/20',
  },
];

export default function DashboardSummary({ summary_stats }) {
  const stats = summary_stats || {
    totalStudents: 0,
    totalWorkingDays: 0,
    avgAttendance: 0,
    presentToday: 0,
    absentToday: 0,
    holidaysCount: 0,
  };

  return (
    <div className="print:hidden w-full">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
        {STAT_CONFIG.map((config) => {
          const IconComponent = Icons?.[config.iconName] || Icons.HelpCircle;
          const rawValue = stats[config.key] ?? 0;
          const displayValue = config.format ? config.format(rawValue) : rawValue;

          return (
            <div
              key={config.key}
              className="relative flex flex-col justify-between gap-3 rounded-2xl bg-indigo-800/80 px-4 py-4 shadow-lg shadow-indigo-950/40 border border-indigo-700/40 backdrop-blur-sm overflow-hidden group transition-all duration-200 hover:bg-indigo-700/90 hover:shadow-indigo-900/60 hover:shadow-xl hover:-translate-y-0.5"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
              <div className={`w-8 h-8 flex items-center justify-center rounded-xl ${config.bg} transition-transform duration-200 group-hover:scale-110`}>
                <IconComponent
                  size={16}
                  strokeWidth={2}
                  className={config.accent}
                  aria-hidden="true"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-2xl font-bold text-white leading-none tracking-tight font-inter">
                  {displayValue}
                </span>
                <span className="text-xs font-medium text-indigo-300/80 leading-snug font-inter">
                  {config.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
