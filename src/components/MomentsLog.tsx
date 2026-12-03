import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { BondingMoment, ToddlerActivity } from '../types';
import { formatDuration } from '../utils/time';

interface MomentsLogProps {
  moments: BondingMoment[];
  activities: ToddlerActivity[];
  onAddMoment: (moment: Omit<BondingMoment, 'id'>) => void;
  onDeleteMoment: (id: string) => void;
}

const MOOD_LABELS: Record<BondingMoment['mood'], string> = {
  joyful: 'Joyful & Giggly',
  calm: 'Calm & Connected',
  curious: 'Curious & Focused',
  'tired-sweet': 'Sweet & Sleepy',
};

export const MomentsLog: React.FC<MomentsLogProps> = ({
  moments,
  activities,
  onAddMoment,
  onDeleteMoment,
}) => {
  const [activityTitle, setActivityTitle] = useState(activities[0]?.title || '');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [note, setNote] = useState('');
  const [mood, setMood] = useState<BondingMoment['mood']>('joyful');

  const stats = useMemo(() => {
    const totalMinutes = moments.reduce((acc, m) => acc + m.durationMinutes, 0);
    return {
      count: moments.length,
      totalMinutes,
      avgMinutes: moments.length > 0 ? Math.round(totalMinutes / moments.length) : 0,
    };
  }, [moments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    const now = new Date();
    const dayLabel = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });

    const matchedActivity = activities.find((a) => a.title === activityTitle);

    onAddMoment({
      dateISO: now.toISOString().slice(0, 10),
      dayLabel,
      activityTitle: activityTitle.trim() || 'Everyday Connection',
      linkedActivityId: matchedActivity?.id,
      durationMinutes,
      note: note.trim(),
      mood,
    });
    setNote('');
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <div className="text-xs text-slate-500">Logged Bonding Time</div>
            <div className="text-2xl font-semibold font-mono-tabular text-teal-800 mt-1">
              {formatDuration(stats.totalMinutes)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Moments Captured</div>
            <div className="text-2xl font-semibold font-mono-tabular text-slate-900 mt-1">
              {stats.count}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Average Play Pocket</div>
            <div className="text-2xl font-semibold font-mono-tabular text-slate-900 mt-1">
              {stats.avgMinutes}m
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Moment Form */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Log a Bonding Moment</h2>
          <p className="text-xs text-slate-500 mb-4">
            Capture small milestones—new words, shared giggles, or a calm cuddle after a busy study day.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="moment-activity" className="block text-xs font-medium text-slate-700 mb-1">
                Activity or Moment
              </label>
              <select
                id="moment-activity"
                value={activityTitle}
                onChange={(e) => setActivityTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="Everyday Connection">Everyday Connection (Cuddle / Walk / Meal)</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.title}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="moment-duration" className="block text-xs font-medium text-slate-700 mb-1">
                  Minutes Together
                </label>
                <input
                  id="moment-duration"
                  type="number"
                  min={5}
                  max={120}
                  step={5}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 15)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label htmlFor="moment-mood" className="block text-xs font-medium text-slate-700 mb-1">
                  Vibe
                </label>
                <select
                  id="moment-mood"
                  value={mood}
                  onChange={(e) => setMood(e.target.value as BondingMoment['mood'])}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {Object.entries(MOOD_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="moment-note" className="block text-xs font-medium text-slate-700 mb-1">
                What Happened?
              </label>
              <textarea
                id="moment-note"
                rows={3}
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., He learned to say 'yellow' while pouring pom-poms beside me!"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Save Moment
            </button>
          </form>
        </section>

        {/* Journal Feed */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Your Connection Journal</h3>
          </div>

          {moments.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No bonding moments saved yet. Log your first 10-minute win on the left.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {moments.map((m) => (
                <article
                  key={m.id}
                  className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{m.dayLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{m.durationMinutes}m</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-teal-800 font-medium">{MOOD_LABELS[m.mood]}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900">{m.activityTitle}</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">{m.note}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteMoment(m.id)}
                    className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors shrink-0"
                    aria-label="Delete bonding moment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
