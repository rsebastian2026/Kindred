import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BlockCategory, DayKey, TimeBlock, ToddlerActivity } from '../types';
import { DAY_FULL_NAMES, DAYS_ORDER } from '../data/defaultSchedule';
import { BLOCK_CATEGORY_META, formatTimeInput, parseTimeInput } from '../utils/time';

interface TimeBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (block: Omit<TimeBlock, 'id'>, existingId?: string) => void;
  defaultDay: DayKey;
  editingBlock?: TimeBlock | null;
  presetStartMinutes?: number;
  presetEndMinutes?: number;
  activities: ToddlerActivity[];
}

export const TimeBlockModal: React.FC<TimeBlockModalProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultDay,
  editingBlock,
  presetStartMinutes,
  presetEndMinutes,
  activities,
}) => {
  const [day, setDay] = useState<DayKey>(defaultDay);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BlockCategory>('bonding');
  const [startStr, setStartStr] = useState('17:00');
  const [endStr, setEndStr] = useState('17:20');
  const [linkedActivityId, setLinkedActivityId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingBlock) {
      setDay(editingBlock.day);
      setTitle(editingBlock.title);
      setCategory(editingBlock.category);
      setStartStr(formatTimeInput(editingBlock.startMinutes));
      setEndStr(formatTimeInput(editingBlock.endMinutes));
      setLinkedActivityId(editingBlock.linkedActivityId || '');
      setNotes(editingBlock.notes || '');
    } else {
      setDay(defaultDay);
      setTitle('');
      setCategory('bonding');
      setStartStr(formatTimeInput(presetStartMinutes ?? 1020));
      setEndStr(formatTimeInput(presetEndMinutes ?? 1040));
      setLinkedActivityId('');
      setNotes('');
    }
  }, [isOpen, editingBlock, defaultDay, presetStartMinutes, presetEndMinutes]);

  if (!isOpen) return null;

  const handleActivitySelect = (activityId: string) => {
    setLinkedActivityId(activityId);
    if (!activityId) return;
    const found = activities.find((a) => a.id === activityId);
    if (found) {
      if (!title.trim()) {
        setTitle(found.title);
      }
      const startMins = parseTimeInput(startStr);
      setEndStr(formatTimeInput(Math.min(startMins + found.durationMinutes, 1410)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startMinutes = parseTimeInput(startStr);
    const endMinutes = parseTimeInput(endStr);

    if (!title.trim()) {
      setError('Please enter a name for this time block.');
      return;
    }
    if (endMinutes <= startMinutes) {
      setError('End time must be after start time.');
      return;
    }

    onSave(
      {
        day,
        title: title.trim(),
        category,
        startMinutes,
        endMinutes,
        completed: editingBlock ? editingBlock.completed : false,
        notes: notes.trim() || undefined,
        linkedActivityId: category === 'bonding' && linkedActivityId ? linkedActivityId : undefined,
      },
      editingBlock?.id
    );
    onClose();
  };

  const categories: BlockCategory[] = ['bonding', 'work', 'study', 'routine'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="time-block-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="time-block-modal-title" className="text-lg font-semibold text-slate-900">
            {editingBlock ? 'Edit Time Block' : 'Add Time Block'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Block Type</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const meta = BLOCK_CATEGORY_META[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2.5 text-sm font-medium rounded-lg border text-left transition-colors whitespace-nowrap ${
                      active
                        ? `${meta.surfaceBg} ${meta.textColor} ${meta.borderColor} ring-1 ring-inset ring-current/20`
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {category === 'bonding' && (
            <div>
              <label htmlFor="linked-activity" className="block text-sm font-medium text-slate-700 mb-1.5">
                Pair with a 2-Year-Old Activity (optional)
              </label>
              <select
                id="linked-activity"
                value={linkedActivityId}
                onChange={(e) => handleActivitySelect(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              >
                <option value="">Custom bonding moment</option>
                {activities.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.title} ({act.durationMinutes}m · {act.playMode === 'side-by-side' ? 'Side-by-Side' : '1-on-1'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="block-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Title
            </label>
            <input
              id="block-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                category === 'bonding'
                  ? 'e.g., Cardboard Car Ramp before dinner'
                  : category === 'study'
                    ? 'e.g., Psychology reading & quiz prep'
                    : category === 'work'
                      ? 'e.g., Morning work shift'
                      : 'e.g., Dinner, bath & pajamas'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="block-day" className="block text-sm font-medium text-slate-700 mb-1.5">
                Day
              </label>
              <select
                id="block-day"
                value={day}
                onChange={(e) => setDay(e.target.value as DayKey)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {DAY_FULL_NAMES[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="block-start" className="block text-sm font-medium text-slate-700 mb-1.5">
                Start
              </label>
              <input
                id="block-start"
                type="time"
                value={startStr}
                onChange={(e) => setStartStr(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="block-end" className="block text-sm font-medium text-slate-700 mb-1.5">
                End
              </label>
              <input
                id="block-end"
                type="time"
                value={endStr}
                onChange={(e) => setEndStr(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="block-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
              Notes or Prep Reminder (optional)
            </label>
            <textarea
              id="block-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any small reminder to keep things smooth..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
            >
              {editingBlock ? 'Save Changes' : 'Save Block'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
