import { BlockCategory, OpenPocket, TimeBlock } from '../types';

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(clamped / 60);
  const mins = clamped % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function formatTimeInput(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, '0');
  const mins = (totalMinutes % 60).toString().padStart(2, '0');
  return `${hours24}:${mins}`;
}

export function parseTimeInput(value: string): number {
  const [h, m] = value.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 540;
  return h * 60 + m;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatHoursDecimal(minutes: number): string {
  const hrs = minutes / 60;
  return hrs % 1 === 0 ? `${hrs.toFixed(0)}h` : `${hrs.toFixed(1)}h`;
}

export function findOpenPockets(blocks: TimeBlock[], windowStart = 390, windowEnd = 1320): OpenPocket[] {
  const sorted = [...blocks].sort((a, b) => a.startMinutes - b.startMinutes);
  const pockets: OpenPocket[] = [];
  let cursor = windowStart;

  for (const block of sorted) {
    if (block.startMinutes > cursor) {
      const gap = block.startMinutes - cursor;
      if (gap >= 10) {
        pockets.push({
          startMinutes: cursor,
          endMinutes: block.startMinutes,
          durationMinutes: gap,
        });
      }
    }
    if (block.endMinutes > cursor) {
      cursor = block.endMinutes;
    }
  }

  if (windowEnd > cursor) {
    const tail = windowEnd - cursor;
    if (tail >= 15) {
      pockets.push({
        startMinutes: cursor,
        endMinutes: windowEnd,
        durationMinutes: tail,
      });
    }
  }

  return pockets;
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id.length >= 6 ? id : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return parts[embedIdx + 1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

export const BLOCK_CATEGORY_META: Record<
  BlockCategory,
  {
    label: string;
    shortLabel: string;
    dotColor: string;
    barColor: string;
    surfaceBg: string;
    textColor: string;
    borderColor: string;
  }
> = {
  bonding: {
    label: 'Mom & Son Bonding',
    shortLabel: 'Bonding',
    dotColor: 'bg-teal-700',
    barColor: 'bg-teal-600',
    surfaceBg: 'bg-teal-50/70',
    textColor: 'text-teal-800',
    borderColor: 'border-teal-200',
  },
  work: {
    label: 'Work Shift',
    shortLabel: 'Work',
    dotColor: 'bg-indigo-700',
    barColor: 'bg-indigo-600',
    surfaceBg: 'bg-indigo-50/60',
    textColor: 'text-indigo-800',
    borderColor: 'border-indigo-200',
  },
  study: {
    label: 'Classes & Study',
    shortLabel: 'Study',
    dotColor: 'bg-amber-700',
    barColor: 'bg-amber-600',
    surfaceBg: 'bg-amber-50/70',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200',
  },
  routine: {
    label: 'Care, Meals & Rest',
    shortLabel: 'Routine',
    dotColor: 'bg-slate-600',
    barColor: 'bg-slate-400',
    surfaceBg: 'bg-slate-100/70',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-200',
  },
};
