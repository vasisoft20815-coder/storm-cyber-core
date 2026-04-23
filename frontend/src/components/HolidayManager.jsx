import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const HOLIDAY_TYPES = [
  { value: 'GH', label: 'Gazetted Holiday', color: 'bg-rose-100 text-rose-700 border-rose-200' },
  { value: 'OH', label: 'Optional Holiday', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'WH', label: 'Weekend Holiday', color: 'bg-sky-100 text-sky-700 border-sky-200' },
];

const TYPE_BORDER = {
  GH: 'border-l-rose-400',
  OH: 'border-l-amber-400',
  WH: 'border-l-sky-400',
};

const TYPE_DOT = {
  GH: 'bg-rose-400',
  OH: 'bg-amber-400',
  WH: 'bg-sky-400',
};

const EMPTY_FORM = { date: '', type: 'GH', reason: '' };

function HolidayTypeTag({ type }) {
  const found = HOLIDAY_TYPES.find((t) => t.value === type);
  if (!found) return null;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${found.color}`}>
      {found.value}
    </span>
  );
}

function HolidayModal({ isOpen, editTarget, holidays, onClose, onSave }) {
  const [form, setForm] = useState(editTarget ? { ...editTarget } : { ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.date) errs.date = 'Date is required.';
    if (!form.reason.trim()) errs.reason = 'Reason is required.';
    const duplicate = holidays.find(
      (h) => h.date === form.date && (!editTarget || h.id !== editTarget.id)
    );
    if (duplicate) errs.date = 'A holiday already exists on this date.';
    return errs;
  }, [form, holidays, editTarget]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    await new Promise((res) => setTimeout(res, 400));
    onSave(form);
    setSaving(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl shadow-indigo-900/10 border border-gray-100 overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="px-8 pt-8 pb-2 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 font-inter tracking-tight">
                  {editTarget ? 'Edit Holiday' : 'Add Holiday'}
                </h2>
                <p className="text-sm text-gray-400 mt-0.5 font-inter">Fill in the details below</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200"
                aria-label="Close modal"
              >
                <Icons.X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 font-inter">
                  Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => handleChange('date', e.currentTarget.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm font-inter text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200 ${
                    errors.date ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                  }`}
                />
                {errors.date && (
                  <p className="mt-1.5 text-xs text-rose-500 font-inter">{errors.date}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 font-inter">
                  Holiday Type
                </label>
                <div className="relative">
                  <select
                    value={form.type}
                    onChange={(e) => handleChange('type', e.currentTarget.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 rounded-xl border border-gray-200 text-sm font-inter text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200 cursor-pointer"
                  >
                    {HOLIDAY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.value} — {t.label}
                      </option>
                    ))}
                  </select>
                  <Icons.ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 font-inter">
                  Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Republic Day"
                  value={form.reason}
                  onChange={(e) => handleChange('reason', e.currentTarget.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm font-inter text-gray-800 bg-gray-50 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all duration-200 ${
                    errors.reason ? 'border-rose-300 bg-rose-50' : 'border-gray-200'
                  }`}
                />
                {errors.reason && (
                  <p className="mt-1.5 text-xs text-rose-500 font-inter">{errors.reason}</p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 px-6 rounded-xl border border-gray-200 text-sm font-semibold font-inter text-gray-600 bg-white hover:bg-gray-50 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 px-6 rounded-xl bg-indigo-600 text-white text-sm font-semibold font-inter hover:bg-indigo-700 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
                >
                  {saving ? (
                    <>
                      <Icons.Loader2 size={15} className="animate-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Icons.Check size={15} />
                      {editTarget ? 'Update' : 'Add Holiday'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function HolidayManager({ holidays, onAdd, onEdit, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const sortedHolidays = [...(holidays || [])].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const handleOpenAdd = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (holiday) => {
    setEditTarget(holiday);
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    setEditTarget(null);
  };

  const handleSave = (form) => {
    if (editTarget) {
      onEdit({ ...editTarget, ...form });
    } else {
      onAdd({ ...form, id: crypto.randomUUID() });
    }
    handleClose();
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    await new Promise((res) => setTimeout(res, 250));
    onDelete(id);
    setDeletingId(null);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <>
      <div className="print:hidden w-full">
        <div className="bg-white/80 backdrop-blur-md border border-gray-100 border-l-4 border-l-orange-400 rounded-2xl shadow-sm shadow-indigo-900/5 overflow-hidden">
          <div className="px-6 pt-6 pb-4 flex items-center justify-between gap-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-orange-50 border border-orange-100">
                <Icons.CalendarDays size={18} className="text-orange-500" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 font-inter tracking-tight">Holiday Manager</h3>
                <p className="text-xs text-gray-400 font-inter">
                  {sortedHolidays.length} holiday{sortedHolidays.length !== 1 ? 's' : ''} configured
                </p>
              </div>
            </div>
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold font-inter shadow-sm shadow-orange-200 active:scale-[0.97] transition-all duration-200"
              aria-label="Add holiday"
            >
              <Icons.Plus size={14} />
              Add Holiday
            </button>
          </div>

          <div className="px-4 py-3">
            {sortedHolidays.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-8 gap-2"
              >
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
                  <Icons.CalendarOff size={20} className="text-gray-300" />
                </div>
                <p className="text-xs text-gray-400 font-inter">No holidays added yet</p>
                <button
                  onClick={handleOpenAdd}
                  className="mt-1 text-xs font-semibold font-inter text-indigo-500 hover:text-indigo-700 transition-colors duration-200 underline underline-offset-2"
                >
                  Add your first holiday
                </button>
              </motion.div>
            ) : (
              <ul className="space-y-1.5" role="list">
                <AnimatePresence initial={false}>
                  {sortedHolidays.map((holiday) => (
                    <motion.li
                      key={holiday.id}
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: deletingId === holiday.id ? 0.4 : 1, y: 0 }}
                      exit={{ opacity: 0, x: 16, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors duration-150 border border-transparent hover:border-gray-100 ${
                        TYPE_BORDER[holiday.type] ? `border-l-2 ${TYPE_BORDER[holiday.type]}` : ''
                      }`}
                      role="listitem"
                    >
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${TYPE_DOT[holiday.type] || 'bg-gray-300'}`} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-gray-700 font-inter truncate">
                            {holiday.reason || '—'}
                          </span>
                          <HolidayTypeTag type={holiday.type} />
                        </div>
                        <p className="text-xs text-gray-400 font-inter mt-0.5">
                          {formatDate(holiday.date)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <button
                          onClick={() => handleOpenEdit(holiday)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-150"
                          aria-label={`Edit ${holiday.reason}`}
                        >
                          <Icons.Pencil size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(holiday.id)}
                          disabled={deletingId === holiday.id}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-all duration-150 disabled:cursor-not-allowed"
                          aria-label={`Delete ${holiday.reason}`}
                        >
                          {deletingId === holiday.id ? (
                            <Icons.Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Icons.Trash2 size={13} />
                          )}
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>

          {sortedHolidays.length > 0 && (
            <div className="px-6 py-3 border-t border-gray-50 flex items-center gap-4">
              {HOLIDAY_TYPES.map((t) => {
                const count = sortedHolidays.filter((h) => h.type === t.value).length;
                return (
                  <div key={t.value} className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${TYPE_DOT[t.value]}`} />
                    <span className="text-xs text-gray-400 font-inter">
                      {t.value}: <span className="font-semibold text-gray-600">{count}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <HolidayModal
        isOpen={modalOpen}
        editTarget={editTarget}
        holidays={holidays || []}
        onClose={handleClose}
        onSave={handleSave}
      />
    </>
  );
}

export default HolidayManager;
