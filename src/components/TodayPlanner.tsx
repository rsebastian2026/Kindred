import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BlockCategory,
  BondingMoment,
  DayKey,
  OpenPocket,
  TimeBlock,
  ToddlerActivity,
} from '../types';
import { DAY_FULL_NAMES, DAYS_ORDER, getTodayDayKey } from '../data/defaultSchedule';
import {
  BLOCK_CATEGORY_META,
  formatDuration,
  formatHoursDecimal,
  formatMinutesToTime,
} from '../utils/time';

interface ActiveTimerState {
  title: string;
  linkedActivityId?: string;
  blockId?: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

interface TodayPlannerProps {
  selectedDay: DayKey;
  onSelectDay: (day: DayKey) => void;
  blocks: TimeBlock[];
  activities: ToddlerActivity[];
  openPockets: OpenPocket[];
  onToggleComplete: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onEditBlock: (block: TimeBlock) => void;
  onOpenAddModal: (startMinutes?: number, endMinutes?: number) => void;
  onOpenActivity: (activity: ToddlerActivity) => void;
  onScheduleActivity: (activity: ToddlerActivity, day: DayKey, startMinutes: number) => void;
  activeTimer: ActiveTimerState | null;
  onStartTimer: (title: string, durationMinutes: number, linkedActivityId?: string, blockId?: string) => void;
  onToggleTimerPause: () => void;
  onResetTimer: () => void;
  onCancelTimer: () => void;
  onCompleteTimerAndLog: (note: string, mood: BondingMoment['mood']) => void;
  onApplyTemplate: (day: DayKey, templateId: string) => void;
  onOpenVisuals: () => void;
}

export const TodayPlanner: React.FC<TodayPlannerProps> = ({
  selectedDay,
  onSelectDay,
  blocks,
  activities,
  openPockets,
  onToggleComplete,
  onDeleteBlock,
  onEditBlock,
  onOpenAddModal,
  onOpenActivity,
  onScheduleActivity,
  activeTimer,
  onStartTimer,
  onToggleTimerPause,
  onResetTimer,
  onCancelTimer,
  onCompleteTimerAndLog,
  onApplyTemplate,
  onOpenVisuals,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | BlockCategory>('all');
  const [momentNote, setMomentNote] = useState('');
  const [momentMood, setMomentMood] = useState<BondingMoment['mood']>('joyful');
  const [showLogPrompt, setShowLogPrompt] = useState(false);

  const todayKey = getTodayDayKey();

  const dayBlocks = useMemo(() => {
    return blocks
      .filter((b) => b.day === selectedDay)
      .sort((a, b) => a.startMinutes - b.startMinutes);
  }, [blocks, selectedDay]);

  const filteredBlocks = useMemo(() => {
    if (filterCat === 'all') return dayBlocks;
    return dayBlocks.filter((b) => b.category === filterCat);
  }, [dayBlocks, filterCat]);

  const totals = useMemo(() => {
    const sums: Record<BlockCategory, number> = {
      work: 0,
      study: 0,
      bonding: 0,
      routine: 0,
    };
    for (const b of dayBlocks) {
      sums[b.category] += Math.max(0, b.endMinutes - b.startMinutes);
    }
    const total = sums.work + sums.study + sums.bonding + sums.routine;
    return { sums, total };
  }, [dayBlocks]);

  const pocketSuggestions = useMemo(() => {
    return openPockets.slice(0, 3).map((pocket, index) => {
      const fitting = activities.filter((a) => a.durationMinutes <= pocket.durationMinutes);
      const pool = fitting.length > 0 ? fitting : activities;
      const picked = pool[(index * 3 + pocket.startMinutes) % pool.length];
      return { pocket, activity: picked };
    });
  }, [openPockets, activities]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinishTimer = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteTimerAndLog(
      momentNote.trim() || 'Shared focused screen-free play time together.',
      momentMood
    );
    setMomentNote('');
    setShowLogPrompt(false);
  };

  return (
    <div className="space-y-6">
      {/* Day Selector & Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70 overflow-x-auto">
          {DAYS_ORDER.map((day) => {
            const active = day === selectedDay;
            const isToday = day === todayKey;
            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelectDay(day)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {day}
                {isToday ? ' (Today)' : ''}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/70 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All Blocks' },
              { id: 'bonding', label: 'Bonding' },
              { id: 'work', label: 'Work' },
              { id: 'study', label: 'Study' },
              { id: 'routine', label: 'Routine' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCat(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterCat === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Balance Strip (4-column KPI strip) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {DAY_FULL_NAMES[selectedDay]} Rhythm Balance
            </h2>
            <p className="text-xs text-slate-500">
              {dayBlocks.filter((b) => b.completed).length} of {dayBlocks.length} blocks completed
              <span aria-hidden="true"> · </span>
              {openPockets.length} open {openPockets.length === 1 ? 'pocket' : 'pockets'} for quick play
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-500">
            Total scheduled: {formatDuration(totals.total)}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
          {(['bonding', 'work', 'study', 'routine'] as BlockCategory[]).map((cat) => {
            const meta = BLOCK_CATEGORY_META[cat];
            const mins = totals.sums[cat];
            const count = dayBlocks.filter((b) => b.category === cat).length;
            return (
              <div key={cat} className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className={`w-2 h-2 rounded-xs ${meta.barColor}`} aria-hidden="true" />
                  <span>{meta.label}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-semibold font-mono-tabular text-slate-900">
                    {cat === 'bonding' ? formatDuration(mins) : formatHoursDecimal(mins)}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {count} {count === 1 ? 'block' : 'blocks'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Proportional distribution bar */}
        <div className="pt-3">
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {totals.total > 0 &&
              (['bonding', 'work', 'study', 'routine'] as BlockCategory[]).map((cat) => {
                const pct = (totals.sums[cat] / totals.total) * 100;
                if (pct <= 0) return null;
                return (
                  <div
                    key={cat}
                    style={{ width: `${pct}%` }}
                    className={`${BLOCK_CATEGORY_META[cat].barColor} transition-all duration-200`}
                    title={`${BLOCK_CATEGORY_META[cat].label}: ${formatDuration(totals.sums[cat])}`}
                  />
                );
              })}
          </div>
        </div>
      </section>

      {/* Main Split: Chronological Timeline (8 cols) + Open Pockets & Timer (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Timeline Column */}
        <section className="xl:col-span-8 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              {DAY_FULL_NAMES[selectedDay]} Schedule
            </h3>
            <button
              type="button"
              onClick={() => onOpenAddModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Time Block
            </button>
          </div>

          {filteredBlocks.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                No {filterCat === 'all' ? '' : `${BLOCK_CATEGORY_META[filterCat].shortLabel.toLowerCase()} `}
                blocks scheduled for {DAY_FULL_NAMES[selectedDay]} yet.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAddModal()}
                  className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Add First Time Block
                </button>
                <button
                  type="button"
                  onClick={() => onApplyTemplate(selectedDay, 'work-and-online-class')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  Load Work (10–7) + Class (6–9) Template
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredBlocks.map((block) => {
                const meta = BLOCK_CATEGORY_META[block.category];
                const duration = block.endMinutes - block.startMinutes;
                const linkedAct = block.linkedActivityId
                  ? activities.find((a) => a.id === block.linkedActivityId)
                  : undefined;
                const hasOverlap = dayBlocks.some(
                  (other) =>
                    other.id !== block.id &&
                    other.startMinutes < block.endMinutes &&
                    other.endMinutes > block.startMinutes
                );
                const isVisualBlock =
                  block.title.toLowerCase().includes('visual') ||
                  block.title.toLowerCase().includes('co-view');

                return (
                  <div
                    key={block.id}
                    className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/80 ${
                      block.completed ? 'bg-slate-50/40' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(block.id)}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          block.completed
                            ? 'bg-teal-700 border-teal-700 text-white'
                            : 'border-slate-300 bg-white hover:border-teal-600'
                        }`}
                        aria-label={block.completed ? 'Mark block incomplete' : 'Mark block complete'}
                      >
                        {block.completed && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-mono-tabular font-medium text-slate-700">
                            {formatMinutesToTime(block.startMinutes)} – {formatMinutesToTime(block.endMinutes)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatDuration(duration)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${meta.textColor}`}>{meta.shortLabel}</span>
                          {hasOverlap && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-medium">Overlaps block</span>
                            </>
                          )}
                        </div>

                        <div
                          className={`text-sm font-medium ${
                            block.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {block.title}
                        </div>

                        {block.notes && (
                          <p className="text-xs text-slate-500 line-clamp-1">{block.notes}</p>
                        )}

                        {linkedAct && (
                          <button
                            type="button"
                            onClick={() => onOpenActivity(linkedAct)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 hover:underline pt-0.5"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            View {linkedAct.durationMinutes}m activity steps ({linkedAct.supplies.length} supplies)
                          </button>
                        )}

                        {!linkedAct && isVisualBlock && (
                          <button
                            type="button"
                            onClick={onOpenVisuals}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 hover:underline pt-0.5"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            Open Visual Learning Studio
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:shrink-0 pl-8 sm:pl-0">
                      {block.category === 'bonding' && !block.completed && (
                        <button
                          type="button"
                          onClick={() =>
                            onStartTimer(block.title, duration, block.linkedActivityId, block.id)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          Start Play
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditBlock(block)}
                        className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                        aria-label={`Edit ${block.title}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBlock(block.id)}
                        className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                        aria-label={`Delete ${block.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Utility Panel: Live Bonding Timer + Open Pockets */}
        <aside className="xl:col-span-4 space-y-6">
          {/* Active Bonding Timer */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Play & Connection Timer</h3>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>

            {activeTimer ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-slate-500">Current Session</div>
                  <div className="text-sm font-medium text-slate-900 mt-0.5">{activeTimer.title}</div>
                </div>

                <div className="py-4 px-4 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div className="text-4xl font-semibold font-mono-tabular text-slate-900 tracking-tight">
                    {formatCountdown(activeTimer.remainingSeconds)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {activeTimer.remainingSeconds === 0
                      ? 'Time complete — ready to wrap up'
                      : activeTimer.isRunning
                        ? 'Phone away · Eyes on him'
                        : 'Timer paused'}
                  </div>
                </div>

                {!showLogPrompt ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleTimerPause}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      {activeTimer.isRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Resume
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLogPrompt(true)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Finish & Save
                    </button>
                    <button
                      type="button"
                      onClick={onResetTimer}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                      aria-label="Reset timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFinishTimer} className="space-y-3 pt-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Quick memory note (optional)
                    </label>
                    <textarea
                      rows={2}
                      value={momentNote}
                      onChange={(e) => setMomentNote(e.target.value)}
                      placeholder="e.g., He laughed every time the truck rolled off the ramp."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'joyful', label: 'Joyful' },
                          { id: 'calm', label: 'Calm' },
                          { id: 'curious', label: 'Curious' },
                          { id: 'tired-sweet', label: 'Sweet & Tired' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMomentMood(m.id)}
                          className={`px-2 py-1.5 text-xs rounded-md border transition-colors ${
                            momentMood === m.id
                              ? 'bg-teal-50 border-teal-300 text-teal-800 font-medium'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="flex-1 px-3 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                      >
                        Save Moment
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLogPrompt(false);
                          onCancelTimer();
                        }}
                        className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        Discard
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Even 10 uninterrupted minutes builds deep trust. Launch a quick screen-free timer whenever you have a breather:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { mins: 10, label: '10m Quick' },
                    { mins: 15, label: '15m Focus' },
                    { mins: 20, label: '20m Deep' },
                  ].map((preset) => (
                    <button
                      key={preset.mins}
                      type="button"
                      onClick={() => onStartTimer(`${preset.mins}-Minute Connection Play`, preset.mins)}
                      className="px-2.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Open Pockets Helper */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Open Pockets Today</h3>
                <p className="text-xs text-slate-500">Free gaps between your work & study blocks</p>
              </div>
              <Sparkles className="w-4 h-4 text-teal-700" />
            </div>

            {pocketSuggestions.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Your day is fully booked from 7:00 AM to 10:00 PM. Adjust any block if you need breathing room.
              </p>
            ) : (
              <div className="space-y-3">
                {pocketSuggestions.map(({ pocket, activity }) => (
                  <div
                    key={`${pocket.startMinutes}-${pocket.endMinutes}`}
                    className="rounded-lg border border-slate-200 p-3.5 space-y-2 bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-tabular font-medium text-slate-700">
                        {formatMinutesToTime(pocket.startMinutes)} – {formatMinutesToTime(pocket.endMinutes)}
                      </span>
                      <span className="tabular-nums text-teal-800 font-medium">
                        {formatDuration(pocket.durationMinutes)} open
                      </span>
                    </div>

                    <div className="text-sm font-medium text-slate-900">{activity.title}</div>
                    <div className="text-xs text-slate-500">
                      {activity.durationMinutes}m · {activity.playMode === 'side-by-side' ? 'Side-by-side study' : '1-on-1 play'}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onScheduleActivity(activity, selectedDay, pocket.startMinutes)
                        }
                        className="px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap"
                      >
                        Fill Gap
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenActivity(activity)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200/70 rounded-md transition-colors whitespace-nowrap"
                      >
                        See Steps
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
