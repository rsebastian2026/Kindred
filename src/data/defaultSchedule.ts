import { BondingMoment, DayKey, SavedVideoItem, TimeBlock } from '../types';

export const DAYS_ORDER: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DAY_FULL_NAMES: Record<DayKey, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

export function getTodayDayKey(): DayKey {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon ...
  const map: DayKey[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[jsDay];
}

export const INITIAL_TIME_BLOCKS: TimeBlock[] = [
  // MONDAY: Class 7:00 AM – 9:00 PM + early morning & bedtime bonding pockets
  {
    id: 'mon-1',
    day: 'Mon',
    title: 'Morning Cuddles, Breakfast & Mirror Faces',
    category: 'bonding',
    startMinutes: 390, // 6:30 AM
    endMinutes: 410, // 6:50 AM
    completed: false,
    linkedActivityId: 'mirror-feelings-game',
    notes: '15–20 minutes of eye contact and breakfast before 7:00 AM class.',
  },
  {
    id: 'mon-2',
    day: 'Mon',
    title: 'Monday All-Day Class Session',
    category: 'study',
    startMinutes: 420, // 7:00 AM
    endMinutes: 1260, // 9:00 PM
    completed: false,
    notes: 'Full Monday class schedule (7:00 AM – 9:00 PM).',
  },
  {
    id: 'mon-3',
    day: 'Mon',
    title: 'Warm Lotion, Toe Count & Bedtime Hug',
    category: 'bonding',
    startMinutes: 1260, // 9:00 PM
    endMinutes: 1275, // 9:15 PM
    completed: false,
    linkedActivityId: 'lotion-toe-count',
    notes: 'Calm reconnection right after class ends at 9:00 PM.',
  },

  // TUESDAY: Morning bonding -> Work 10:00 AM – 7:00 PM -> Online Class 6:00 PM – 9:00 PM
  {
    id: 'tue-1',
    day: 'Tue',
    title: 'Breakfast & Morning Care',
    category: 'routine',
    startMinutes: 450, // 7:30 AM
    endMinutes: 495, // 8:15 AM
    completed: false,
  },
  {
    id: 'tue-2',
    day: 'Tue',
    title: 'Wooden Cup & Pom-Pom Pouring',
    category: 'bonding',
    startMinutes: 495, // 8:15 AM
    endMinutes: 520, // 8:40 AM
    completed: false,
    linkedActivityId: 'pom-pom-pouring',
    notes: 'Builds fine motor precision & color naming before work.',
  },
  {
    id: 'tue-3',
    day: 'Tue',
    title: 'Visual Discovery: Colors & Counting 1–5',
    category: 'bonding',
    startMinutes: 525, // 8:45 AM
    endMinutes: 540, // 9:00 AM
    completed: false,
    notes: 'Co-view the Colors & Counting visualizer together for 10–15m.',
  },
  {
    id: 'tue-4',
    day: 'Tue',
    title: 'Work Shift',
    category: 'work',
    startMinutes: 600, // 10:00 AM
    endMinutes: 1140, // 7:00 PM
    completed: false,
  },
  {
    id: 'tue-5',
    day: 'Tue',
    title: 'Online Class',
    category: 'study',
    startMinutes: 1080, // 6:00 PM
    endMinutes: 1260, // 9:00 PM
    completed: false,
    notes: 'Overlaps final hour of work (6:00–7:00 PM); keep transition water & snack ready.',
  },
  {
    id: 'tue-6',
    day: 'Tue',
    title: 'Flashlight Wall Shadows & Goodnight',
    category: 'bonding',
    startMinutes: 1265, // 9:05 PM
    endMinutes: 1280, // 9:20 PM
    completed: false,
    linkedActivityId: 'flashlight-shadow-winddown',
  },

  // WEDNESDAY: Morning bonding -> Work 10:00 AM – 7:00 PM -> Online Class 6:00 PM – 9:00 PM
  {
    id: 'wed-1',
    day: 'Wed',
    title: 'Morning Breakfast & Prep',
    category: 'routine',
    startMinutes: 450, // 7:30 AM
    endMinutes: 495, // 8:15 AM
    completed: false,
  },
  {
    id: 'wed-2',
    day: 'Wed',
    title: 'Cardboard Box Car Ramp Exploring',
    category: 'bonding',
    startMinutes: 495, // 8:15 AM
    endMinutes: 525, // 8:45 AM
    completed: false,
    linkedActivityId: 'cardboard-car-ramp',
    notes: 'Cause-and-effect motion play during your golden morning window.',
  },
  {
    id: 'wed-3',
    day: 'Wed',
    title: 'Visual Discovery: Vehicles & Motion',
    category: 'bonding',
    startMinutes: 530, // 8:50 AM
    endMinutes: 545, // 9:05 AM
    completed: false,
    notes: 'Watch cars, trucks, and trains move slow vs. fast and talk about wheels.',
  },
  {
    id: 'wed-4',
    day: 'Wed',
    title: 'Work Shift',
    category: 'work',
    startMinutes: 600, // 10:00 AM
    endMinutes: 1140, // 7:00 PM
    completed: false,
  },
  {
    id: 'wed-5',
    day: 'Wed',
    title: 'Online Class',
    category: 'study',
    startMinutes: 1080, // 6:00 PM
    endMinutes: 1260, // 9:00 PM
    completed: false,
  },
  {
    id: 'wed-6',
    day: 'Wed',
    title: 'Picture Walk & Cozy Bedtime',
    category: 'bonding',
    startMinutes: 1265, // 9:05 PM
    endMinutes: 1280, // 9:20 PM
    completed: false,
    linkedActivityId: 'picture-walk-story',
  },

  // THURSDAY: Work 10:00 AM – 7:00 PM, NO evening class! Great morning & evening bonding.
  {
    id: 'thu-1',
    day: 'Thu',
    title: 'Slow Breakfast & Morning Cuddles',
    category: 'routine',
    startMinutes: 450, // 7:30 AM
    endMinutes: 495, // 8:15 AM
    completed: true,
  },
  {
    id: 'thu-2',
    day: 'Thu',
    title: 'Living Room Animal Parade',
    category: 'bonding',
    startMinutes: 500, // 8:20 AM
    endMinutes: 520, // 8:40 AM
    completed: true,
    linkedActivityId: 'animal-walk-parade',
    notes: 'Gross-motor exploring & giggles before work starts at 10 AM.',
  },
  {
    id: 'thu-3',
    day: 'Thu',
    title: 'Visual Discovery: Weather & Growing Sprout',
    category: 'bonding',
    startMinutes: 525, // 8:45 AM
    endMinutes: 540, // 9:00 AM
    completed: false,
    notes: 'Explore how sun and raindrops help little plants grow.',
  },
  {
    id: 'thu-4',
    day: 'Thu',
    title: 'Work Shift',
    category: 'work',
    startMinutes: 600, // 10:00 AM
    endMinutes: 1140, // 7:00 PM
    completed: false,
  },
  {
    id: 'thu-5',
    day: 'Thu',
    title: 'Warm Bubble Dish Wash Play',
    category: 'bonding',
    startMinutes: 1155, // 7:15 PM
    endMinutes: 1185, // 7:45 PM
    completed: false,
    linkedActivityId: 'kitchen-sink-wash',
    notes: 'Thursday evening has no class—enjoy unhurried sensory water play!',
  },
  {
    id: 'thu-6',
    day: 'Thu',
    title: 'Dinner, Bath & Bedtime Story',
    category: 'routine',
    startMinutes: 1185, // 7:45 PM
    endMinutes: 1260, // 9:00 PM
    completed: false,
  },

  // FRIDAY: Morning bonding -> Work 10:00 AM – 7:00 PM -> Online Class 6:00 PM – 9:00 PM
  {
    id: 'fri-1',
    day: 'Fri',
    title: 'Breakfast & Morning Routine',
    category: 'routine',
    startMinutes: 450, // 7:30 AM
    endMinutes: 495, // 8:15 AM
    completed: false,
  },
  {
    id: 'fri-2',
    day: 'Fri',
    title: 'Block Garage & Truck Load',
    category: 'bonding',
    startMinutes: 495, // 8:15 AM
    endMinutes: 525, // 8:45 AM
    completed: false,
    linkedActivityId: 'block-garage-build',
  },
  {
    id: 'fri-3',
    day: 'Fri',
    title: 'Colander & Pipe-Cleaner Hedgehog',
    category: 'bonding',
    startMinutes: 540, // 9:00 AM
    endMinutes: 560, // 9:20 AM
    completed: false,
    linkedActivityId: 'colander-hedgehog',
  },
  {
    id: 'fri-4',
    day: 'Fri',
    title: 'Work Shift',
    category: 'work',
    startMinutes: 600, // 10:00 AM
    endMinutes: 1140, // 7:00 PM
    completed: false,
  },
  {
    id: 'fri-5',
    day: 'Fri',
    title: 'Online Class',
    category: 'study',
    startMinutes: 1080, // 6:00 PM
    endMinutes: 1260, // 9:00 PM
    completed: false,
  },
  {
    id: 'fri-6',
    day: 'Fri',
    title: 'Warm Lotion & Little Toe Count',
    category: 'bonding',
    startMinutes: 1265, // 9:05 PM
    endMinutes: 1280, // 9:20 PM
    completed: false,
    linkedActivityId: 'lotion-toe-count',
  },

  // SATURDAY: Morning bonding -> Work 10:00 AM – 7:00 PM -> Online Class 6:00 PM – 9:00 PM
  {
    id: 'sat-1',
    day: 'Sat',
    title: 'Weekend Pancakes & Cuddles',
    category: 'routine',
    startMinutes: 450, // 7:30 AM
    endMinutes: 510, // 8:30 AM
    completed: false,
  },
  {
    id: 'sat-2',
    day: 'Sat',
    title: 'Painter’s Tape Floor Road',
    category: 'bonding',
    startMinutes: 510, // 8:30 AM
    endMinutes: 545, // 9:05 AM
    completed: false,
    linkedActivityId: 'painter-tape-road',
  },
  {
    id: 'sat-3',
    day: 'Sat',
    title: 'Visual Discovery: Animal World & Sounds',
    category: 'bonding',
    startMinutes: 550, // 9:10 AM
    endMinutes: 570, // 9:30 AM
    completed: false,
    notes: 'Co-view animal habitats and imitate sounds together.',
  },
  {
    id: 'sat-4',
    day: 'Sat',
    title: 'Work Shift',
    category: 'work',
    startMinutes: 600, // 10:00 AM
    endMinutes: 1140, // 7:00 PM
    completed: false,
  },
  {
    id: 'sat-5',
    day: 'Sat',
    title: 'Online Class',
    category: 'study',
    startMinutes: 1080, // 6:00 PM
    endMinutes: 1260, // 9:00 PM
    completed: false,
  },
  {
    id: 'sat-6',
    day: 'Sat',
    title: 'Picture Walk Bedtime Hug',
    category: 'bonding',
    startMinutes: 1265, // 9:05 PM
    endMinutes: 1280, // 9:20 PM
    completed: false,
    linkedActivityId: 'picture-walk-story',
  },

  // SUNDAY: Full Rest & Connection Day (No work, no scheduled class!)
  {
    id: 'sun-1',
    day: 'Sun',
    title: 'Slow Sunday Breakfast Together',
    category: 'routine',
    startMinutes: 480, // 8:00 AM
    endMinutes: 540, // 9:00 AM
    completed: false,
  },
  {
    id: 'sun-2',
    day: 'Sun',
    title: 'Pillow Mountain & Cozy Cave Exploring',
    category: 'bonding',
    startMinutes: 570, // 9:30 AM
    endMinutes: 600, // 10:00 AM
    completed: false,
    linkedActivityId: 'pillow-mountain-climb',
  },
  {
    id: 'sun-3',
    day: 'Sun',
    title: 'Warm Spoon Ice Rescue Sensory Tray',
    category: 'bonding',
    startMinutes: 630, // 10:30 AM
    endMinutes: 660, // 11:00 AM
    completed: false,
    linkedActivityId: 'ice-rescue-tray',
  },
  {
    id: 'sun-4',
    day: 'Sun',
    title: 'Nap-Time Weekly Homework & Prep',
    category: 'study',
    startMinutes: 810, // 1:30 PM
    endMinutes: 930, // 3:30 PM
    completed: false,
  },
  {
    id: 'sun-5',
    day: 'Sun',
    title: 'Laundry Basket Boat Ride & Storytime',
    category: 'bonding',
    startMinutes: 1020, // 5:00 PM
    endMinutes: 1050, // 5:30 PM
    completed: false,
    linkedActivityId: 'laundry-basket-song',
  },
  {
    id: 'sun-6',
    day: 'Sun',
    title: 'Family Dinner & Calm Wind-Down',
    category: 'routine',
    startMinutes: 1080, // 6:00 PM
    endMinutes: 1200, // 8:00 PM
    completed: false,
  },
];

export const INITIAL_MOMENTS: BondingMoment[] = [
  {
    id: 'mom-1',
    dateISO: '2026-12-01',
    dayLabel: 'Tuesday Morning',
    activityTitle: 'Wooden Cup & Pom-Pom Pouring',
    linkedActivityId: 'pom-pom-pouring',
    durationMinutes: 20,
    note: 'He carefully transferred every blue pom-pom before my 10 AM shift started and clapped when the bowl filled up.',
    mood: 'curious',
  },
  {
    id: 'mom-2',
    dateISO: '2026-12-02',
    dayLabel: 'Wednesday Morning',
    activityTitle: 'Cardboard Box Car Ramp',
    linkedActivityId: 'cardboard-car-ramp',
    durationMinutes: 25,
    note: 'Counted "1, 2, 3, go!" before rolling his red car down the ramp—best morning giggles before logging in.',
    mood: 'joyful',
  },
  {
    id: 'mom-3',
    dateISO: '2026-12-03',
    dayLabel: 'Thursday Morning',
    activityTitle: 'Living Room Animal Parade',
    linkedActivityId: 'animal-walk-parade',
    durationMinutes: 15,
    note: 'Big elephant stomps down the hallway together! Looking forward to no class tonight so we can do bubble wash.',
    mood: 'joyful',
  },
];

export const INITIAL_VIDEOS: SavedVideoItem[] = [
  {
    id: 'vid-1',
    title: 'Real Construction Trucks & Diggers at Work (Slow-Paced)',
    url: 'https://www.youtube.com/results?search_query=real+construction+trucks+for+toddlers+slow+paced',
    skillTag: 'Cause & effect · Real-world vocabulary',
    durationLabel: '5–8 min co-view',
    coViewPrompt: 'Ask him: "Where is the yellow scoop putting the dirt? Up or down?"',
  },
  {
    id: 'vid-2',
    title: 'Songs for Littles — First Words, Gestures & Counting',
    url: 'https://www.youtube.com/results?search_query=ms+rachel+songs+for+littles+first+words+gestures',
    skillTag: 'Speech imitation · Hand gestures',
    durationLabel: '10 min co-view',
    coViewPrompt: 'Pause and do the hand waves or "open/shut" motions face-to-face with him.',
  },
  {
    id: 'vid-3',
    title: 'Gentle Nature Animals & Water Sounds for Toddlers',
    url: 'https://www.youtube.com/results?search_query=real+animals+and+sounds+for+toddlers+nature+documentary',
    skillTag: 'Animal recognition · Sensory calm',
    durationLabel: '6 min co-view',
    coViewPrompt: 'Point out big vs. tiny animals and practice making their sounds together.',
  },
];

export const DAY_TEMPLATES: {
  id: string;
  name: string;
  description: string;
  blocks: Omit<TimeBlock, 'id' | 'day'>[];
}[] = [
  {
    id: 'work-and-online-class',
    name: 'Work (10–7) + Online Class (6–9)',
    description: 'Tue/Wed/Fri/Sat rhythm: 8:15–9:30 AM morning exploring play, 10–7 work, 6–9 class, 9:05 PM cuddle.',
    blocks: [
      { title: 'Breakfast & Morning Care', category: 'routine', startMinutes: 450, endMinutes: 495, completed: false },
      { title: 'Morning Exploring Play', category: 'bonding', startMinutes: 495, endMinutes: 525, completed: false, linkedActivityId: 'pom-pom-pouring' },
      { title: 'Visual Discovery Co-View', category: 'bonding', startMinutes: 530, endMinutes: 545, completed: false },
      { title: 'Work Shift (10 AM – 7 PM)', category: 'work', startMinutes: 600, endMinutes: 1140, completed: false },
      { title: 'Online Class (6 PM – 9 PM)', category: 'study', startMinutes: 1080, endMinutes: 1260, completed: false },
      { title: 'Post-Class Bedtime Story & Hug', category: 'bonding', startMinutes: 1265, endMinutes: 1280, completed: false, linkedActivityId: 'picture-walk-story' },
    ],
  },
  {
    id: 'monday-full-class',
    name: 'Monday All-Day Class (7 AM – 9 PM)',
    description: 'Protects a 6:30 AM breakfast connection and a 9:00 PM calm bedtime ritual around 7am–9pm class.',
    blocks: [
      { title: 'Morning Cuddles & Mirror Faces', category: 'bonding', startMinutes: 390, endMinutes: 410, completed: false, linkedActivityId: 'mirror-feelings-game' },
      { title: 'Monday All-Day Class (7 AM – 9 PM)', category: 'study', startMinutes: 420, endMinutes: 1260, completed: false },
      { title: 'Warm Lotion & Little Toe Count', category: 'bonding', startMinutes: 1260, endMinutes: 1275, completed: false, linkedActivityId: 'lotion-toe-count' },
    ],
  },
  {
    id: 'thursday-no-class-evening',
    name: 'Work (10–7) + Open Evening',
    description: 'Thursday rhythm with both morning play (8:15 AM) and unhurried evening sensory connection (7:15 PM).',
    blocks: [
      { title: 'Breakfast & Morning Routine', category: 'routine', startMinutes: 450, endMinutes: 495, completed: false },
      { title: 'Living Room Animal Parade', category: 'bonding', startMinutes: 500, endMinutes: 520, completed: false, linkedActivityId: 'animal-walk-parade' },
      { title: 'Work Shift (10 AM – 7 PM)', category: 'work', startMinutes: 600, endMinutes: 1140, completed: false },
      { title: 'Warm Bubble Dish Wash Play', category: 'bonding', startMinutes: 1155, endMinutes: 1185, completed: false, linkedActivityId: 'kitchen-sink-wash' },
      { title: 'Dinner, Bath & Bedtime Story', category: 'routine', startMinutes: 1185, endMinutes: 1260, completed: false },
    ],
  },
];
