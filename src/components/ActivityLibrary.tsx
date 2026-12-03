import React, { useMemo, useState } from 'react';
import { CalendarPlus, Heart, Plus, Search, X } from 'lucide-react';
import { ActivityCategory, DayKey, EnergyLevel, PlayMode, ToddlerActivity } from '../types';
import { CATEGORY_IMAGES } from '../data/activities';

interface ActivityLibraryProps {
  activities: ToddlerActivity[];
  favorites: string[];
  selectedDay: DayKey;
  onToggleFavorite: (id: string) => void;
  onOpenActivity: (activity: ToddlerActivity) => void;
  onQuickSchedule: (activity: ToddlerActivity) => void;
  onAddCustomActivity: (activity: ToddlerActivity) => void;
}

const ALL_CATEGORIES: ActivityCategory[] = [
  'Sensory & Pouring',
  'Motor & Movement',
  'Language & Story',
  'Fine Motor & Build',
  'Side-by-Side Study',
  'Calm & Bedtime',
];

export const ActivityLibrary: React.FC<ActivityLibraryProps> = ({
  activities,
  favorites,
  selectedDay,
  onToggleFavorite,
  onOpenActivity,
  onQuickSchedule,
  onAddCustomActivity,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ActivityCategory>('All');
  const [playModeFilter, setPlayModeFilter] = useState<'all' | PlayMode>('all');
  const [durationFilter, setDurationFilter] = useState<'any' | 'short' | 'medium'>('any');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ActivityCategory>('Sensory & Pouring');
  const [newDuration, setNewDuration] = useState(15);
  const [newEnergy, setNewEnergy] = useState<EnergyLevel>('low');
  const [newPlayMode, setNewPlayMode] = useState<PlayMode>('1-on-1');
  const [newSupplies, setNewSupplies] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    return activities.filter((act) => {
      if (selectedCategory !== 'All' && act.category !== selectedCategory) return false;
      if (playModeFilter !== 'all' && act.playMode !== playModeFilter) return false;
      if (durationFilter === 'short' && act.durationMinutes > 12) return false;
      if (durationFilter === 'medium' && (act.durationMinutes <= 12 || act.durationMinutes > 25))
        return false;
      if (onlyFavorites && !favorites.includes(act.id)) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          act.title.toLowerCase().includes(q) ||
          act.summary.toLowerCase().includes(q) ||
          act.skillFocus.toLowerCase().includes(q) ||
          act.supplies.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [activities, selectedCategory, playModeFilter, durationFilter, onlyFavorites, favorites, search]);

  const handleQuickAdd = (activity: ToddlerActivity) => {
    onQuickSchedule(activity);
    setRecentlyAddedId(activity.id);
    setTimeout(() => setRecentlyAddedId(null), 1800);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;

    const custom: ToddlerActivity = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      durationMinutes: newDuration,
      prepMinutes: 2,
      energyLevel: newEnergy,
      playMode: newPlayMode,
      skillFocus: 'Custom family favorite',
      summary: newSummary.trim(),
      supplies: newSupplies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      steps: [
        'Gather the items together in a comfortable spot.',
        'Follow his lead and keep the pace unhurried.',
        'Wrap up with a high-five or cuddle before transitioning.',
      ],
      connectionPrompt: newPrompt.trim() || '"Look what we built together! What should we try next?"',
      whyHeLovesIt: 'Tailored directly to what makes your son smile most right now.',
      imageUrl: CATEGORY_IMAGES[newCategory],
    };

    onAddCustomActivity(custom);
    setShowCreateModal(false);
    setNewTitle('');
    setNewSupplies('');
    setNewSummary('');
    setNewPrompt('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              2-Year-Old Bonding & Side-by-Side Activity Set
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Low-prep household activities built for ages 24–36 months—choose 1-on-1 play or calm side-by-side activities while you study.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <Plus className="w-4 h-4" />
            Add Custom Activity
          </button>
        </div>

        {/* Search + Filter Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by supply, skill, or name (e.g., cups, blocks, tape)..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Modes' },
                  { id: '1-on-1', label: '1-on-1 Play' },
                  { id: 'side-by-side', label: 'While Mom Studies' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPlayModeFilter(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    playModeFilter === m.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'any', label: 'Any Length' },
                  { id: 'short', label: '≤ 12m' },
                  { id: 'medium', label: '15–25m' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDurationFilter(d.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    durationFilter === d.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                onlyFavorites
                  ? 'bg-teal-50 border-teal-200 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              Saved ({favorites.length})
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...ALL_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Activity Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            No activities match those filters right now.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setPlayModeFilter('all');
              setDurationFilter('any');
              setOnlyFavorites(false);
            }}
            className="px-4 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((activity) => {
            const isFav = favorites.includes(activity.id);
            const justAdded = recentlyAddedId === activity.id;
            const energyLabel =
              activity.energyLevel === 'low'
                ? 'Low energy'
                : activity.energyLevel === 'moderate'
                  ? 'Moderate'
                  : 'Active';

            return (
              <article
                key={activity.id}
                className="flex flex-col rounded-xl bg-white border border-slate-200 overflow-hidden transition-colors hover:border-slate-300"
              >
                {activity.imageUrl && !failedImages[activity.id] ? (
                  <button
                    type="button"
                    onClick={() => onOpenActivity(activity)}
                    className="block w-full aspect-[4/3] bg-slate-100 overflow-hidden text-left"
                  >
                    <img
                      src={activity.imageUrl}
                      alt={activity.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activity.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </button>
                ) : activity.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => onOpenActivity(activity)}
                    className="w-full aspect-[4/3] bg-gradient-to-br from-slate-100 to-teal-50/60 flex flex-col items-center justify-center p-4 text-center border-b border-slate-100"
                  >
                    <span className="text-xs font-medium text-teal-800">{activity.category}</span>
                    <span className="text-sm font-semibold text-slate-800 mt-1">{activity.title}</span>
                  </button>
                ) : null}

                <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-slate-500 truncate">
                        <span className="font-medium text-teal-800">{activity.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{activity.durationMinutes}m</span>
                        <span aria-hidden="true"> · </span>
                        <span>{energyLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(activity.id)}
                        className={`p-1.5 rounded-md transition-colors shrink-0 ${
                          isFav
                            ? 'text-teal-700 bg-teal-50'
                            : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                        }`}
                        aria-label={isFav ? `Remove ${activity.title} from saved` : `Save ${activity.title}`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 leading-snug">
                      <button
                        type="button"
                        onClick={() => onOpenActivity(activity)}
                        className="text-left hover:text-teal-800 transition-colors"
                      >
                        {activity.title}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {activity.summary}
                    </p>

                    <div className="text-xs text-slate-500 pt-1">
                      {activity.playMode === 'side-by-side'
                        ? 'Works beside you while studying'
                        : '1-on-1 connection focus'}
                      <span aria-hidden="true"> · </span>
                      <span>{activity.skillFocus}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenActivity(activity)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Play Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(activity)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      {justAdded ? `Added to ${selectedDay}` : `Add to ${selectedDay}`}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Custom Activity Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-activity-title"
        >
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 id="create-activity-title" className="text-lg font-semibold text-slate-900">
                Save Custom Toddler Activity
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Activity Name</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Backyard Leaf & Rock Hunt"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ActivityCategory)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    min={5}
                    max={60}
                    step={5}
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value) || 15)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Play Mode</label>
                  <select
                    value={newPlayMode}
                    onChange={(e) => setNewPlayMode(e.target.value as PlayMode)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="1-on-1">1-on-1 Connection</option>
                    <option value="side-by-side">Side-by-Side Study</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mom Energy</label>
                  <select
                    value={newEnergy}
                    onChange={(e) => setNewEnergy(e.target.value as EnergyLevel)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="low">Low</option>
                    <option value="moderate">Moderate</option>
                    <option value="active">Active</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Supplies (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSupplies}
                  onChange={(e) => setNewSupplies(e.target.value)}
                  placeholder="e.g., Small bucket, magnifying glass, towel"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">What You’ll Do</label>
                <textarea
                  rows={2}
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Short description of how you play together..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Conversation Prompt (optional)
                </label>
                <input
                  type="text"
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="e.g., Can you find a smooth leaf and a bumpy rock?"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                >
                  Save to Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
