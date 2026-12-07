import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Coins, Flame, Lock, ShoppingBag, TrendingUp, User } from 'lucide-react';
import type { Movie, ShopItemId, StudentState } from '../types/cineglish';
import {
  ACHIEVEMENTS,
  SHOP_ITEMS,
  computeAverageQuizScore,
  computeCompletedMoviesCount,
  computeLearnedWordsCount,
} from '../utils/gamification';
import type { AppView } from './Navbar';

export type HubTab = 'profile' | 'progress' | 'coins' | 'shop' | 'achievements';

interface StudentHubPageProps {
  movies: Movie[];
  studentState: StudentState;
  initialTab?: HubTab;
  onUpdateName: (name: string) => void;
  onBuyShopItem: (itemId: ShopItemId) => { ok: boolean; error?: string };
  onSelectMovie: (movieId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function StudentHubPage({
  movies,
  studentState,
  initialTab = 'profile',
  onUpdateName,
  onBuyShopItem,
  onSelectMovie,
  onNavigate,
}: StudentHubPageProps) {
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [nameInput, setNameInput] = useState(studentState.displayName);
  const [nameSavedMsg, setNameSavedMsg] = useState(false);
  const [shopFeedback, setShopFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const completedMoviesCount = computeCompletedMoviesCount(studentState);
  const learnedWordsCount = computeLearnedWordsCount(studentState);
  const averageScore = computeAverageQuizScore(studentState);

  const completedMoviesList = useMemo(() => {
    return Object.values(studentState.movieProgress)
      .filter((p) => p.completed)
      .map((p) => ({
        progress: p,
        movie: movies.find((m) => m.id === p.movieId),
      }))
      .filter((entry): entry is { progress: typeof entry.progress; movie: Movie } => Boolean(entry.movie));
  }, [studentState.movieProgress, movies]);

  // Real weekly activity (last 7 days from dailyActivity)
  const weeklyDays = useMemo(() => {
    const out: Array<{ label: string; iso: string; minutes: number; words: number }> = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${day}`;
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const act = studentState.dailyActivity[iso];
      out.push({
        label,
        iso,
        minutes: act ? act.minutes : 0,
        words: act ? act.wordsStudied : 0,
      });
    }
    return out;
  }, [studentState.dailyActivity]);

  const maxWeeklyMinutes = Math.max(10, ...weeklyDays.map((d) => d.minutes));

  const accuracyStats = useMemo(() => {
    const vocabScores = Object.values(studentState.movieProgress).filter(
      (p) => p.vocabQuizScore !== null && p.vocabQuizTotal
    );
    const compScores = Object.values(studentState.movieProgress).filter(
      (p) => p.comprehensionQuizScore !== null && p.comprehensionQuizTotal
    );

    const vocabPct =
      vocabScores.length === 0
        ? 0
        : Math.round(
            (vocabScores.reduce((s, p) => s + (p.vocabQuizScore || 0), 0) /
              vocabScores.reduce((s, p) => s + (p.vocabQuizTotal || 1), 0)) *
              100
          );
    const compPct =
      compScores.length === 0
        ? 0
        : Math.round(
            (compScores.reduce((s, p) => s + (p.comprehensionQuizScore || 0), 0) /
              compScores.reduce((s, p) => s + (p.comprehensionQuizTotal || 1), 0)) *
              100
          );

    return { vocabPct, compPct, hasVocab: vocabScores.length > 0, hasComp: compScores.length > 0 };
  }, [studentState.movieProgress]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    onUpdateName(cleaned);
    setNameSavedMsg(true);
    setTimeout(() => setNameSavedMsg(false), 2500);
  };

  const handlePurchase = (itemId: ShopItemId, name: string) => {
    const res = onBuyShopItem(itemId);
    if (res.ok) {
      setShopFeedback({ ok: true, msg: `Purchased "${name}". You can use it inside any movie lesson.` });
    } else {
      setShopFeedback({ ok: false, msg: res.error || 'Purchase could not be completed.' });
    }
  };

  const tabs: Array<{ id: HubTab; label: string }> = [
    { id: 'profile', label: 'My Profile' },
    { id: 'progress', label: 'My Progress' },
    { id: 'coins', label: 'CineCoins' },
    { id: 'shop', label: 'Cineglish Shop' },
    { id: 'achievements', label: 'Achievements' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-amber-400">Student Dashboard</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            {studentState.displayName}’s Learning Hub
          </h1>
          <p className="text-xs text-slate-400">
            Progress, XP, and virtual CineCoins are saved locally in this browser prototype. Cloud accounts and sync require a backend in a future version.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
          <div className="rounded-lg border border-white/10 bg-[#111726] px-4 py-2">
            <span className="text-xs text-slate-400 mr-2">CineCoins</span>
            <span className="font-mono font-bold text-amber-400">{studentState.cineCoins}</span>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#111726] px-4 py-2">
            <span className="text-xs text-slate-400 mr-2">Total XP</span>
            <span className="font-mono font-bold text-white">{studentState.xp}</span>
          </div>
        </div>
      </div>

      {/* Segmented Navigation */}
      <div
        role="tablist"
        aria-label="Student hub sections"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#111726] p-1.5"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-amber-400 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: MY PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveName}
              className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4 lg:col-span-5"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <User className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Student Display Name</span>
              </div>
              <div>
                <label htmlFor="display-name-input" className="block text-xs text-slate-400 mb-1.5">
                  Personalize your dashboard
                </label>
                <div className="flex gap-2">
                  <input
                    id="display-name-input"
                    type="text"
                    maxLength={32}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="flex-1 rounded-lg border border-white/15 bg-[#090D16] px-3.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
                  >
                    Save
                  </button>
                </div>
                {nameSavedMsg && (
                  <p className="mt-2 text-xs text-emerald-400">Name updated.</p>
                )}
              </div>

              <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Estimated Level (Unofficial)</div>
                  <div className="mt-0.5 font-display text-xl font-bold text-white">
                    {studentState.estimatedLevel ?? 'Not tested yet'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('assessment')}
                  className="rounded-lg border border-amber-400/50 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/20 whitespace-nowrap shrink-0"
                >
                  {studentState.estimatedLevel ? 'Retake Test' : 'Take Placement Test'}
                </button>
              </div>
            </form>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">CineCoins Balance</div>
                <div className="mt-2 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {studentState.cineCoins}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">Total XP Earned</div>
                <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {studentState.xp}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">Learning Streak</div>
                <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {studentState.streakDays} days
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">Completed Movies</div>
                <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {completedMoviesCount}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">Words Studied</div>
                <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {learnedWordsCount}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <div className="text-xs text-slate-400">Avg. Quiz Score</div>
                <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {averageScore}%
                </div>
              </div>
            </div>
          </div>

          {/* Completed Movies List */}
          <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Completed Movies</h2>
            {completedMoviesList.length === 0 ? (
              <div className="text-sm text-slate-400">
                You haven’t completed a full movie lesson yet.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="text-amber-400 underline hover:text-amber-300"
                >
                  Choose a movie to begin
                </button>
                .
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {completedMoviesList.map(({ movie, progress }) => (
                  <div
                    key={movie.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090D16] px-4 py-3"
                  >
                    <div>
                      <div className="font-medium text-white text-sm">{movie.title}</div>
                      <div className="text-xs text-slate-400 tabular-nums">
                        Score: {progress.lastQuizPercentage ?? 0}% · {progress.studiedVocabIds.length} {progress.studiedVocabIds.length === 1 ? 'word' : 'words'} studied
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectMovie(movie.id)}
                      className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/5 whitespace-nowrap shrink-0"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY PROGRESS */}
      {activeTab === 'progress' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Weekly Activity Chart */}
            <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <TrendingUp className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Weekly Activity (Minutes)</span>
                </div>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  Total tracked: {Math.round(studentState.totalStudySeconds / 60)} min
                </span>
              </div>

              <div className="flex h-44 items-end gap-3 pt-4">
                {weeklyDays.map((day) => {
                  const barHeight = Math.max(4, Math.round((day.minutes / maxWeeklyMinutes) * 100));
                  return (
                    <div key={day.iso} className="flex flex-1 flex-col items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {day.minutes}m
                      </span>
                      <div className="flex h-28 w-full items-end rounded-md bg-white/5 p-1">
                        <div
                          className="w-full rounded-sm bg-amber-400 transition-all"
                          style={{ height: `${day.minutes === 0 ? 4 : barHeight}%`, opacity: day.minutes === 0 ? 0.25 : 1 }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Accuracy & Streak */}
            <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>Quiz Accuracy & Consistency</span>
                </div>
                <span className="font-mono text-xs text-amber-300 tabular-nums">
                  {studentState.streakDays}-day streak
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">Vocabulary Quiz Accuracy</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {accuracyStats.hasVocab ? `${accuracyStats.vocabPct}%` : 'No quizzes yet'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${accuracyStats.vocabPct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">Movie Comprehension Accuracy</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {accuracyStats.hasComp ? `${accuracyStats.compPct}%` : 'No quizzes yet'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${accuracyStats.compPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                  <div>
                    <div className="text-slate-400">Movies Completed</div>
                    <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                      {completedMoviesCount} / {movies.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Vocabulary Mastered</div>
                    <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                      {learnedWordsCount} {learnedWordsCount === 1 ? 'word' : 'words'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Assessment History */}
          <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                English Level Assessment History
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('assessment')}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300"
              >
                Take / Retake Test →
              </button>
            </div>
            {studentState.assessments.length === 0 ? (
              <p className="text-sm text-slate-400">
                No placement tests recorded yet. Complete the 12-question assessment to track your CEFR level over time.
              </p>
            ) : (
              <div className="space-y-2.5">
                {studentState.assessments.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#090D16] px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-amber-300">
                      Estimated {a.estimatedLevel}
                    </span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {a.score}/{a.total} ({a.percentage}%)
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {new Date(a.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CINECOINS & TRANSACTION HISTORY */}
      {activeTab === 'coins' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-white/10 bg-[#111726] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span>Virtual Reward Currency</span>
              </div>
              <div className="font-mono text-3xl font-bold text-white tabular-nums">
                {studentState.cineCoins} CineCoins
              </div>
              <p className="text-xs text-slate-400">
                CineCoins are virtual, non-transferable rewards with no real monetary value. XP tracks long-term growth separately and is never spent.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
            >
              Visit Cineglish Shop
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">How You Earn CineCoins</h2>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">Complete Movie Lesson</span>
                <span className="font-mono font-semibold text-amber-400">+30 CC</span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">Comprehension Quiz</span>
                <span className="font-mono font-semibold text-amber-400">+15 CC</span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">Vocabulary Quiz</span>
                <span className="font-mono font-semibold text-amber-400">+10 CC</span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">100% Quiz Bonus</span>
                <span className="font-mono font-semibold text-amber-400">+10 CC</span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">Daily Learning Goal</span>
                <span className="font-mono font-semibold text-amber-400">+5 CC</span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090D16] p-3.5 flex justify-between">
                <span className="text-slate-300">Placement Test</span>
                <span className="font-mono font-semibold text-amber-400">+15 CC</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Transaction History</h2>
            <div className="space-y-2">
              {studentState.transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#090D16] px-4 py-3 text-sm"
                >
                  <div>
                    <div className="text-slate-200">{tx.description}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {new Date(tx.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      tx.type === 'earn' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'earn' ? `+${tx.amount}` : `-${tx.amount}`} CC
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CINEGLISH SHOP */}
      {activeTab === 'shop' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111726] p-5">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Cineglish Learning Shop
                </h2>
                <p className="text-xs text-slate-400">
                  Spend your earned CineCoins on practical study boosts used inside lessons and quizzes.
                </p>
              </div>
            </div>
            <div className="font-mono text-lg font-bold text-amber-400 tabular-nums">
              Balance: {studentState.cineCoins} CC
            </div>
          </div>

          {shopFeedback && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-sm ${
                shopFeedback.ok
                  ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
                  : 'border-rose-400/40 bg-rose-400/10 text-rose-200'
              }`}
            >
              {shopFeedback.msg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SHOP_ITEMS.map((item) => {
              const owned = studentState.inventory[item.id] || 0;
              const affordable = studentState.cineCoins >= item.cost;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111726] p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-amber-400 tabular-nums">
                        {item.cost} CineCoins
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        Owned: {owned}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {item.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => handlePurchase(item.id, item.name)}
                    className={`mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                      affordable
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                    }`}
                  >
                    {affordable ? `Buy for ${item.cost} CC` : `Need ${item.cost - studentState.cineCoins} more CC`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              Achievements ({studentState.unlockedAchievements.length} / {ACHIEVEMENTS.length} Unlocked)
            </h2>
            <span className="font-mono text-sm text-amber-400 tabular-nums">
              Total XP: {studentState.xp}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = studentState.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-xl border p-5 space-y-2.5 ${
                    unlocked
                      ? 'border-amber-400/40 bg-amber-400/10'
                      : 'border-white/10 bg-[#111726] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {unlocked ? (
                      <Award className="h-5 w-5 text-amber-400" aria-hidden="true" />
                    ) : (
                      <Lock className="h-5 w-5 text-slate-500" aria-hidden="true" />
                    )}
                    <span className="font-mono text-xs text-slate-300 tabular-nums">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {ach.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {ach.description}
                  </p>
                  <div className="pt-1 text-xs font-medium">
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">Locked</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
