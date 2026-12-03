import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookHeart,
  Clock,
  Copy,
  ExternalLink,
  LayoutGrid,
  Menu,
  MonitorPlay,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { TODDLER_ACTIVITIES } from './data/activities';
import {
  DAY_FULL_NAMES,
  DAY_TEMPLATES,
  getTodayDayKey,
  INITIAL_MOMENTS,
  INITIAL_TIME_BLOCKS,
  INITIAL_VIDEOS,
} from './data/defaultSchedule';
import { BondingMoment, DayKey, SavedVideoItem, TimeBlock, ToddlerActivity } from './types';
import { findOpenPockets, formatMinutesToTime } from './utils/time';
import { TodayPlanner } from './components/TodayPlanner';
import { ActivityLibrary } from './components/ActivityLibrary';
import { VisualLearningStudio } from './components/VisualLearningStudio';
import { WeeklyOverview } from './components/WeeklyOverview';
import { MomentsLog } from './components/MomentsLog';
import { TimeBlockModal } from './components/TimeBlockModal';
import { ActivityDetailModal } from './components/ActivityDetailModal';
import { GmailAuthControl } from './components/GmailAuthControl';
import {
  AuthDiagnostic,
  describeFirebaseAuthError,
  resolveAuthRedirect,
  signInWithGmail,
  signOutGmail,
  subscribeToAuthSession,
} from './firebase';
import {
  addCustomActivityFs,
  addMomentFs,
  addVideoFs,
  createTimeBlockFs,
  deleteMomentFs,
  deleteTimeBlockFs,
  deleteVideoFs,
  ensureWorkspaceSeeded,
  replaceDayBlocksFs,
  subscribeWorkspaceData,
  updateFavoritesFs,
  updateTimeBlockFs,
} from './services/firestoreSync';

type NavTab = 'today' | 'activities' | 'visuals' | 'weekly' | 'moments';

interface ActiveTimerState {
  title: string;
  linkedActivityId?: string;
  blockId?: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

const STORAGE_KEYS = {
  blocks: 'kindred_blocks_v2',
  activities: 'kindred_custom_activities_v2',
  favorites: 'kindred_favorites_v2',
  moments: 'kindred_moments_v2',
  videos: 'kindred_videos_v2',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedDay, setSelectedDay] = useState<DayKey>(getTodayDayKey());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userUid, setUserUid] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [authDiagnostic, setAuthDiagnostic] = useState<AuthDiagnostic | null>(null);
  const [copiedHost, setCopiedHost] = useState(false);

  const [blocks, setBlocks] = useState<TimeBlock[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.blocks);
      return saved ? JSON.parse(saved) : INITIAL_TIME_BLOCKS;
    } catch {
      return INITIAL_TIME_BLOCKS;
    }
  });

  const [customActivities, setCustomActivities] = useState<ToddlerActivity[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.activities);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.favorites);
      return saved ? JSON.parse(saved) : ['pom-pom-pouring', 'cardboard-car-ramp', 'picture-walk-story'];
    } catch {
      return ['pom-pom-pouring', 'cardboard-car-ramp', 'picture-walk-story'];
    }
  });

  const [moments, setMoments] = useState<BondingMoment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.moments);
      return saved ? JSON.parse(saved) : INITIAL_MOMENTS;
    } catch {
      return INITIAL_MOMENTS;
    }
  });

  const [videos, setVideos] = useState<SavedVideoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.videos);
      return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
    } catch {
      return INITIAL_VIDEOS;
    }
  });

  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [presetTimes, setPresetTimes] = useState<{ start?: number; end?: number }>({});
  const [selectedActivity, setSelectedActivity] = useState<ToddlerActivity | null>(null);
  const [activeTimer, setActiveTimer] = useState<ActiveTimerState | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const allActivities = useMemo(
    () => [...customActivities, ...TODDLER_ACTIVITIES],
    [customActivities]
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.blocks, JSON.stringify(blocks));
    } catch {
      // ignore storage quota errors
    }
  }, [blocks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(customActivities));
    } catch {
      // ignore
    }
  }, [customActivities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.moments, JSON.stringify(moments));
    } catch {
      // ignore
    }
  }, [moments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(videos));
    } catch {
      // ignore
    }
  }, [videos]);

  // Live timer countdown
  useEffect(() => {
    if (!activeTimer || !activeTimer.isRunning) return;
    const interval = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev || !prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0, isRunning: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeTimer?.isRunning]);

  const showToast = (msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => setBannerMessage(null), 2800);
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuthSession((session) => {
      setIsSignedIn(session.isSignedIn);
      setUserUid(session.uid);
      setAuthReady(true);
      if (session.isSignedIn) {
        setAuthDiagnostic(null);
      }
    });

    resolveAuthRedirect()
      .then((completed) => {
        if (completed) {
          showToast('Signed in with Gmail and connected to your private cloud workspace.');
        }
      })
      .catch((err) => {
        setAuthDiagnostic(describeFirebaseAuthError(err));
      });

    return () => unsubscribe();
  }, []);

  // Attach Firestore real-time backend sync when signed in
  useEffect(() => {
    if (!authReady || !isSignedIn || !userUid) {
      setSyncingCloud(false);
      return;
    }

    let cancelled = false;
    let unsubData: (() => void) | undefined;

    const initBackend = async () => {
      setSyncingCloud(true);
      try {
        await ensureWorkspaceSeeded(userUid);
        if (cancelled) return;
        unsubData = subscribeWorkspaceData(userUid, {
          onFavorites: (ids) => setFavorites(ids),
          onBlocks: (cloudBlocks) => setBlocks(cloudBlocks),
          onMoments: (cloudMoments) => setMoments(cloudMoments),
          onCustomActivities: (cloudCustom) => setCustomActivities(cloudCustom),
          onVideos: (cloudVideos) => setVideos(cloudVideos),
          onError: (msg) => showToast(msg),
        });
      } catch {
        if (!cancelled) {
          showToast('Unable to reach cloud workspace right now.');
        }
      } finally {
        if (!cancelled) {
          setSyncingCloud(false);
        }
      }
    };

    void initBackend();

    return () => {
      cancelled = true;
      if (unsubData) unsubData();
    };
  }, [authReady, isSignedIn, userUid]);

  const handleGmailSignIn = async () => {
    setAuthBusy(true);
    setAuthDiagnostic(null);
    try {
      const ok = await signInWithGmail();
      if (ok) {
        showToast('Signed in with Gmail and connected to your private cloud workspace.');
      }
    } catch (err) {
      const diag = describeFirebaseAuthError(err);
      if (
        diag.code === 'auth/popup-closed-by-user' ||
        diag.code === 'auth/cancelled-popup-request'
      ) {
        showToast(diag.title);
      } else {
        setAuthDiagnostic(diag);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGmailSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutGmail();
      showToast('Logged out cleanly.');
    } catch {
      showToast('Unable to log out right now.');
    } finally {
      setAuthBusy(false);
    }
  };

  const selectedDayBlocks = useMemo(
    () => blocks.filter((b) => b.day === selectedDay),
    [blocks, selectedDay]
  );

  const openPocketsForSelectedDay = useMemo(
    () => findOpenPockets(selectedDayBlocks),
    [selectedDayBlocks]
  );

  const handleSaveBlock = (blockData: Omit<TimeBlock, 'id'>, existingId?: string) => {
    if (existingId) {
      const updated: TimeBlock = { ...blockData, id: existingId };
      setBlocks((prev) => prev.map((b) => (b.id === existingId ? updated : b)));
      if (userUid) void updateTimeBlockFs(userUid, updated);
      showToast(`Updated "${blockData.title}".`);
    } else {
      const newBlock: TimeBlock = {
        ...blockData,
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setBlocks((prev) => [...prev, newBlock]);
      if (userUid) void createTimeBlockFs(userUid, newBlock);
      showToast(`Added "${blockData.title}" to ${DAY_FULL_NAMES[blockData.day]}.`);
    }
  };

  const handleToggleComplete = (blockId: string) => {
    const target = blocks.find((b) => b.id === blockId);
    if (!target) return;
    const updated: TimeBlock = { ...target, completed: !target.completed };
    setBlocks((prev) => prev.map((b) => (b.id === blockId ? updated : b)));
    if (userUid) void updateTimeBlockFs(userUid, updated);
  };

  const handleDeleteBlock = (blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    if (userUid) void deleteTimeBlockFs(userUid, blockId);
  };

  const handleToggleFavorite = (activityId: string) => {
    const next = favorites.includes(activityId)
      ? favorites.filter((id) => id !== activityId)
      : [...favorites, activityId];
    setFavorites(next);
    if (userUid) void updateFavoritesFs(userUid, next);
  };

  const handleScheduleActivity = (
    activity: ToddlerActivity,
    day: DayKey,
    startMinutes: number
  ) => {
    const newBlock: TimeBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      day,
      title: activity.title,
      category: 'bonding',
      startMinutes,
      endMinutes: Math.min(startMinutes + activity.durationMinutes, 1410),
      completed: false,
      linkedActivityId: activity.id,
      notes:
        activity.playMode === 'side-by-side'
          ? 'Side-by-side play while mom studies nearby.'
          : '1-on-1 screen-free connection pocket.',
    };
    setBlocks((prev) => [...prev, newBlock]);
    if (userUid) void createTimeBlockFs(userUid, newBlock);
    showToast(
      `Scheduled "${activity.title}" on ${DAY_FULL_NAMES[day]} at ${formatMinutesToTime(startMinutes)}.`
    );
  };

  const handleQuickScheduleFromLibrary = (activity: ToddlerActivity) => {
    const dayBlocks = blocks.filter((b) => b.day === selectedDay);
    const pockets = findOpenPockets(dayBlocks);
    const matchingPocket =
      pockets.find((p) => p.durationMinutes >= activity.durationMinutes) || pockets[0];
    const startMins = matchingPocket ? matchingPocket.startMinutes : 500;
    handleScheduleActivity(activity, selectedDay, startMins);
  };

  const handleScheduleVisualBlock = (title: string, durationMinutes: number, notes: string) => {
    const dayBlocks = blocks.filter((b) => b.day === selectedDay);
    const pockets = findOpenPockets(dayBlocks);
    const matchingPocket =
      pockets.find((p) => p.durationMinutes >= durationMinutes) || pockets[0];
    const startMins = matchingPocket ? matchingPocket.startMinutes : 525;

    const newBlock: TimeBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      day: selectedDay,
      title,
      category: 'bonding',
      startMinutes: startMins,
      endMinutes: Math.min(startMins + durationMinutes, 1410),
      completed: false,
      notes,
    };
    setBlocks((prev) => [...prev, newBlock]);
    if (userUid) void createTimeBlockFs(userUid, newBlock);
    showToast(
      `Scheduled "${title}" on ${DAY_FULL_NAMES[selectedDay]} at ${formatMinutesToTime(startMins)}.`
    );
  };

  const handleApplyTemplate = (day: DayKey, templateId: string) => {
    const tpl = DAY_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const oldIds = blocks.filter((b) => b.day === day).map((b) => b.id);
    const newBlocks: TimeBlock[] = tpl.blocks.map((b, idx) => ({
      ...b,
      id: `tpl-${day}-${Date.now()}-${idx}`,
      day,
    }));
    setBlocks((prev) => [...prev.filter((b) => b.day !== day), ...newBlocks]);
    if (userUid) void replaceDayBlocksFs(userUid, oldIds, newBlocks);
  };

  const handleCopyDayBlocks = (fromDay: DayKey, toDay: DayKey) => {
    const source = blocks.filter((b) => b.day === fromDay);
    const oldIds = blocks.filter((b) => b.day === toDay).map((b) => b.id);
    const copied: TimeBlock[] = source.map((b, idx) => ({
      ...b,
      id: `copy-${toDay}-${Date.now()}-${idx}`,
      day: toDay,
      completed: false,
    }));
    setBlocks((prev) => [...prev.filter((b) => b.day !== toDay), ...copied]);
    if (userUid) void replaceDayBlocksFs(userUid, oldIds, copied);
  };

  const handleStartTimer = (
    title: string,
    durationMinutes: number,
    linkedActivityId?: string,
    blockId?: string
  ) => {
    const secs = Math.max(60, durationMinutes * 60);
    setActiveTimer({
      title,
      linkedActivityId,
      blockId,
      totalSeconds: secs,
      remainingSeconds: secs,
      isRunning: true,
    });
    setActiveTab('today');
  };

  const handleCompleteTimerAndLog = (note: string, mood: BondingMoment['mood']) => {
    if (!activeTimer) return;
    const elapsedMins = Math.max(
      1,
      Math.round((activeTimer.totalSeconds - activeTimer.remainingSeconds) / 60) ||
        Math.round(activeTimer.totalSeconds / 60)
    );
    const now = new Date();
    const newMoment: BondingMoment = {
      id: `mom-${Date.now()}`,
      dateISO: now.toISOString().slice(0, 10),
      dayLabel: now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
      activityTitle: activeTimer.title,
      linkedActivityId: activeTimer.linkedActivityId,
      durationMinutes: elapsedMins,
      note,
      mood,
    };
    setMoments((prev) => [newMoment, ...prev]);
    if (userUid) void addMomentFs(userUid, newMoment);

    if (activeTimer.blockId) {
      const target = blocks.find((b) => b.id === activeTimer.blockId);
      if (target) {
        const updated = { ...target, completed: true };
        setBlocks((prev) => prev.map((b) => (b.id === activeTimer.blockId ? updated : b)));
        if (userUid) void updateTimeBlockFs(userUid, updated);
      }
    }

    setActiveTimer(null);
    showToast('Bonding moment saved to your journal.');
  };

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'today', label: 'Daily Rhythm', icon: Clock },
    { id: 'activities', label: '2yo Activity Set', icon: Sparkles },
    { id: 'visuals', label: 'Visual Learning', icon: MonitorPlay },
    { id: 'weekly', label: 'Weekly Balance', icon: LayoutGrid },
    { id: 'moments', label: 'Bonding Journal', icon: BookHeart },
  ];

  const pageTitle: Record<NavTab, { breadcrumb: string; heading: string }> = {
    today: {
      breadcrumb: 'Workspace / Daily Rhythm',
      heading: `${DAY_FULL_NAMES[selectedDay]} Time & Connection`,
    },
    activities: {
      breadcrumb: 'Workspace / 2-Year-Old Activity Set',
      heading: 'Skill-Building Toddler Activities',
    },
    visuals: {
      breadcrumb: 'Workspace / Visual Learning & Videos',
      heading: 'Interactive Visualizers & Co-Viewing',
    },
    weekly: {
      breadcrumb: 'Workspace / Weekly Balance',
      heading: 'Work, Class & Care Overview',
    },
    moments: {
      breadcrumb: 'Workspace / Bonding Journal',
      heading: 'Milestones & Moments',
    },
  };

  const totalBondingMinutesToday = selectedDayBlocks
    .filter((b) => b.category === 'bonding')
    .reduce((acc, b) => acc + Math.max(0, b.endMinutes - b.startMinutes), 0);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
            Kindred
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500">Today’s Bonding Goal</div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-semibold font-mono-tabular text-teal-800">
                {totalBondingMinutesToday} min
              </span>
              <span className="text-xs text-slate-500">planned for him</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Work 10–7 · Online 6–9 · 2yo Son
            </p>
          </div>

          <GmailAuthControl
            isSignedIn={isSignedIn}
            authReady={authReady}
            isBusy={authBusy}
            syncing={syncingCloud}
            onSignIn={handleGmailSignIn}
            onSignOut={handleGmailSignOut}
            variant="sidebar"
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold font-display text-slate-900">Kindred</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                      active ? 'bg-teal-50 text-teal-900' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200">
              <GmailAuthControl
                isSignedIn={isSignedIn}
                authReady={authReady}
                isBusy={authBusy}
                syncing={syncingCloud}
                onSignIn={handleGmailSignIn}
                onSignOut={handleGmailSignOut}
                variant="sidebar"
              />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Contextual Breadcrumb + Primary Actions) */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-slate-500 truncate">{pageTitle[activeTab].breadcrumb}</div>
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {pageTitle[activeTab].heading}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <GmailAuthControl
              isSignedIn={isSignedIn}
              authReady={authReady}
              isBusy={authBusy}
              onSignIn={handleGmailSignIn}
              onSignOut={handleGmailSignOut}
              variant="header"
            />
            <button
              type="button"
              onClick={() => {
                setEditingBlock(null);
                setPresetTimes({});
                setBlockModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Time Block
            </button>
          </div>
        </header>

        {/* Mobile Bottom Tab Strip */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-2 py-1.5 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  active ? 'bg-teal-50 text-teal-900' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Toast Feedback */}
        {bannerMessage && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div className="max-w-6xl mx-auto rounded-lg bg-teal-50 border border-teal-200 px-4 py-2.5 text-xs font-medium text-teal-900 flex items-center justify-between">
              <span>{bannerMessage}</span>
              <button
                type="button"
                onClick={() => setBannerMessage(null)}
                className="text-teal-700 hover:text-teal-950 ml-3"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Persistent Auth Diagnostic Banner (e.g., auth/unauthorized-domain after GitHub deploy) */}
        {authDiagnostic && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div className="max-w-6xl mx-auto rounded-xl bg-amber-50 border border-amber-300 p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-amber-950">
                      {authDiagnostic.title}
                      <span className="ml-2 text-xs font-mono-tabular font-normal text-amber-800">
                        ({authDiagnostic.code})
                      </span>
                    </div>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {authDiagnostic.detail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthDiagnostic(null)}
                  className="p-1 text-amber-700 hover:text-amber-950"
                  aria-label="Dismiss sign-in diagnostic"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-6">
                {authDiagnostic.isUnauthorizedDomain && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(authDiagnostic.hostname);
                      setCopiedHost(true);
                      window.setTimeout(() => setCopiedHost(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-950 bg-white border border-amber-300 hover:bg-amber-100/60 rounded-lg transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedHost
                      ? `Copied ${authDiagnostic.hostname}`
                      : `Copy Domain: ${authDiagnostic.hostname}`}
                  </button>
                )}
                <a
                  href={authDiagnostic.consoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Firebase Auth Settings
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Viewport Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'today' && (
              <TodayPlanner
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
                blocks={blocks}
                activities={allActivities}
                openPockets={openPocketsForSelectedDay}
                onToggleComplete={handleToggleComplete}
                onDeleteBlock={handleDeleteBlock}
                onEditBlock={(blk) => {
                  setEditingBlock(blk);
                  setBlockModalOpen(true);
                }}
                onOpenAddModal={(start, end) => {
                  setEditingBlock(null);
                  setPresetTimes({ start, end });
                  setBlockModalOpen(true);
                }}
                onOpenActivity={(act) => setSelectedActivity(act)}
                onScheduleActivity={handleScheduleActivity}
                activeTimer={activeTimer}
                onStartTimer={handleStartTimer}
                onToggleTimerPause={() =>
                  setActiveTimer((prev) => (prev ? { ...prev, isRunning: !prev.isRunning } : null))
                }
                onResetTimer={() =>
                  setActiveTimer((prev) =>
                    prev ? { ...prev, remainingSeconds: prev.totalSeconds, isRunning: false } : null
                  )
                }
                onCancelTimer={() => setActiveTimer(null)}
                onCompleteTimerAndLog={handleCompleteTimerAndLog}
                onApplyTemplate={handleApplyTemplate}
                onOpenVisuals={() => setActiveTab('visuals')}
              />
            )}

            {activeTab === 'activities' && (
              <ActivityLibrary
                activities={allActivities}
                favorites={favorites}
                selectedDay={selectedDay}
                onToggleFavorite={handleToggleFavorite}
                onOpenActivity={(act) => setSelectedActivity(act)}
                onQuickSchedule={handleQuickScheduleFromLibrary}
                onAddCustomActivity={(act) => {
                  setCustomActivities((prev) => [act, ...prev]);
                  if (userUid) void addCustomActivityFs(userUid, act);
                  showToast(`Saved "${act.title}" to your activity set.`);
                }}
              />
            )}

            {activeTab === 'visuals' && (
              <VisualLearningStudio
                selectedDay={selectedDay}
                videos={videos}
                onAddVideo={(vid) => {
                  const created: SavedVideoItem = { ...vid, id: `vid-${Date.now()}` };
                  setVideos((prev) => [created, ...prev]);
                  if (userUid) void addVideoFs(userUid, created);
                  showToast(`Saved "${vid.title}" to your co-viewing shelf.`);
                }}
                onDeleteVideo={(id) => {
                  setVideos((prev) => prev.filter((v) => v.id !== id));
                  if (userUid) void deleteVideoFs(userUid, id);
                }}
                onScheduleVisualBlock={handleScheduleVisualBlock}
              />
            )}

            {activeTab === 'weekly' && (
              <WeeklyOverview
                blocks={blocks}
                onJumpToDay={(day) => {
                  setSelectedDay(day);
                  setActiveTab('today');
                }}
                onApplyTemplate={handleApplyTemplate}
                onCopyDayBlocks={handleCopyDayBlocks}
              />
            )}

            {activeTab === 'moments' && (
              <MomentsLog
                moments={moments}
                activities={allActivities}
                onAddMoment={(m) => {
                  const created: BondingMoment = { ...m, id: `mom-${Date.now()}` };
                  setMoments((prev) => [created, ...prev]);
                  if (userUid) void addMomentFs(userUid, created);
                  showToast('Saved bonding moment.');
                }}
                onDeleteMoment={(id) => {
                  setMoments((prev) => prev.filter((m) => m.id !== id));
                  if (userUid) void deleteMomentFs(userUid, id);
                }}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <TimeBlockModal
        isOpen={blockModalOpen}
        onClose={() => {
          setBlockModalOpen(false);
          setEditingBlock(null);
        }}
        onSave={handleSaveBlock}
        defaultDay={selectedDay}
        editingBlock={editingBlock}
        presetStartMinutes={presetTimes.start}
        presetEndMinutes={presetTimes.end}
        activities={allActivities}
      />

      <ActivityDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        selectedDay={selectedDay}
        openPockets={openPocketsForSelectedDay}
        isFavorite={selectedActivity ? favorites.includes(selectedActivity.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onScheduleActivity={handleScheduleActivity}
        onStartTimer={(act) =>
          handleStartTimer(act.title, act.durationMinutes, act.id)
        }
      />
    </div>
  );
}
