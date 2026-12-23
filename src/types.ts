export type WorldId =
  | 'matematicas'
  | 'lenguaje'
  | 'ciencias_naturales'
  | 'ciencias_sociales'
  | 'ingles'
  | 'logica'
  | 'emocional'
  | 'tecnologia'
  | 'artistica'
  | 'educacion_fisica';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export type ExerciseType =
  | 'multiple_choice'
  | 'visual_count'
  | 'ordering'
  | 'color_mixer'
  | 'arrow_path'
  | 'movement_timer';

export type CompanionId = 'mateo' | 'tuca' | 'oso';

export interface CurriculumRef {
  co: string;
  mx: string;
}

export interface VisualItem {
  symbol: string;
  color: string;
  label: string;
}

export interface VisualData {
  kind:
    | 'count_group'
    | 'addition_groups'
    | 'subtraction_group'
    | 'sequence'
    | 'clock'
    | 'coins'
    | 'shapes'
    | 'story_card'
    | 'swatch'
    | 'arrow_grid'
    | 'activity_card'
    | 'bar_compare'
    | 'emotion_scene';
  count?: number;
  countA?: number;
  countB?: number;
  removed?: number;
  itemLabel?: string;
  symbol?: string;
  color?: string;
  sequence?: string[];
  hour?: number;
  minute?: number;
  coins?: number[];
  shape?: 'triangulo' | 'cuadrado' | 'rectangulo' | 'circulo' | 'pentagono' | 'hexagono' | 'rombo';
  storyTitle?: string;
  storyText?: string;
  swatchColors?: string[];
  gridSize?: number;
  start?: [number, number];
  goal?: [number, number];
  obstacles?: [number, number][];
  activityName?: string;
  durationSec?: number;
  steps?: string[];
  bars?: { label: string; value: number; color: string }[];
  emotionEmoji?: string;
  sceneCaption?: string;
}

export interface Exercise {
  id: string;
  worldId: WorldId;
  difficulty: DifficultyLevel;
  type: ExerciseType;
  prompt: string;
  options: string[];
  correctAnswer: string;
  /** For ordering exercises: exact ordered list of items */
  orderedAnswer?: string[];
  /** For color_mixer exercises: exact two primary color ids sorted */
  colorPair?: [string, string];
  /** For arrow_path exercises: expected goal reached on grid */
  targetPath?: ArrowDirection[];
  hint: string;
  explanation: string;
  skillTag: string;
  curriculumRef: CurriculumRef;
  visualData?: VisualData;
  companion: CompanionId;
}

export type ArrowDirection = 'U' | 'D' | 'L' | 'R';

export interface WorldConfig {
  id: WorldId;
  shortName: string;
  name: string;
  placeName: string;
  description: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  companion: CompanionId;
  companionName: string;
  greeting: string;
  mapPos: { x: number; y: number };
  curriculumCo: string;
  curriculumMx: string;
  iconName: string;
}

export interface WorldProgress {
  level: DifficultyLevel;
  xp: number;
  attempted: number;
  correct: number;
  streak: number;
  bestStreak: number;
  recentResults: boolean[]; // last 6 attempts
  seenExerciseIds: string[];
  weakSkills: Record<string, number>;
  lastPlayedAt: string | null;
}

export interface ReviewItem {
  exerciseId: string;
  worldId: WorldId;
  skillTag: string;
  wrongCount: number;
  masteredStreak: number;
  addedAt: string;
  lastReviewedAt: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  exerciseId: string;
  worldId: WorldId;
  difficulty: DifficultyLevel;
  skillTag: string;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  usedHint: boolean;
  mode: 'adventure' | 'diagnostic' | 'review';
}

export interface DailyMission {
  id: string;
  date: string;
  title: string;
  description: string;
  kind: 'world_attempts' | 'total_correct' | 'review_practice' | 'stars_earned';
  worldId?: WorldId;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardStars: number;
  claimed: boolean;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  category: 'exploracion' | 'maestria' | 'constancia' | 'especial';
  accent: string;
  iconName: string;
}

export interface ShopItem {
  id: string;
  name: string;
  slot: 'hat' | 'accessory' | 'frame' | 'companion';
  price: number;
  description: string;
  accent: string;
  iconName: string;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  attempts: number;
  correct: number;
  starsEarned: number;
}

export interface PlayerProgress {
  version: number;
  playerName: string;
  age: number;
  country: string;
  stars: number;
  coins: number;
  xp: number;
  explorerLevel: number;
  streakDays: number;
  bestStreakDays: number;
  lastActiveDate: string | null;
  diagnosticCompleted: boolean;
  diagnosticCompletedAt: string | null;
  diagnosticSummary: Partial<Record<WorldId, boolean>>;
  muted: boolean;
  totalMinutesEstimate: number;
  worlds: Record<WorldId, WorldProgress>;
  reviewQueue: ReviewItem[];
  history: HistoryEntry[];
  missionsDate: string;
  dailyMissions: DailyMission[];
  unlockedBadges: string[];
  ownedItems: string[];
  equippedItems: Partial<Record<ShopItem['slot'], string>>;
  dailyLog: DailyActivityLog[];
}

export type AppView =
  | 'title'
  | 'map'
  | 'session'
  | 'summary'
  | 'rewards'
  | 'review'
  | 'parent';

export interface SessionState {
  mode: 'adventure' | 'diagnostic' | 'review';
  worldId: WorldId | null;
  title: string;
  exercises: Exercise[];
  currentIndex: number;
  correctCount: number;
  wrongCount: number;
  starsEarned: number;
  coinsEarned: number;
  hintsUsed: number;
  startedAt: string;
  levelBefore?: DifficultyLevel;
  levelAfter?: DifficultyLevel;
  newlyUnlockedBadges: string[];
  results: { exerciseId: string; worldId: WorldId; correct: boolean; prompt: string }[];
}
