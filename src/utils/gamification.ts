import type {
  AchievementDefinition,
  AchievementId,
  CEFRLevel,
  MovieProgress,
  ShopItem,
  ShopItemId,
  StudentState,
} from '../types/cineglish';

export const REWARDS = {
  MOVIE_LESSON_COMPLETE: { coins: 30, xp: 60 },
  VOCAB_QUIZ_COMPLETE: { coins: 10, xp: 25 },
  COMPREHENSION_QUIZ_COMPLETE: { coins: 15, xp: 35 },
  PERFECT_QUIZ_BONUS: { coins: 10, xp: 25 },
  DAILY_GOAL_COMPLETE: { coins: 5, xp: 15 },
  PLACEMENT_TEST_COMPLETE: { coins: 15, xp: 30 },
} as const;

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'vocab_hint',
    name: 'Vocabulary Hint',
    description: 'Reveals an extra memory tip or context clue for a challenging word in Stage 1.',
    cost: 10,
  },
  {
    id: 'quiz_hint',
    name: 'Quiz Hint',
    description: 'Shows a helpful clue on a difficult quiz question without giving away the answer.',
    cost: 15,
  },
  {
    id: 'remove_wrong',
    name: 'Remove One Wrong Answer',
    description: 'Eliminates one incorrect multiple-choice option during a movie quiz.',
    cost: 20,
  },
  {
    id: 'extra_attempt',
    name: 'Extra Quiz Attempt',
    description: 'Grants an extra scored retry on any completed movie quiz.',
    cost: 25,
  },
  {
    id: 'bonus_vocab_pack',
    name: 'Bonus Vocabulary Pack',
    description: 'Unlocks 4 bonus movie words and extra practice on a completed film.',
    cost: 30,
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_movie',
    title: 'First Screening',
    description: 'Complete your first full Cineglish movie lesson.',
    xpReward: 50,
  },
  {
    id: 'vocab_explorer',
    title: 'Vocabulary Explorer',
    description: 'Study at least 10 new English words across movies.',
    xpReward: 40,
  },
  {
    id: 'perfect_score',
    title: 'Perfect Take',
    description: 'Achieve 100% on any movie quiz.',
    xpReward: 75,
  },
  {
    id: 'movie_explorer',
    title: 'Cinema Explorer',
    description: 'Complete 5 different movie lessons.',
    xpReward: 120,
  },
  {
    id: 'streak_7',
    title: '7-Day Streak',
    description: 'Practice English with Cineglish 7 days in a row.',
    xpReward: 150,
  },
  {
    id: 'words_20',
    title: '20 Words Mastered',
    description: 'Study 20 vocabulary words across the catalog.',
    xpReward: 60,
  },
  {
    id: 'words_50',
    title: '50 Words Mastered',
    description: 'Study 50 vocabulary words across the catalog.',
    xpReward: 120,
  },
  {
    id: 'words_100',
    title: '100 Words Mastered',
    description: 'Study 100 vocabulary words across the catalog.',
    xpReward: 250,
  },
];

export function createInitialStudentState(displayName = 'Student'): StudentState {
  return {
    displayName,
    estimatedLevel: null,
    cineCoins: 20, // Starter welcome coins (non-transferable, prototype virtual reward)
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    claimedRewards: [],
    transactions: [
      {
        id: 'welcome_starter',
        timestamp: new Date().toISOString(),
        type: 'earn',
        amount: 20,
        description: 'Welcome starter CineCoins for joining Cineglish',
      },
    ],
    inventory: {
      vocab_hint: 0,
      quiz_hint: 0,
      remove_wrong: 0,
      extra_attempt: 0,
      bonus_vocab_pack: 0,
    },
    movieProgress: {},
    assessments: [],
    unlockedAchievements: [],
    dailyActivity: {},
    totalStudySeconds: 0,
  };
}

export function createEmptyMovieProgress(movieId: string): MovieProgress {
  return {
    movieId,
    currentStage: 1,
    highestUnlockedStage: 1,
    revealedVocabIds: [],
    studiedVocabIds: [],
    usedVocabHintIds: [],
    bonusPackUnlocked: false,
    predictions: {},
    watchedConfirmed: false,
    vocabQuizScore: null,
    vocabQuizTotal: null,
    comprehensionQuizScore: null,
    comprehensionQuizTotal: null,
    lastQuizPercentage: null,
    extraAttemptsAvailable: 0,
    completed: false,
    completedAt: null,
  };
}

export function calculateQuizPercentage(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(correct, total)) / total) * 100);
}

export function estimateCEFRFromScore(correct: number, total: number): CEFRLevel {
  const pct = calculateQuizPercentage(correct, total);
  if (pct >= 85) return 'B2';
  if (pct >= 60) return 'B1';
  if (pct >= 35) return 'A2';
  return 'A1';
}

export function awardOnce(
  state: StudentState,
  rewardKey: string,
  coins: number,
  xp: number,
  description: string,
  timestamp = new Date().toISOString()
): { nextState: StudentState; granted: boolean } {
  if (state.claimedRewards.includes(rewardKey)) {
    return { nextState: state, granted: false };
  }

  const nextTransactions =
    coins > 0
      ? [
          {
            id: `tx_${rewardKey}_${Date.now()}`,
            timestamp,
            type: 'earn' as const,
            amount: coins,
            description,
          },
          ...state.transactions,
        ]
      : state.transactions;

  return {
    granted: true,
    nextState: {
      ...state,
      cineCoins: state.cineCoins + Math.max(0, coins),
      xp: state.xp + Math.max(0, xp),
      claimedRewards: [...state.claimedRewards, rewardKey],
      transactions: nextTransactions,
    },
  };
}

export function purchaseShopItem(
  state: StudentState,
  itemId: ShopItemId,
  timestamp = new Date().toISOString()
): { nextState: StudentState; ok: boolean; error?: string } {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) {
    return { nextState: state, ok: false, error: 'Item not found.' };
  }
  if (state.cineCoins < item.cost) {
    return {
      nextState: state,
      ok: false,
      error: `Not enough CineCoins. You need ${item.cost} CineCoins.`,
    };
  }
  const newBalance = state.cineCoins - item.cost;
  if (newBalance < 0) {
    return { nextState: state, ok: false, error: 'Balance cannot be negative.' };
  }

  return {
    ok: true,
    nextState: {
      ...state,
      cineCoins: newBalance,
      inventory: {
        ...state.inventory,
        [itemId]: (state.inventory[itemId] || 0) + 1,
      },
      transactions: [
        {
          id: `spend_${itemId}_${Date.now()}`,
          timestamp,
          type: 'spend',
          amount: item.cost,
          description: `Purchased ${item.name}`,
        },
        ...state.transactions,
      ],
    },
  };
}

export function consumeInventoryItem(
  state: StudentState,
  itemId: ShopItemId
): { nextState: StudentState; ok: boolean } {
  const current = state.inventory[itemId] || 0;
  if (current <= 0) {
    return { nextState: state, ok: false };
  }
  return {
    ok: true,
    nextState: {
      ...state,
      inventory: {
        ...state.inventory,
        [itemId]: current - 1,
      },
    },
  };
}

export function computeLearnedWordsCount(state: StudentState): number {
  const unique = new Set<string>();
  for (const progress of Object.values(state.movieProgress)) {
    for (const wordId of progress.studiedVocabIds) {
      unique.add(`${progress.movieId}:${wordId}`);
    }
  }
  return unique.size;
}

export function computeCompletedMoviesCount(state: StudentState): number {
  return Object.values(state.movieProgress).filter((p) => p.completed).length;
}

export function computeAverageQuizScore(state: StudentState): number {
  const scores = Object.values(state.movieProgress)
    .map((p) => p.lastQuizPercentage)
    .filter((s): s is number => typeof s === 'number');
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
}

export function evaluateAchievements(state: StudentState): {
  nextState: StudentState;
  newlyUnlocked: AchievementId[];
} {
  const completedCount = computeCompletedMoviesCount(state);
  const wordsCount = computeLearnedWordsCount(state);
  const hasPerfectScore = Object.values(state.movieProgress).some(
    (p) => p.lastQuizPercentage === 100
  );

  const checks: Record<AchievementId, boolean> = {
    first_movie: completedCount >= 1,
    vocab_explorer: wordsCount >= 10,
    perfect_score: hasPerfectScore,
    movie_explorer: completedCount >= 5,
    streak_7: state.streakDays >= 7,
    words_20: wordsCount >= 20,
    words_50: wordsCount >= 50,
    words_100: wordsCount >= 100,
  };

  const newlyUnlocked: AchievementId[] = [];
  let bonusXp = 0;

  for (const def of ACHIEVEMENTS) {
    if (checks[def.id] && !state.unlockedAchievements.includes(def.id)) {
      newlyUnlocked.push(def.id);
      bonusXp += def.xpReward;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextState: state, newlyUnlocked: [] };
  }

  return {
    newlyUnlocked,
    nextState: {
      ...state,
      xp: state.xp + bonusXp,
      unlockedAchievements: [...state.unlockedAchievements, ...newlyUnlocked],
    },
  };
}

export function updateLearningStreak(
  state: StudentState,
  todayISO: string
): StudentState {
  if (!state.lastActiveDate) {
    return {
      ...state,
      streakDays: 1,
      lastActiveDate: todayISO,
    };
  }
  if (state.lastActiveDate === todayISO) {
    return state;
  }

  const prev = new Date(`${state.lastActiveDate}T00:00:00Z`);
  const curr = new Date(`${todayISO}T00:00:00Z`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);

  return {
    ...state,
    streakDays: diffDays === 1 ? state.streakDays + 1 : 1,
    lastActiveDate: todayISO,
  };
}

export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/');
      const embedIdx = parts.indexOf('embed');
      if (embedIdx >= 0 && parts[embedIdx + 1]) {
        const id = parts[embedIdx + 1].slice(0, 11);
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}
