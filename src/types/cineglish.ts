export type EnglishLevel = 'A2' | 'A2–B1' | 'B1';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2';
export type AccentType = 'American English' | 'British English';
export type MovieGenre =
  | 'Fantasy'
  | 'Adventure'
  | 'Science Fiction'
  | 'Animation'
  | 'Comedy'
  | 'Mystery';

export type VideoStatus =
  | 'Verified and playable'
  | 'Available but embedding restricted'
  | 'Needs verification'
  | 'Unavailable';

export interface VocabItem {
  id: string;
  word: string;
  partOfSpeech: string;
  definition: string;
  example: string;
  kazakh: string;
  russian: string;
  hint: string;
}

export interface PredictionPrompt {
  id: string;
  sceneTitle: string;
  visualMood: 'castle' | 'city' | 'forest' | 'street';
  visualCaption: string;
  question: string;
}

export interface QuizQuestion {
  id: string;
  category: 'vocabulary' | 'comprehension';
  type: 'multiple-choice' | 'fill-blank';
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  releaseYear: number;
  genres: MovieGenre[];
  accent: AccentType;
  difficulty: EnglishLevel;
  duration: string;
  description: string;
  educationalValue: string;
  speakingNotes: string;
  posterTheme: {
    backdrop: 'fantasy' | 'scifi' | 'animation' | 'comedy';
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
    tagline: string;
  };
  videoTitle: string;
  videoSource: string;
  youtubeId: string | null;
  videoStatus: VideoStatus;
  vocabulary: VocabItem[];
  bonusVocabulary: VocabItem[];
  predictionPrompts: PredictionPrompt[];
  quizQuestions: QuizQuestion[];
  actualSummary: string;
  featured?: boolean;
}

export type ShopItemId =
  | 'vocab_hint'
  | 'quiz_hint'
  | 'remove_wrong'
  | 'extra_attempt'
  | 'bonus_vocab_pack';

export interface ShopItem {
  id: ShopItemId;
  name: string;
  description: string;
  cost: number;
}

export interface Transaction {
  id: string;
  timestamp: string;
  type: 'earn' | 'spend';
  amount: number;
  description: string;
}

export interface AssessmentRecord {
  id: string;
  date: string;
  score: number;
  total: number;
  percentage: number;
  estimatedLevel: CEFRLevel;
  sectionBreakdown: {
    vocabulary: number;
    grammar: number;
    reading: number;
    usage: number;
  };
}

export interface MovieProgress {
  movieId: string;
  currentStage: 1 | 2 | 3;
  highestUnlockedStage: 1 | 2 | 3;
  revealedVocabIds: string[];
  studiedVocabIds: string[];
  usedVocabHintIds: string[];
  bonusPackUnlocked: boolean;
  predictions: Record<string, string>;
  watchedConfirmed: boolean;
  vocabQuizScore: number | null;
  vocabQuizTotal: number | null;
  comprehensionQuizScore: number | null;
  comprehensionQuizTotal: number | null;
  lastQuizPercentage: number | null;
  extraAttemptsAvailable: number;
  completed: boolean;
  completedAt: string | null;
}

export type AchievementId =
  | 'first_movie'
  | 'vocab_explorer'
  | 'perfect_score'
  | 'movie_explorer'
  | 'streak_7'
  | 'words_20'
  | 'words_50'
  | 'words_100';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  xpReward: number;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  minutes: number;
  wordsStudied: number;
  quizzesCompleted: number;
}

export interface StudentState {
  displayName: string;
  estimatedLevel: CEFRLevel | null;
  cineCoins: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  claimedRewards: string[];
  transactions: Transaction[];
  inventory: Record<ShopItemId, number>;
  movieProgress: Record<string, MovieProgress>;
  assessments: AssessmentRecord[];
  unlockedAchievements: AchievementId[];
  dailyActivity: Record<string, DailyActivity>;
  totalStudySeconds: number;
}

export interface VideoOverride {
  youtubeId: string | null;
  customUrl?: string;
  videoTitle: string;
  videoSource: string;
  videoStatus: VideoStatus;
}
