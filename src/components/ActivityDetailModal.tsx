import React, { useEffect, useState } from 'react';
import { CalendarPlus, Check, Heart, Play, X } from 'lucide-react';
import { DayKey, OpenPocket, ToddlerActivity } from '../types';
import { DAY_FULL_NAMES, DAYS_ORDER } from '../data/defaultSchedule';
import { formatMinutesToTime, formatTimeInput, parseTimeInput } from '../utils/time';

interface ActivityDetailModalProps {
  activity: ToddlerActivity | null;
  onClose: () => void;
  selectedDay: DayKey;
  openPockets: OpenPocket[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onScheduleActivity: (activity: ToddlerActivity, day: DayKey, startMinutes: number) => void;
  onStartTimer: (activity: ToddlerActivity) => void;
}

export const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  activity,
  onClose,
  selectedDay,
  openPockets,
  isFavorite,
  onToggleFavorite,
  onScheduleActivity,
  onStartTimer,
}) => {
  const [checkedSupplies, setCheckedSupplies] = useState<Record<number, boolean>>({});
  const [scheduleDay, setScheduleDay] = useState<DayKey>(selectedDay);
  const [scheduleStartStr, setScheduleStartStr] = useState('17:30');
  const [scheduledToast, setScheduledToast] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!activity) return;
    setCheckedSupplies({});
    setScheduleDay(selectedDay);
    setScheduledToast(false);
    setImgError(false);

    const bestPocket =
      openPockets.find((p) => p.durationMinutes >= activity.durationMinutes) || openPockets[0];
    if (bestPocket) {
      setScheduleStartStr(formatTimeInput(bestPocket.startMinutes));
    } else {
      setScheduleStartStr('17:30');
    }
  }, [activity, selectedDay, openPockets]);

  if (!activity) return null;

  const toggleSupply = (idx: number) => {
    setCheckedSupplies((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSchedule = () => {
    const startMins = parseTimeInput(scheduleStartStr);
    onScheduleActivity(activity, scheduleDay, startMins);
    setScheduledToast(true);
    setTimeout(() => {
      setScheduledToast(false);
    }, 2400);
  };

  const energyLabel =
    activity.energyLevel === 'low'
      ? 'Low mom energy'
      : activity.energyLevel === 'moderate'
        ? 'Moderate energy'
        : 'Active play';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span className="font-medium text-teal-800">{activity.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activity.durationMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span>{activity.playMode === 'side-by-side' ? 'Side-by-side while you study' : '1-on-1 connection'}</span>
              <span aria-hidden="true">·</span>
              <span>{energyLabel}</span>
            </div>
            <h2 id="activity-modal-title" className="text-xl font-semibold text-slate-900">
              {activity.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(activity.id)}
              className={`p-2 rounded-lg border transition-colors ${
                isFavorite
                  ? 'bg-teal-50 border-teal-200 text-teal-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
              }`}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Close activity guide"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {activity.imageUrl && !imgError ? (
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9]">
              <img
                src={activity.imageUrl}
                alt={activity.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : activity.imageUrl ? (
            <div className="rounded-lg border border-slate-200 bg-gradient-to-br from-slate-100 to-teal-50/60 aspect-[16/9] flex flex-col items-center justify-center p-6 text-center">
              <div className="text-xs font-medium text-teal-800">{activity.category}</div>
              <div className="text-base font-semibold text-slate-800 mt-1">{activity.title}</div>
            </div>
          ) : null}

          <p className="text-sm leading-relaxed text-slate-700">{activity.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Household Supplies ({activity.prepMinutes}m prep)
              </h3>
              <ul className="space-y-2">
                {activity.supplies.map((item, idx) => {
                  const isChecked = !!checkedSupplies[idx];
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => toggleSupply(idx)}
                        className="w-full flex items-start gap-2.5 text-left text-sm text-slate-700 hover:text-slate-900 py-1"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </span>
                        <span className={isChecked ? 'line-through text-slate-400' : ''}>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Simple Play Steps</h3>
              <ol className="space-y-2.5 text-sm text-slate-700">
                {activity.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5 shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500">What to Say Together</div>
            <p className="text-sm font-medium text-slate-900">{activity.connectionPrompt}</p>
            <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-600">
              <span className="font-medium text-slate-700">Why 2-year-olds love this: </span>
              {activity.whyHeLovesIt}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="schedule-day-select" className="block text-xs font-medium text-slate-600 mb-1">
                    Schedule Day
                  </label>
                  <select
                    id="schedule-day-select"
                    value={scheduleDay}
                    onChange={(e) => setScheduleDay(e.target.value as DayKey)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {DAYS_ORDER.map((d) => (
                      <option key={d} value={d}>
                        {DAY_FULL_NAMES[d]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="schedule-time-input" className="block text-xs font-medium text-slate-600 mb-1">
                    Start Time
                  </label>
                  <input
                    id="schedule-time-input"
                    type="time"
                    value={scheduleStartStr}
                    onChange={(e) => setScheduleStartStr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSchedule}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <CalendarPlus className="w-4 h-4" />
                  {scheduledToast ? `Added for ${formatMinutesToTime(parseTimeInput(scheduleStartStr))}` : 'Add to Schedule'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onStartTimer(activity);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  Play Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
