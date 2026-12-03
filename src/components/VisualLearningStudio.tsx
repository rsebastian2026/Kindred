import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DayKey, ExplorerId, SavedVideoItem } from '../types';
import { DAY_FULL_NAMES } from '../data/defaultSchedule';
import { extractYouTubeId } from '../utils/time';

interface VisualLearningStudioProps {
  selectedDay: DayKey;
  videos: SavedVideoItem[];
  onAddVideo: (video: Omit<SavedVideoItem, 'id'>) => void;
  onDeleteVideo: (id: string) => void;
  onScheduleVisualBlock: (title: string, durationMinutes: number, notes: string) => void;
}

const EXPLORERS: {
  id: ExplorerId;
  title: string;
  skillLabel: string;
  prompt: string;
  description: string;
}[] = [
  {
    id: 'counting-colors',
    title: 'Colors & Counting 1–5',
    skillLabel: 'Number sense · Color matching',
    prompt: 'Ask him: "Which color block should we stack next? Let us count together: 1, 2, 3!"',
    description: 'Watch blocks stack one by one or tap each colored block to count and hear its name.',
  },
  {
    id: 'weather-sprout',
    title: 'Sun, Rain & Growing Flower',
    skillLabel: 'Cause & effect · Nature cycle',
    prompt: 'Ask him: "Look at the rain falling down! What happens to the tiny green sprout?"',
    description: 'Visualizes how sunshine and rain help a little seed sprout, grow leaves, and bloom.',
  },
  {
    id: 'vehicles-motion',
    title: 'Vehicles: Slow & Fast Motion',
    skillLabel: 'Speed contrast · Visual tracking',
    prompt: 'Ask him: "Is the yellow dump truck going slow or fast right now?"',
    description: 'Compare slow and fast movement across a car, dump truck, train, and sailboat.',
  },
  {
    id: 'animal-world',
    title: 'Animal Habitats & Movement',
    skillLabel: 'Language · Imitation & sounds',
    prompt: 'Ask him: "Can we hop big like the green frog or swim like the little duck?"',
    description: 'Tap each friendly animal to watch how it moves in nature and practice sounds together.',
  },
];

function speakGentle(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.88;
    utter.pitch = 1.08;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech synthesis errors
  }
}

export const VisualLearningStudio: React.FC<VisualLearningStudioProps> = ({
  selectedDay,
  videos,
  onAddVideo,
  onDeleteVideo,
  onScheduleVisualBlock,
}) => {
  const [activeExplorer, setActiveExplorer] = useState<ExplorerId>('counting-colors');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Explorer 1: Counting & Colors state
  const [stackedCount, setStackedCount] = useState(3);
  const [highlightedBlock, setHighlightedBlock] = useState<number | null>(null);

  // Explorer 2: Weather & Sprout stage (0: seed/sun, 1: cloud/rain, 2: sprout, 3: bloom, 4: night/stars)
  const [weatherStage, setWeatherStage] = useState(1);

  // Explorer 3: Vehicles speed & active vehicle
  const [vehicleSpeed, setVehicleSpeed] = useState<'slow' | 'fast'>('slow');
  const [activeVehicle, setActiveVehicle] = useState<'car' | 'truck' | 'train' | 'boat'>('truck');

  // Explorer 4: Animal active animation
  const [activeAnimal, setActiveAnimal] = useState<'frog' | 'duck' | 'bear' | 'fox'>('frog');

  // Video add form & preview modal
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [vidTitle, setVidTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidSkill, setVidSkill] = useState('');
  const [vidPrompt, setVidPrompt] = useState('');
  const [playingVideo, setPlayingVideo] = useState<SavedVideoItem | null>(null);

  // Auto-play story sequence across visualizers (like a gentle mini-video!)
  useEffect(() => {
    if (!autoPlaying) return;
    const timer = window.setInterval(() => {
      if (activeExplorer === 'counting-colors') {
        setStackedCount((prev) => {
          const next = prev >= 5 ? 1 : prev + 1;
          setHighlightedBlock(next);
          speakGentle(`${next}`, voiceEnabled);
          return next;
        });
      } else if (activeExplorer === 'weather-sprout') {
        setWeatherStage((prev) => {
          const next = (prev + 1) % 5;
          const phrases = [
            'Warm bright sun',
            'Soft rain falls down',
            'Little green sprout grows',
            'Happy flower blooms',
            'Quiet moon and stars',
          ];
          speakGentle(phrases[next], voiceEnabled);
          return next;
        });
      } else if (activeExplorer === 'vehicles-motion') {
        const order: ('car' | 'truck' | 'train' | 'boat')[] = ['car', 'truck', 'train', 'boat'];
        setActiveVehicle((prev) => {
          const next = order[(order.indexOf(prev) + 1) % order.length];
          speakGentle(`Look at the ${next}`, voiceEnabled);
          return next;
        });
      } else if (activeExplorer === 'animal-world') {
        const order: ('frog' | 'duck' | 'bear' | 'fox')[] = ['frog', 'duck', 'bear', 'fox'];
        setActiveAnimal((prev) => {
          const next = order[(order.indexOf(prev) + 1) % order.length];
          const sounds = {
            frog: 'Frog says ribbit',
            duck: 'Duck says quack',
            bear: 'Bear walks slow',
            fox: 'Fox jumps softly',
          };
          speakGentle(sounds[next], voiceEnabled);
          return next;
        });
      }
    }, 2600);

    return () => window.clearInterval(timer);
  }, [autoPlaying, activeExplorer, voiceEnabled]);

  const currentMeta = EXPLORERS.find((e) => e.id === activeExplorer)!;

  const blockColors = [
    { num: 1, name: 'Coral', fill: '#E11D48', light: '#FFE4E6' },
    { num: 2, name: 'Teal', fill: '#0F766E', light: '#CCFBF1' },
    { num: 3, name: 'Amber', fill: '#D97706', light: '#FEF3C7' },
    { num: 4, name: 'Blue', fill: '#2563EB', light: '#DBEAFE' },
    { num: 5, name: 'Sage', fill: '#15803D', light: '#DCFCE7' },
  ];

  const handleBlockTap = (num: number, colorName: string) => {
    setStackedCount(num);
    setHighlightedBlock(num);
    speakGentle(`${num}. ${colorName}`, voiceEnabled);
  };

  const handleWeatherTap = (stage: number, spoken: string) => {
    setWeatherStage(stage);
    speakGentle(spoken, voiceEnabled);
  };

  const handleAddVideoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle.trim() || !vidUrl.trim()) return;
    onAddVideo({
      title: vidTitle.trim(),
      url: vidUrl.trim(),
      skillTag: vidSkill.trim() || 'Visual learning · Vocabulary',
      durationLabel: 'Co-view',
      coViewPrompt: vidPrompt.trim() || 'Watch together and name the objects you see on screen.',
    });
    setVidTitle('');
    setVidUrl('');
    setVidSkill('');
    setVidPrompt('');
    setShowVideoForm(false);
  };

  const activeYouTubeId = playingVideo ? extractYouTubeId(playingVideo.url) : null;

  return (
    <div className="space-y-6">
      {/* Intro & Controls */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Visual Learning &amp; Co-Viewing Studio
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Ad-free visualizers to help your 2-year-old picture concepts like counting, weather, and motion—plus a shelf for your favorite educational videos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setVoiceEnabled((v) => !v);
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                voiceEnabled
                  ? 'bg-teal-50 border-teal-200 text-teal-800'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {voiceEnabled ? 'Gentle Voice On' : 'Voice Muted'}
            </button>

            <button
              type="button"
              onClick={() =>
                onScheduleVisualBlock(
                  `Visual Discovery: ${currentMeta.title}`,
                  15,
                  currentMeta.prompt
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Schedule on {DAY_FULL_NAMES[selectedDay]}
            </button>
          </div>
        </div>

        {/* Explorer Selector Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
          {EXPLORERS.map((exp) => {
            const active = exp.id === activeExplorer;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => {
                  setActiveExplorer(exp.id);
                  setAutoPlaying(false);
                }}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                    : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                }`}
              >
                <div className="text-xs font-medium text-teal-800">{exp.skillLabel}</div>
                <div className="text-sm font-semibold mt-0.5">{exp.title}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Visual Canvas */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{currentMeta.title}</h3>
            <p className="text-xs text-slate-500">{currentMeta.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoPlaying ? 'Pause Visual Story' : 'Auto-Play Visual'}
            </button>
          </div>
        </div>

        <div className="p-6 bg-slate-50/60">
          {/* 1. COLORS & COUNTING 1-5 */}
          {activeExplorer === 'counting-colors' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Tower Visualization */}
                <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-6 min-h-[280px] flex flex-col items-center justify-end">
                  <div className="flex flex-col-reverse items-center gap-2 w-full">
                    {blockColors.slice(0, stackedCount).map((b) => (
                      <motion.div
                        key={b.num}
                        initial={{ opacity: 0, y: -24, scale: 0.9 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: highlightedBlock === b.num ? 1.06 : 1,
                        }}
                        transition={{ duration: 0.25 }}
                        style={{
                          backgroundColor: b.fill,
                          width: `${190 - b.num * 16}px`,
                        }}
                        className="h-11 rounded-lg text-white font-display font-bold text-lg flex items-center justify-center gap-2 shadow-xs"
                      >
                        <span className="font-mono-tabular">{b.num}</span>
                        <span className="text-xs font-medium opacity-90">{b.name}</span>
                      </motion.div>
                    ))}
                  </div>
                  <div className="w-64 h-2 bg-slate-200 rounded-full mt-3" />
                  <div className="text-xs font-medium text-slate-600 mt-3 font-mono-tabular">
                    Tower height: {stackedCount} {stackedCount === 1 ? 'block' : 'blocks'}
                  </div>
                </div>

                {/* Big Toddler Tap Pads */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="text-xs font-medium text-slate-500">
                    Tap a number block together to stack &amp; count:
                  </div>
                  <div className="grid grid-cols-5 gap-2.5">
                    {blockColors.map((b) => {
                      const active = stackedCount >= b.num;
                      return (
                        <button
                          key={b.num}
                          type="button"
                          onClick={() => handleBlockTap(b.num, b.name)}
                          style={{
                            backgroundColor: active ? b.fill : '#ffffff',
                            borderColor: b.fill,
                            color: active ? '#ffffff' : b.fill,
                          }}
                          className="h-20 rounded-xl border-2 font-display font-bold text-2xl transition-transform active:scale-95 flex flex-col items-center justify-center"
                        >
                          <span className="font-mono-tabular">{b.num}</span>
                          <span className="text-[11px] font-medium">{b.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-600">
                      Let him tap from 1 up to 5 to see the tower grow step by step.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleBlockTap(1, 'Coral')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 rounded-md"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. WEATHER & GROWING SPROUT */}
          {activeExplorer === 'weather-sprout' && (
            <div className="space-y-5">
              <div
                className={`rounded-xl border border-slate-200 p-6 min-h-[290px] flex flex-col justify-between transition-colors duration-500 ${
                  weatherStage === 4
                    ? 'bg-slate-900 text-white'
                    : weatherStage === 1
                      ? 'bg-sky-100/80 text-slate-900'
                      : 'bg-sky-50 text-slate-900'
                }`}
              >
                <svg viewBox="0 0 600 220" className="w-full h-52 overflow-visible" aria-hidden="true">
                  {/* Sky elements */}
                  {weatherStage !== 4 && (
                    <motion.circle
                      cx="95"
                      cy="55"
                      r={weatherStage === 0 || weatherStage === 3 ? 32 : 24}
                      fill="#F59E0B"
                      animate={{ scale: [1, 1.06, 1] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                    />
                  )}

                  {weatherStage === 4 && (
                    <>
                      <circle cx="95" cy="55" r="24" fill="#FEF3C7" />
                      <circle cx="105" cy="49" r="20" fill="#0F172A" />
                      <circle cx="220" cy="40" r="3" fill="#FDE68A" />
                      <circle cx="380" cy="60" r="2.5" fill="#FDE68A" />
                      <circle cx="490" cy="35" r="3.5" fill="#FDE68A" />
                    </>
                  )}

                  {/* Cloud */}
                  {(weatherStage === 1 || weatherStage === 2) && (
                    <motion.g
                      animate={{ x: [0, 12, 0] }}
                      transition={{ repeat: Infinity, duration: 4 }}
                    >
                      <circle cx="270" cy="58" r="22" fill="#FFFFFF" />
                      <circle cx="298" cy="50" r="28" fill="#FFFFFF" />
                      <circle cx="328" cy="60" r="20" fill="#FFFFFF" />
                      <rect x="270" y="58" width="58" height="22" rx="10" fill="#FFFFFF" />
                    </motion.g>
                  )}

                  {/* Raindrops */}
                  {weatherStage === 1 &&
                    [275, 295, 315, 330].map((x, idx) => (
                      <motion.line
                        key={x}
                        x1={x}
                        y1={88}
                        x2={x - 4}
                        y2={104}
                        stroke="#0284C7"
                        strokeWidth="3"
                        strokeLinecap="round"
                        animate={{ y: [0, 70], opacity: [0.9, 0] }}
                        transition={{ repeat: Infinity, duration: 1.1, delay: idx * 0.2 }}
                      />
                    ))}

                  {/* Soil hill */}
                  <path
                    d="M 120 200 Q 300 155 480 200 Z"
                    fill={weatherStage === 4 ? '#334155' : '#92400E'}
                  />

                  {/* Seed */}
                  {weatherStage === 0 && <ellipse cx="300" cy="176" rx="10" ry="7" fill="#FDE68A" />}

                  {/* Growing stem */}
                  {weatherStage >= 1 && (
                    <motion.line
                      x1="300"
                      y1="176"
                      x2="300"
                      y2={weatherStage === 1 ? 156 : weatherStage === 2 ? 128 : 96}
                      stroke="#15803D"
                      strokeWidth="6"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4 }}
                    />
                  )}

                  {/* Leaves */}
                  {weatherStage >= 2 && (
                    <>
                      <ellipse cx="282" cy="140" rx="16" ry="8" transform="rotate(-25 282 140)" fill="#22C55E" />
                      <ellipse cx="318" cy="132" rx="16" ry="8" transform="rotate(25 318 132)" fill="#22C55E" />
                    </>
                  )}

                  {/* Flower bloom */}
                  {weatherStage >= 3 && (
                    <motion.g
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4 }}
                    >
                      <circle cx="300" cy="76" r="14" fill="#F43F5E" />
                      <circle cx="282" cy="92" r="14" fill="#F43F5E" />
                      <circle cx="318" cy="92" r="14" fill="#F43F5E" />
                      <circle cx="288" cy="110" r="14" fill="#F43F5E" />
                      <circle cx="312" cy="110" r="14" fill="#F43F5E" />
                      <circle cx="300" cy="94" r="12" fill="#FBBF24" />
                    </motion.g>
                  )}
                </svg>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {[
                    { s: 0, label: '1. Warm Sun & Seed', spoken: 'Warm sun shines on the seed' },
                    { s: 1, label: '2. Rain Falls Down', spoken: 'Raindrops water the soil' },
                    { s: 2, label: '3. Green Sprout', spoken: 'Look! A little green sprout grows' },
                    { s: 3, label: '4. Flower Blooms', spoken: 'A bright flower blooms!' },
                    { s: 4, label: '5. Night & Rest', spoken: 'Moon and stars say goodnight' },
                  ].map((btn) => (
                    <button
                      key={btn.s}
                      type="button"
                      onClick={() => handleWeatherTap(btn.s, btn.spoken)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        weatherStage === btn.s
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. VEHICLES & MOTION */}
          {activeExplorer === 'vehicles-motion' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { id: 'car', label: 'Red Car' },
                        { id: 'truck', label: 'Dump Truck' },
                        { id: 'train', label: 'Blue Train' },
                        { id: 'boat', label: 'Sailboat' },
                      ] as const
                    ).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setActiveVehicle(v.id);
                          speakGentle(`${v.label} going ${vehicleSpeed}`, voiceEnabled);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          activeVehicle === v.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(['slow', 'fast'] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => {
                          setVehicleSpeed(sp);
                          speakGentle(sp === 'slow' ? 'Going slow' : 'Going fast!', voiceEnabled);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                          vehicleSpeed === sp
                            ? 'bg-teal-700 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sp} Speed
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Track */}
                <div className="relative h-44 rounded-xl bg-sky-50 border border-slate-200 overflow-hidden flex items-end">
                  {/* Road or Water */}
                  <div
                    className={`w-full h-14 ${
                      activeVehicle === 'boat' ? 'bg-sky-500' : 'bg-slate-700'
                    }`}
                  />

                  <motion.div
                    key={`${activeVehicle}-${vehicleSpeed}`}
                    animate={{ x: ['-120px', '680px'] }}
                    transition={{
                      repeat: Infinity,
                      duration: vehicleSpeed === 'slow' ? 6.5 : 2.3,
                      ease: 'linear',
                    }}
                    className="absolute bottom-10 left-0"
                  >
                    {activeVehicle === 'car' && (
                      <svg width="110" height="60" viewBox="0 0 110 60">
                        <rect x="12" y="24" width="84" height="22" rx="8" fill="#E11D48" />
                        <path d="M 28 24 L 40 8 L 72 8 L 82 24 Z" fill="#FB7185" />
                        <circle cx="30" cy="48" r="10" fill="#0F172A" />
                        <circle cx="80" cy="48" r="10" fill="#0F172A" />
                      </svg>
                    )}
                    {activeVehicle === 'truck' && (
                      <svg width="130" height="72" viewBox="0 0 130 72">
                        <rect x="10" y="14" width="68" height="36" rx="4" fill="#F59E0B" />
                        <rect x="80" y="24" width="36" height="26" rx="5" fill="#D97706" />
                        <rect x="88" y="29" width="20" height="12" rx="2" fill="#E0F2FE" />
                        <circle cx="32" cy="54" r="11" fill="#0F172A" />
                        <circle cx="96" cy="54" r="11" fill="#0F172A" />
                      </svg>
                    )}
                    {activeVehicle === 'train' && (
                      <svg width="140" height="72" viewBox="0 0 140 72">
                        <rect x="14" y="20" width="96" height="32" rx="6" fill="#2563EB" />
                        <rect x="84" y="6" width="16" height="16" fill="#1E40AF" />
                        <circle cx="34" cy="55" r="10" fill="#0F172A" />
                        <circle cx="66" cy="55" r="10" fill="#0F172A" />
                        <circle cx="96" cy="55" r="10" fill="#0F172A" />
                      </svg>
                    )}
                    {activeVehicle === 'boat' && (
                      <svg width="110" height="72" viewBox="0 0 110 72">
                        <path d="M 14 48 L 96 48 L 82 64 L 28 64 Z" fill="#0F766E" />
                        <line x1="55" y1="10" x2="55" y2="48" stroke="#475569" strokeWidth="4" />
                        <path d="M 57 12 L 88 42 L 57 42 Z" fill="#FFFFFF" />
                      </svg>
                    )}
                  </motion.div>
                </div>
              </div>
            </div>
          )}

          {/* 4. ANIMAL WORLD */}
          {activeExplorer === 'animal-world' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  {
                    id: 'frog',
                    name: 'Green Frog',
                    sound: 'Ribbit, ribbit!',
                    action: 'Hops in the pond',
                    bg: 'bg-emerald-50 border-emerald-200',
                    dot: 'bg-emerald-600',
                  },
                  {
                    id: 'duck',
                    name: 'Yellow Duck',
                    sound: 'Quack, quack!',
                    action: 'Splashes on waves',
                    bg: 'bg-amber-50 border-amber-200',
                    dot: 'bg-amber-500',
                  },
                  {
                    id: 'bear',
                    name: 'Brown Bear',
                    sound: 'Grrr, soft bear!',
                    action: 'Stomps on forest leaves',
                    bg: 'bg-stone-100 border-stone-300',
                    dot: 'bg-amber-800',
                  },
                  {
                    id: 'fox',
                    name: 'Little Fox',
                    sound: 'Yip, yip!',
                    action: 'Leaps over logs',
                    bg: 'bg-orange-50 border-orange-200',
                    dot: 'bg-orange-600',
                  },
                ] as const
              ).map((animal) => {
                const selected = activeAnimal === animal.id;
                return (
                  <motion.button
                    key={animal.id}
                    type="button"
                    animate={selected ? { y: [0, -10, 0] } : { y: 0 }}
                    transition={{ duration: 0.45 }}
                    onClick={() => {
                      setActiveAnimal(animal.id);
                      speakGentle(`${animal.name}. ${animal.sound}`, voiceEnabled);
                    }}
                    className={`rounded-xl border p-5 text-left transition-colors ${
                      selected ? `${animal.bg} ring-2 ring-teal-600/30` : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${animal.dot} text-white font-display font-bold flex items-center justify-center text-lg mb-3`}>
                      {animal.name.split(' ')[1][0]}
                    </div>
                    <div className="text-base font-semibold text-slate-900">{animal.name}</div>
                    <div className="text-xs font-medium text-teal-800 mt-0.5">{animal.sound}</div>
                    <div className="text-xs text-slate-500 mt-1">{animal.action}</div>
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Mom Co-Viewing Prompt */}
          <div className="mt-4 rounded-lg bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-500">Mom &amp; Son Conversation Prompt</div>
              <p className="text-sm font-medium text-slate-900 mt-0.5">{currentMeta.prompt}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Co-Viewing Video Shelf */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Co-Viewing Video Shelf
            </h3>
            <p className="text-xs text-slate-500">
              Save specific YouTube or educational videos you trust so you can watch and narrate them together for 5–10 minutes without autoplay rabbit holes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowVideoForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Save a Video Link
          </button>
        </div>

        {showVideoForm && (
          <form
            onSubmit={handleAddVideoSubmit}
            className="rounded-lg bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-3"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Video Title</label>
              <input
                type="text"
                required
                value={vidTitle}
                onChange={(e) => setVidTitle(e.target.value)}
                placeholder="e.g., Garbage Truck Loading & Colors"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Video URL (YouTube links embed right here)
              </label>
              <input
                type="url"
                required
                value={vidUrl}
                onChange={(e) => setVidUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Skill Focus</label>
              <input
                type="text"
                value={vidSkill}
                onChange={(e) => setVidSkill(e.target.value)}
                placeholder="e.g., Real-world machines · Naming words"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Question to Ask Him While Watching
              </label>
              <input
                type="text"
                value={vidPrompt}
                onChange={(e) => setVidPrompt(e.target.value)}
                placeholder="e.g., Can you spot the big wheel turning?"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowVideoForm(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
              >
                Add to Video Shelf
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {videos.map((vid) => {
            const ytId = extractYouTubeId(vid.url);
            return (
              <div
                key={vid.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500">
                    <span className="font-medium text-teal-800">{vid.skillTag}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{vid.durationLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{vid.title}</div>
                  <p className="text-xs text-slate-600">{vid.coViewPrompt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {ytId ? (
                    <button
                      type="button"
                      onClick={() => setPlayingVideo(vid)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Watch Here
                    </button>
                  ) : (
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Video
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onScheduleVisualBlock(`Co-View Video: ${vid.title}`, 10, vid.coViewPrompt)
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Add to {selectedDay}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVideo(vid.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                    aria-label={`Remove ${vid.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safe Distraction-Free Co-Viewing Video Modal */}
      {playingVideo && activeYouTubeId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <div className="min-w-0">
                <div className="text-xs text-teal-800 font-medium">{playingVideo.skillTag}</div>
                <h3 className="text-base font-semibold text-slate-900 truncate">
                  {playingVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close video player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-slate-950">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeYouTubeId}?rel=0`}
                title={playingVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-500">Co-Viewing Tip</div>
              <p className="text-sm text-slate-800 mt-0.5">{playingVideo.coViewPrompt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
