import type { Movie, StudentState, VideoOverride } from '../types/cineglish';
import { createInitialStudentState } from './gamification';

const STATE_KEY = 'cineglish_student_state_v1';
const VIDEO_OVERRIDES_KEY = 'cineglish_video_overrides_v1';

export function loadStudentState(): StudentState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialStudentState();
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    const base = createInitialStudentState(parsed.displayName || 'Student');
    return {
      ...base,
      ...parsed,
      inventory: {
        ...base.inventory,
        ...(parsed.inventory || {}),
      },
      movieProgress: parsed.movieProgress || {},
      assessments: parsed.assessments || [],
      unlockedAchievements: parsed.unlockedAchievements || [],
      claimedRewards: parsed.claimedRewards || [],
      transactions: parsed.transactions || base.transactions,
      dailyActivity: parsed.dailyActivity || {},
    };
  } catch {
    return createInitialStudentState();
  }
}

export function saveStudentState(state: StudentState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota failures gracefully in prototype mode
  }
}

export function loadVideoOverrides(): Record<string, VideoOverride> {
  try {
    const raw = localStorage.getItem(VIDEO_OVERRIDES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, VideoOverride>;
  } catch {
    return {};
  }
}

export function saveVideoOverrides(overrides: Record<string, VideoOverride>): void {
  try {
    localStorage.setItem(VIDEO_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage errors
  }
}

export function getResolvedMovieVideo(
  movie: Movie,
  overrides: Record<string, VideoOverride>
): {
  youtubeId: string | null;
  customUrl?: string;
  videoTitle: string;
  videoSource: string;
  videoStatus: Movie['videoStatus'];
} {
  const override = overrides[movie.id];
  if (override) {
    return override;
  }
  return {
    youtubeId: movie.youtubeId,
    videoTitle: movie.videoTitle,
    videoSource: movie.videoSource,
    videoStatus: movie.videoStatus,
  };
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
