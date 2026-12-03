export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type BlockCategory = 'bonding' | 'work' | 'study' | 'routine';

export type ActivityCategory =
  | 'Sensory & Pouring'
  | 'Motor & Movement'
  | 'Language & Story'
  | 'Fine Motor & Build'
  | 'Side-by-Side Study'
  | 'Calm & Bedtime';

export type EnergyLevel = 'low' | 'moderate' | 'active';
export type PlayMode = '1-on-1' | 'side-by-side';

export interface ToddlerActivity {
  id: string;
  title: string;
  category: ActivityCategory;
  durationMinutes: number;
  prepMinutes: number;
  energyLevel: EnergyLevel;
  playMode: PlayMode;
  skillFocus: string;
  summary: string;
  supplies: string[];
  steps: string[];
  connectionPrompt: string;
  whyHeLovesIt: string;
  imageUrl?: string;
}

export interface TimeBlock {
  id: string;
  day: DayKey;
  title: string;
  category: BlockCategory;
  startMinutes: number; // minutes from 00:00, e.g., 450 = 7:30 AM
  endMinutes: number;
  completed: boolean;
  notes?: string;
  linkedActivityId?: string;
}

export interface BondingMoment {
  id: string;
  dateISO: string;
  dayLabel: string;
  activityTitle: string;
  linkedActivityId?: string;
  durationMinutes: number;
  note: string;
  mood: 'joyful' | 'calm' | 'curious' | 'tired-sweet';
}

export interface OpenPocket {
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
}

export type ExplorerId = 'counting-colors' | 'weather-sprout' | 'vehicles-motion' | 'animal-world';

export interface SavedVideoItem {
  id: string;
  title: string;
  url: string;
  skillTag: string;
  durationLabel: string;
  coViewPrompt: string;
}
