import React, { useMemo, useState } from 'react';
import { ArrowRight, Copy } from 'lucide-react';
import { BlockCategory, DayKey, TimeBlock } from '../types';
import { DAY_FULL_NAMES, DAY_TEMPLATES, DAYS_ORDER, getTodayDayKey } from '../data/defaultSchedule';
import { BLOCK_CATEGORY_META, formatDuration, formatHoursDecimal, formatMinutesToTime } from '../utils/time';

interface WeeklyOverviewProps {
  blocks: TimeBlock[];
  onJumpToDay: (day: DayKey) => void;
  onApplyTemplate: (day: DayKey, templateId: string) => void;
  onCopyDayBlocks: (fromDay: DayKey, toDay: DayKey) => void;
}

export const WeeklyOverview: React.FC<WeeklyOverviewProps> = ({
  blocks,
  onJumpToDay,
  onApplyTemplate,
  onCopyDayBlocks,
}) => {
  const [templateTargetDay, setTemplateTargetDay] = useState<DayKey>(getTodayDayKey());
  const [copyFromDay, setCopyFromDay] = useState<DayKey>('Mon');
  const [copyToDay, setCopyToDay] = useState<DayKey>('Tue');
  const [feedback, setFeedback] = useState<string>('');

  const todayKey = getTodayDayKey();

  const weeklyTotals = useMemo(() => {
    const totals: Record<BlockCategory, number> = {
      bonding: 0,
      work: 0,
      study: 0,
      routine: 0,
    };
    for (const b of blocks) {
      totals[b.category] += Math.max(0, b.endMinutes - b.startMinutes);
    }
    return totals;
  }, [blocks]);

  const handleApply = (templateId: string) => {
    onApplyTemplate(templateTargetDay, templateId);
    const tpl = DAY_TEMPLATES.find((t) => t.id === templateId);
    setFeedback(`Applied "${tpl?.name}" to ${DAY_FULL_NAMES[templateTargetDay]}.`);
    setTimeout(() => setFeedback(''), 2600);
  };

  const handleCopy = () => {
    if (copyFromDay === copyToDay) return;
    onCopyDayBlocks(copyFromDay, copyToDay);
    setFeedback(`Copied ${DAY_FULL_NAMES[copyFromDay]} schedule to ${DAY_FULL_NAMES[copyToDay]}.`);
    setTimeout(() => setFeedback(''), 2600);
  };

  return (
    <div className="space-y-6">
      {/* Weekly Balance Summary */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Weekly Time Allocation</h2>
            <p className="text-xs text-slate-500">
              See how your work shifts, study hours, and 2-year-old bonding pockets balance across all 7 days.
            </p>
          </div>
          {feedback && (
            <span className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-3 py-1.5">
              {feedback}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(['bonding', 'work', 'study', 'routine'] as BlockCategory[]).map((cat) => {
            const meta = BLOCK_CATEGORY_META[cat];
            const mins = weeklyTotals[cat];
            return (
              <div key={cat} className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className={`w-2 h-2 rounded-xs ${meta.barColor}`} aria-hidden="true" />
                  <span>Weekly {meta.shortLabel}</span>
                </div>
                <div className="text-2xl font-semibold font-mono-tabular text-slate-900">
                  {formatHoursDecimal(mins)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7-Day Table / Grid */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">7-Day Schedule Overview</h3>
        </div>

        <div className="divide-y divide-slate-100">
          {DAYS_ORDER.map((day) => {
            const dayBlocks = blocks
              .filter((b) => b.day === day)
              .sort((a, b) => a.startMinutes - b.startMinutes);

            const sums: Record<BlockCategory, number> = {
              bonding: 0,
              work: 0,
              study: 0,
              routine: 0,
            };
            for (const b of dayBlocks) {
              sums[b.category] += Math.max(0, b.endMinutes - b.startMinutes);
            }
            const dayTotal = sums.bonding + sums.work + sums.study + sums.routine;
            const bondingBlocks = dayBlocks.filter((b) => b.category === 'bonding');

            return (
              <div
                key={day}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="lg:w-44 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {DAY_FULL_NAMES[day]}
                    </span>
                    {day === todayKey && (
                      <span className="text-xs font-medium text-teal-800">· Today</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                    {dayBlocks.length} blocks · {formatDuration(dayTotal)}
                  </div>
                </div>

                <div className="flex-1 space-y-2 min-w-0">
                  {/* Proportional bar */}
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                    {dayTotal > 0 &&
                      (['bonding', 'work', 'study', 'routine'] as BlockCategory[]).map((cat) => {
                        const pct = (sums[cat] / dayTotal) * 100;
                        if (pct <= 0) return null;
                        return (
                          <div
                            key={cat}
                            style={{ width: `${pct}%` }}
                            className={BLOCK_CATEGORY_META[cat].barColor}
                          />
                        );
                      })}
                  </div>

                  {/* Bonding pockets summary */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="font-mono-tabular">
                      Bonding: <strong className="text-teal-800">{formatDuration(sums.bonding)}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Work: {formatHoursDecimal(sums.work)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Study: {formatHoursDecimal(sums.study)}</span>
                    {bondingBlocks.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate text-slate-500">
                          Play: {bondingBlocks.map((b) => `${b.title} (${formatMinutesToTime(b.startMinutes)})`).join(', ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToDay(day)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
                >
                  Open Day
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reusable Day Templates & Copy Day */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-xl bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Quick Rhythm Templates</h3>
              <p className="text-xs text-slate-500">
                Reset any day with a realistic work, study, and toddler play template.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="template-day" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Apply to:
              </label>
              <select
                id="template-day"
                value={templateTargetDay}
                onChange={(e) => setTemplateTargetDay(e.target.value as DayKey)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {DAY_FULL_NAMES[d]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DAY_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 p-4 space-y-3 bg-slate-50/40"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900">{tpl.name}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApply(tpl.id)}
                  className="w-full px-3 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  Apply to {templateTargetDay}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Duplicate a Day</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Copy a day that worked well onto another weekday.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="copy-from" className="block text-xs font-medium text-slate-600 mb-1">
                Copy From
              </label>
              <select
                id="copy-from"
                value={copyFromDay}
                onChange={(e) => setCopyFromDay(e.target.value as DayKey)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {DAY_FULL_NAMES[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="copy-to" className="block text-xs font-medium text-slate-600 mb-1">
                Paste Into
              </label>
              <select
                id="copy-to"
                value={copyToDay}
                onChange={(e) => setCopyToDay(e.target.value as DayKey)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {DAY_FULL_NAMES[d]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={copyFromDay === copyToDay}
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Schedule
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
