import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Coins,
  Eye,
  Film,
  HelpCircle,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Settings,
  ShieldAlert,
  Sparkles,
  Wand2,
  XCircle,
} from 'lucide-react';
import type {
  Movie,
  MovieProgress,
  ShopItemId,
  StudentState,
  VideoOverride,
  VideoStatus,
  VocabItem,
} from '../types/cineglish';
import { calculateQuizPercentage, extractYouTubeVideoId } from '../utils/gamification';
import { getResolvedMovieVideo } from '../utils/storage';
import { MoviePoster } from './MoviePoster';

const MOOD_IMAGE_MAP = {
  castle: '/src/assets/images/poster_fantasy_magic_1796653453131.jpg',
  city: '/src/assets/images/poster_scifi_cosmos_1796653467705.jpg',
  forest: '/src/assets/images/poster_animation_wonder_1796653460772.jpg',
  street: '/src/assets/images/poster_comedy_mystery_1796653455435.jpg',
} as const;

interface MovieLearningPageProps {
  movie: Movie;
  progress: MovieProgress;
  studentState: StudentState;
  videoOverrides: Record<string, VideoOverride>;
  onBackToCatalog: () => void;
  onUpdateProgress: (movieId: string, updater: (prev: MovieProgress) => MovieProgress) => void;
  onUseOrBuyPowerUp: (itemId: ShopItemId) => { ok: boolean; msg: string };
  onCompleteQuiz: (payload: {
    movieId: string;
    vocabCorrect: number;
    vocabTotal: number;
    compCorrect: number;
    compTotal: number;
    percentage: number;
  }) => { coinsEarned: number; xpEarned: number; notes: string[] };
  onSaveVideoOverride: (movieId: string, override: VideoOverride | null) => void;
  onRecordStudySeconds: (seconds: number) => void;
}

export function MovieLearningPage({
  movie,
  progress,
  studentState,
  videoOverrides,
  onBackToCatalog,
  onUpdateProgress,
  onUseOrBuyPowerUp,
  onCompleteQuiz,
  onSaveVideoOverride,
  onRecordStudySeconds,
}: MovieLearningPageProps) {
  const [translationLang, setTranslationLang] = useState<'none' | 'kz' | 'ru' | 'both'>('both');
  const [powerUpMessage, setPowerUpMessage] = useState<string | null>(null);

  // Stage 2 Admin video configuration state
  const resolvedVideo = getResolvedMovieVideo(movie, videoOverrides);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUrlInput, setAdminUrlInput] = useState(
    resolvedVideo.customUrl || (resolvedVideo.youtubeId ? `https://www.youtube.com/watch?v=${resolvedVideo.youtubeId}` : '')
  );
  const [adminTitleInput, setAdminTitleInput] = useState(resolvedVideo.videoTitle);
  const [adminSourceInput, setAdminSourceInput] = useState(resolvedVideo.videoSource);
  const [adminStatusInput, setAdminStatusInput] = useState<VideoStatus>(resolvedVideo.videoStatus);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // Stage 3 Interactive Matching + Quiz state
  const matchingWords = useMemo(() => movie.vocabulary.slice(0, 4), [movie.vocabulary]);
  const shuffledDefs = useMemo(() => {
    // Deterministic permutation so definitions aren't in 1:1 order
    return [matchingWords[2], matchingWords[0], matchingWords[3], matchingWords[1]].filter(Boolean);
  }, [matchingWords]);

  const [selectedMatchWordId, setSelectedMatchWordId] = useState<string | null>(null);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [revealedQuizHints, setRevealedQuizHints] = useState<Record<string, boolean>>({});
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, number[]>>({});
  const [quizValidationErr, setQuizValidationErr] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<{
    correct: number;
    total: number;
    percentage: number;
    coinsEarned: number;
    xpEarned: number;
    notes: string[];
  } | null>(null);

  // Sync admin inputs when switching movies
  useEffect(() => {
    const v = getResolvedMovieVideo(movie, videoOverrides);
    setAdminUrlInput(v.customUrl || (v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : ''));
    setAdminTitleInput(v.videoTitle);
    setAdminSourceInput(v.videoSource);
    setAdminStatusInput(v.videoStatus);
    setAdminNotice(null);
    setSelectedMatchWordId(null);
    setMatchedWordIds([]);
    setMatchMistakes(0);
    setMatchFeedback(null);
    setQuizAnswers({});
    setRevealedQuizHints({});
    setEliminatedOptions({});
    setQuizValidationErr(null);
    setQuizResult(null);
  }, [movie.id]);

  // Track real active study time every 15 seconds while on learning page
  useEffect(() => {
    const timer = window.setInterval(() => {
      onRecordStudySeconds(15);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [onRecordStudySeconds]);

  const setStage = (stage: 1 | 2 | 3) => {
    if (stage > progress.highestUnlockedStage) return;
    onUpdateProgress(movie.id, (prev) => ({ ...prev, currentStage: stage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unlockAndGoToStage = (stage: 2 | 3) => {
    onUpdateProgress(movie.id, (prev) => ({
      ...prev,
      currentStage: stage,
      highestUnlockedStage: Math.max(prev.highestUnlockedStage, stage) as 1 | 2 | 3,
      watchedConfirmed: stage === 3 ? true : prev.watchedConfirmed,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleRevealVocab = (vocabId: string) => {
    onUpdateProgress(movie.id, (prev) => {
      const exists = prev.revealedVocabIds.includes(vocabId);
      return {
        ...prev,
        revealedVocabIds: exists
          ? prev.revealedVocabIds.filter((id) => id !== vocabId)
          : [...prev.revealedVocabIds, vocabId],
      };
    });
  };

  const toggleStudiedVocab = (vocabId: string) => {
    onUpdateProgress(movie.id, (prev) => {
      const exists = prev.studiedVocabIds.includes(vocabId);
      return {
        ...prev,
        studiedVocabIds: exists
          ? prev.studiedVocabIds.filter((id) => id !== vocabId)
          : [...prev.studiedVocabIds, vocabId],
      };
    });
  };

  const handleUseVocabHint = (vocabId: string) => {
    if (progress.usedVocabHintIds.includes(vocabId)) return;
    const res = onUseOrBuyPowerUp('vocab_hint');
    setPowerUpMessage(res.msg);
    if (res.ok) {
      onUpdateProgress(movie.id, (prev) => ({
        ...prev,
        usedVocabHintIds: [...prev.usedVocabHintIds, vocabId],
      }));
    }
  };

  const handleUnlockBonusVocab = () => {
    if (progress.bonusPackUnlocked) return;
    const res = onUseOrBuyPowerUp('bonus_vocab_pack');
    setPowerUpMessage(res.msg);
    if (res.ok) {
      onUpdateProgress(movie.id, (prev) => ({
        ...prev,
        bonusPackUnlocked: true,
      }));
    }
  };

  const handlePredictionChange = (promptId: string, value: string) => {
    onUpdateProgress(movie.id, (prev) => ({
      ...prev,
      predictions: {
        ...prev.predictions,
        [promptId]: value,
      },
    }));
  };

  const handleSaveAdminVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = adminUrlInput.trim();
    const ytId = trimmedUrl ? extractYouTubeVideoId(trimmedUrl) : null;
    const isDirectVideo =
      Boolean(trimmedUrl) &&
      !ytId &&
      (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://'));

    onSaveVideoOverride(movie.id, {
      youtubeId: ytId,
      customUrl: isDirectVideo ? trimmedUrl : undefined,
      videoTitle: adminTitleInput.trim() || movie.videoTitle,
      videoSource: adminSourceInput.trim() || movie.videoSource,
      videoStatus: adminStatusInput,
    });
    setAdminNotice('Video source configuration saved locally.');
  };

  const handleResetAdminVideo = () => {
    onSaveVideoOverride(movie.id, null);
    setAdminUrlInput(movie.youtubeId ? `https://www.youtube.com/watch?v=${movie.youtubeId}` : '');
    setAdminTitleInput(movie.videoTitle);
    setAdminSourceInput(movie.videoSource);
    setAdminStatusInput(movie.videoStatus);
    setAdminNotice('Restored default catalog video settings.');
  };

  // Matching handler
  const handleSelectDefinition = (defWordId: string) => {
    if (!selectedMatchWordId) {
      setMatchFeedback('First select a vocabulary word on the left.');
      return;
    }
    if (matchedWordIds.includes(defWordId)) return;

    if (selectedMatchWordId === defWordId) {
      setMatchedWordIds((prev) => [...prev, defWordId]);
      setSelectedMatchWordId(null);
      setMatchFeedback('Matched correctly!');
    } else {
      setMatchMistakes((m) => m + 1);
      setMatchFeedback('Not a match — check the definition again.');
    }
  };

  // Quiz power-ups
  const handleUseQuizHint = (qId: string) => {
    if (revealedQuizHints[qId]) return;
    const res = onUseOrBuyPowerUp('quiz_hint');
    setPowerUpMessage(res.msg);
    if (res.ok) {
      setRevealedQuizHints((prev) => ({ ...prev, [qId]: true }));
    }
  };

  const handleRemoveWrongAnswer = (qId: string, correctIdx: number, totalOpts: number) => {
    const already = eliminatedOptions[qId] || [];
    const availableWrong = Array.from({ length: totalOpts }, (_, i) => i).filter(
      (i) => i !== correctIdx && !already.includes(i)
    );
    if (availableWrong.length === 0) return;

    const res = onUseOrBuyPowerUp('remove_wrong');
    setPowerUpMessage(res.msg);
    if (res.ok) {
      const toHide = availableWrong[0];
      setEliminatedOptions((prev) => ({
        ...prev,
        [qId]: [...already, toHide],
      }));
      if (quizAnswers[qId] === toHide) {
        setQuizAnswers((prev) => {
          const copy = { ...prev };
          delete copy[qId];
          return copy;
        });
      }
    }
  };

  const handleSubmitQuiz = () => {
    const allAnswered = movie.quizQuestions.every((q) => typeof quizAnswers[q.id] === 'number');
    if (!allAnswered || matchedWordIds.length < matchingWords.length) {
      setQuizValidationErr(
        `Please complete all ${matchingWords.length} word matches and answer all ${movie.quizQuestions.length} quiz questions before submitting.`
      );
      return;
    }

    setQuizValidationErr(null);

    let vocabCorrect = matchMistakes === 0 ? 1 : 0;
    const vocabTotal =
      1 + movie.quizQuestions.filter((q) => q.category === 'vocabulary').length;
    let compCorrect = 0;
    const compTotal = movie.quizQuestions.filter((q) => q.category === 'comprehension').length;

    for (const q of movie.quizQuestions) {
      const isRight = quizAnswers[q.id] === q.correctIndex;
      if (q.category === 'vocabulary' && isRight) vocabCorrect += 1;
      if (q.category === 'comprehension' && isRight) compCorrect += 1;
    }

    const totalCorrect = vocabCorrect + compCorrect;
    const totalQuestions = vocabTotal + compTotal;
    const percentage = calculateQuizPercentage(totalCorrect, totalQuestions);

    const payout = onCompleteQuiz({
      movieId: movie.id,
      vocabCorrect,
      vocabTotal,
      compCorrect,
      compTotal,
      percentage,
    });

    setQuizResult({
      correct: totalCorrect,
      total: totalQuestions,
      percentage,
      ...payout,
    });
  };

  const handleRetryQuiz = () => {
    if (progress.completed && studentState.inventory.extra_attempt > 0) {
      onUseOrBuyPowerUp('extra_attempt');
    }
    setQuizAnswers({});
    setMatchedWordIds([]);
    setSelectedMatchWordId(null);
    setMatchMistakes(0);
    setMatchFeedback(null);
    setQuizResult(null);
    setQuizValidationErr(null);
  };

  const renderVocabCard = (item: VocabItem, isBonus = false) => {
    const revealed = progress.revealedVocabIds.includes(item.id);
    const studied = progress.studiedVocabIds.includes(item.id);
    const hintShown = progress.usedVocabHintIds.includes(item.id);

    return (
      <div
        key={item.id}
        className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
          studied
            ? 'border-emerald-400/40 bg-emerald-950/15'
            : 'border-white/10 bg-[#111726]'
        }`}
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-bold text-white">{item.word}</h3>
              <span className="text-xs text-amber-300/90">
                {item.partOfSpeech}
                {isBonus ? ' · Bonus Pack' : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleStudiedVocab(item.id)}
              aria-pressed={studied}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                studied
                  ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{studied ? 'Studied' : 'Mark Studied'}</span>
            </button>
          </div>

          {revealed ? (
            <div className="space-y-2.5 border-t border-white/10 pt-3">
              <p className="text-sm leading-relaxed text-slate-100">{item.definition}</p>
              <p className="text-xs italic leading-relaxed text-slate-300">
                “{item.example}”
              </p>
              {translationLang !== 'none' && (
                <div className="space-y-1 rounded-lg bg-[#090D16] px-3 py-2 text-xs text-slate-300">
                  {(translationLang === 'kz' || translationLang === 'both') && (
                    <div>
                      <span className="font-semibold text-amber-300">KZ:</span> {item.kazakh}
                    </div>
                  )}
                  {(translationLang === 'ru' || translationLang === 'both') && (
                    <div>
                      <span className="font-semibold text-sky-300">RU:</span> {item.russian}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Try guessing the meaning first, then reveal the definition and translations.
            </p>
          )}

          {hintShown && (
            <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              <span className="font-semibold">Memory Clue:</span> {item.hint}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => toggleRevealVocab(item.id)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{revealed ? 'Hide Meaning' : 'Reveal Meaning'}</span>
          </button>

          {!hintShown && (
            <button
              type="button"
              onClick={() => handleUseVocabHint(item.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-400/20 whitespace-nowrap"
              title="Use Vocabulary Hint (or buy for 10 CC)"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hint ({studentState.inventory.vocab_hint > 0 ? '1 owned' : '10 CC'})</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Top Bar Breadcrumb & Student Balance */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore Movies</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111726] px-3 py-1.5 text-amber-400">
            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{studentState.cineCoins} CC</span>
          </span>
          <span className="rounded-lg border border-white/10 bg-[#111726] px-3 py-1.5 text-slate-200">
            {studentState.xp} XP
          </span>
        </div>
      </div>

      {/* Stage Progress Indicator */}
      <nav
        aria-label="Lesson stages"
        className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#111726] p-3 sm:grid-cols-3"
      >
        {[
          { step: 1 as const, label: '01. Before Watching', desc: 'Vocabulary & Predictions' },
          { step: 2 as const, label: '02. Watching', desc: 'Watch in English' },
          { step: 3 as const, label: '03. After Watching', desc: 'Quiz & Prediction Review' },
        ].map((item) => {
          const isActive = progress.currentStage === item.step;
          const isUnlocked = item.step <= progress.highestUnlockedStage;
          return (
            <button
              key={item.step}
              type="button"
              disabled={!isUnlocked}
              onClick={() => setStage(item.step)}
              className={`flex items-center justify-between rounded-lg px-4 py-3 text-left transition-colors ${
                isActive
                  ? 'bg-amber-400 text-slate-950'
                  : isUnlocked
                  ? 'bg-[#090D16] text-white hover:bg-white/5'
                  : 'cursor-not-allowed bg-[#090D16]/60 text-slate-500'
              }`}
            >
              <div>
                <div className="font-display text-sm font-bold">{item.label}</div>
                <div className={`text-xs ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                  {item.desc}
                </div>
              </div>
              {!isUnlocked ? (
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : progress.completed || item.step < progress.highestUnlockedStage ? (
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-emerald-400'}`}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </nav>

      {powerUpMessage && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-200"
        >
          <span>{powerUpMessage}</span>
          <button
            type="button"
            onClick={() => setPowerUpMessage(null)}
            className="text-xs font-semibold underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* =========================================================
          STAGE 1 — BEFORE WATCHING
         ========================================================= */}
      {progress.currentStage === 1 && (
        <div className="space-y-12">
          {/* 1.1 Movie Introduction */}
          <section className="grid grid-cols-1 gap-8 rounded-2xl border border-white/10 bg-[#111726] p-6 md:grid-cols-12 sm:p-8">
            <div className="md:col-span-4 lg:col-span-3">
              <MoviePoster movie={movie} />
            </div>

            <div className="flex flex-col justify-center space-y-4 md:col-span-8 lg:col-span-9">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>{movie.genres.join(' / ')}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.accent}</span>
                <span aria-hidden="true">·</span>
                <span>Level {movie.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{movie.duration}</span>
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {movie.title}
              </h1>

              <p className="text-base leading-relaxed text-slate-200">
                {movie.description}
              </p>

              <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                <div>
                  <h2 className="text-xs font-semibold text-amber-400">Educational Value</h2>
                  <p className="mt-1 text-sm text-slate-300">{movie.educationalValue}</p>
                </div>
                <div>
                  <h2 className="text-xs font-semibold text-amber-400">Listening & Accent Guide</h2>
                  <p className="mt-1 text-sm text-slate-300">{movie.speakingNotes}</p>
                </div>
              </div>
            </div>
          </section>

          {/* 1.2 Vocabulary Preparation */}
          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-sm font-medium text-amber-400">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Vocabulary Preparation</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Key words before you press play ({progress.studiedVocabIds.length}/{movie.vocabulary.length + (progress.bonusPackUnlocked ? movie.bonusVocabulary.length : 0)} studied)
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111726] p-1 text-xs">
                {(
                  [
                    { id: 'both', label: 'KZ + RU' },
                    { id: 'kz', label: 'Kazakh' },
                    { id: 'ru', label: 'Russian' },
                    { id: 'none', label: 'English Only' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTranslationLang(opt.id)}
                    className={`rounded-md px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap ${
                      translationLang === opt.id
                        ? 'bg-amber-400 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {movie.vocabulary.map((item) => renderVocabCard(item))}
            </div>

            {/* Bonus Vocabulary Pack */}
            {progress.bonusPackUnlocked ? (
              <div className="space-y-4 border-t border-white/10 pt-6">
                <h3 className="font-display text-xl font-bold text-amber-300">
                  Bonus Vocabulary Pack (Unlocked)
                </h3>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {movie.bonusVocabulary.map((item) => renderVocabCard(item, true))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111726] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Bonus Vocabulary Pack (+4 extra words)
                  </h3>
                  <p className="text-xs text-slate-400">
                    {progress.completed
                      ? 'Unlock extra movie vocabulary with a Bonus Vocabulary Pack from the Shop (30 CC).'
                      : 'Complete this movie lesson or use a Bonus Vocabulary Pack from the Shop (30 CC).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleUnlockBonusVocab}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/20 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {studentState.inventory.bonus_vocab_pack > 0
                      ? 'Use Bonus Pack (1 owned)'
                      : 'Unlock for 30 CC'}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* 1.3 Prediction Activity */}
          <section className="space-y-6 border-t border-white/10 pt-8">
            <div className="space-y-1">
              <p className="text-sm font-medium text-amber-400">Active Thinking</p>
              <h2 className="font-display text-2xl font-bold text-white">
                Make Your Predictions (Spoiler-Free)
              </h2>
              <p className="text-sm text-slate-300">
                Look at these scene clues and write what you think will happen. Your predictions are saved automatically so you can compare them in Stage 3!
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {movie.predictionPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111726] p-5 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-white/10 bg-[#090D16]">
                      <img
                        src={MOOD_IMAGE_MAP[prompt.visualMood]}
                        alt={prompt.visualCaption}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/20 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="text-xs font-semibold text-amber-300">
                          {prompt.sceneTitle}
                        </div>
                        <p className="text-xs text-slate-200">{prompt.visualCaption}</p>
                      </div>
                    </div>

                    <label
                      htmlFor={`pred-${prompt.id}`}
                      className="block text-sm font-medium text-white"
                    >
                      {prompt.question}
                    </label>
                  </div>

                  <textarea
                    id={`pred-${prompt.id}`}
                    rows={3}
                    value={progress.predictions[prompt.id] || ''}
                    onChange={(e) => handlePredictionChange(prompt.id, e.target.value)}
                    placeholder="Write your prediction in English (even 1–2 simple sentences is great)..."
                    className="w-full rounded-lg border border-white/15 bg-[#090D16] p-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => unlockAndGoToStage(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300"
              >
                <span>Continue to Stage 2: Watching</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =========================================================
          STAGE 2 — WATCHING
         ========================================================= */}
      {progress.currentStage === 2 && (
        <div className="space-y-8">
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
            <span className="font-semibold text-amber-300">Watching Tip:</span> Watch in English! Listen carefully to the {movie.accent} pronunciation and try to catch at least three words you prepared in Stage 1.
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#111726] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">
                  {movie.title} — Cinema Player
                </h1>
                <p className="text-xs text-slate-400">
                  {resolvedVideo.videoTitle} · Source: {resolvedVideo.videoSource}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  resolvedVideo.videoStatus === 'Verified and playable'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {resolvedVideo.videoStatus === 'Verified and playable' ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{resolvedVideo.videoStatus}</span>
              </span>
            </div>

            {/* Integrated Player Area */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#070A11]">
              {resolvedVideo.videoStatus === 'Verified and playable' && resolvedVideo.customUrl ? (
                <video
                  controls
                  className="h-full w-full"
                  src={resolvedVideo.customUrl}
                >
                  Your browser does not support video playback.
                </video>
              ) : resolvedVideo.videoStatus === 'Verified and playable' && resolvedVideo.youtubeId ? (
                <iframe
                  title={`${movie.title} Official Video Player`}
                  src={`https://www.youtube.com/embed/${resolvedVideo.youtubeId}?rel=0`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center space-y-3">
                  <Film className="h-10 w-10 text-amber-400" aria-hidden="true" />
                  <h2 className="font-display text-xl font-semibold text-white">
                    {resolvedVideo.videoStatus === 'Available but embedding restricted'
                      ? 'Studio Embedding Restricted'
                      : 'Video Source Not Configured Yet'}
                  </h2>
                  <p className="max-w-md text-sm text-slate-300">
                    {resolvedVideo.videoStatus === 'Available but embedding restricted'
                      ? 'The official video owner restricted third-party embedding. You can still review authorized links or replace the stream URL below.'
                      : 'No verified playable stream is currently active for this film. Administrators can configure an authorized YouTube URL or licensed video source below.'}
                  </p>
                </div>
              )}
            </div>

            {resolvedVideo.youtubeId && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  Embedded official preview ({resolvedVideo.videoSource}). Listen for English phrases without native subtitles first.
                </span>
                <a
                  href={`https://www.youtube.com/watch?v=${resolvedVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
                >
                  Official YouTube Source ↗
                </a>
              </div>
            )}

            {/* Admin Video Source Configurator */}
            <div className="border-t border-white/10 pt-4">
              <button
                type="button"
                aria-expanded={adminOpen}
                onClick={() => setAdminOpen((o) => !o)}
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{adminOpen ? 'Hide Administrator Video Configuration' : 'Configure Video Source (Admin)'}</span>
              </button>

              {adminOpen && (
                <form
                  onSubmit={handleSaveAdminVideo}
                  className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#090D16] p-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <label htmlFor="admin-video-url" className="block text-xs font-medium text-slate-300 mb-1">
                      Authorized YouTube URL / Video ID or MP4 Stream URL
                    </label>
                    <input
                      id="admin-video-url"
                      type="text"
                      value={adminUrlInput}
                      onChange={(e) => setAdminUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or 11-char ID"
                      className="w-full rounded-lg border border-white/15 bg-[#111726] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-video-title" className="block text-xs font-medium text-slate-300 mb-1">
                      Official Video Title
                    </label>
                    <input
                      id="admin-video-title"
                      type="text"
                      value={adminTitleInput}
                      onChange={(e) => setAdminTitleInput(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#111726] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-video-source" className="block text-xs font-medium text-slate-300 mb-1">
                      Studio / Channel Source
                    </label>
                    <input
                      id="admin-video-source"
                      type="text"
                      value={adminSourceInput}
                      onChange={(e) => setAdminSourceInput(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#111726] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="admin-video-status" className="block text-xs font-medium text-slate-300 mb-1">
                      Availability Status
                    </label>
                    <select
                      id="admin-video-status"
                      value={adminStatusInput}
                      onChange={(e) => setAdminStatusInput(e.target.value as VideoStatus)}
                      className="w-full rounded-lg border border-white/15 bg-[#111726] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="Verified and playable">Verified and playable</option>
                      <option value="Available but embedding restricted">Available but embedding restricted</option>
                      <option value="Needs verification">Needs verification</option>
                      <option value="Unavailable">Unavailable</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                    >
                      Save Video Source
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAdminVideo}
                      className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                    >
                      Reset to Catalog Default
                    </button>
                    {adminNotice && (
                      <span className="text-xs text-emerald-400">{adminNotice}</span>
                    )}
                  </div>
                </form>
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStage(1)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Stage 1</span>
            </button>

            <button
              type="button"
              onClick={() => unlockAndGoToStage(3)}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>I Watched in English — Go to Stage 3 Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STAGE 3 — AFTER WATCHING
         ========================================================= */}
      {progress.currentStage === 3 && (
        <div className="space-y-10">
          {/* 3.1 Prediction Review */}
          <section className="rounded-2xl border border-white/10 bg-[#111726] p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-amber-400">Stage 3 · Reflection</p>
              <h2 className="font-display text-2xl font-bold text-white">
                Compare Your Stage 1 Predictions
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#090D16] p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-300">What You Predicted</h3>
                {movie.predictionPrompts.map((p) => {
                  const text = progress.predictions[p.id]?.trim();
                  return (
                    <div key={p.id} className="text-sm">
                      <div className="text-xs text-slate-400">{p.sceneTitle}:</div>
                      <p className="mt-0.5 text-slate-200">
                        {text || 'No prediction written yet (you can return to Stage 1 anytime).'}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/20 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-emerald-300">What Actually Happens</h3>
                <p className="text-sm leading-relaxed text-slate-100">
                  {movie.actualSummary}
                </p>
              </div>
            </div>
          </section>

          {quizResult ? (
            /* 3.3 Quiz Results & Feedback */
            <section className="space-y-8">
              <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-amber-400">Lesson Complete</p>
                    <div className="flex items-baseline gap-4">
                      <span className="font-display text-5xl font-bold text-white tabular-nums">
                        {quizResult.percentage}%
                      </span>
                      <span className="font-mono text-lg text-slate-300 tabular-nums">
                        {quizResult.correct} / {quizResult.total} correct
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">
                      {quizResult.percentage === 100
                        ? 'Outstanding work! You mastered every word and comprehension question.'
                        : quizResult.percentage >= 70
                        ? 'Great job! Your active watching paid off—review any missed notes below.'
                        : 'Nice effort! Review the word definitions in Stage 1 and try again to build confidence.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {studentState.inventory.extra_attempt > 0
                        ? 'Retry Quiz (Use Extra Attempt)'
                        : 'Retry Quiz'}
                    </span>
                  </button>
                </div>

                {(quizResult.coinsEarned > 0 || quizResult.xpEarned > 0) && (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-4 space-y-1.5">
                    <div className="font-semibold text-amber-300 text-sm">
                      Rewards Earned: +{quizResult.coinsEarned} CineCoins · +{quizResult.xpEarned} XP
                    </div>
                    <ul className="space-y-0.5 text-xs text-amber-100/90">
                      {quizResult.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Detailed Review of All Questions */}
              <div className="space-y-3">
                <h3 className="font-display text-xl font-bold text-white">
                  Answer-by-Answer Review
                </h3>
                {movie.quizQuestions.map((q, idx) => {
                  const chosen = quizAnswers[q.id];
                  const isRight = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-white/10 bg-[#111726] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-white">
                          {idx + 1}. {q.prompt}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            isRight ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isRight ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{isRight ? 'Correct' : 'Incorrect'}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        Correct answer:{' '}
                        <span className="font-semibold text-emerald-300">
                          {q.options[q.correctIndex]}
                        </span>
                        {!isRight && typeof chosen === 'number' && (
                          <>
                            {' '}
                            · Your choice:{' '}
                            <span className="text-rose-300">{q.options[chosen]}</span>
                          </>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">{q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            /* 3.2 Interactive Quizlet-Style Matching + Quiz Questions */
            <div className="space-y-8">
              {/* Part A: Word-Definition Matching */}
              <section className="rounded-2xl border border-white/10 bg-[#111726] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Part 1: Match Words to Definitions
                    </h2>
                    <p className="text-xs text-slate-400">
                      Click a word on the left, then click its matching English definition on the right.
                    </p>
                  </div>
                  <span className="font-mono text-xs text-amber-400 tabular-nums">
                    {matchedWordIds.length} / {matchingWords.length} matched
                  </span>
                </div>

                {matchFeedback && (
                  <p className="text-xs font-medium text-amber-300">{matchFeedback}</p>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2.5">
                    {matchingWords.map((w) => {
                      const matched = matchedWordIds.includes(w.id);
                      const selected = selectedMatchWordId === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          disabled={matched}
                          onClick={() => setSelectedMatchWordId(w.id)}
                          className={`w-full rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                            matched
                              ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                              : selected
                              ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                              : 'border-white/10 bg-[#090D16] text-white hover:border-white/30'
                          }`}
                        >
                          {w.word}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {shuffledDefs.map((w) => {
                      const matched = matchedWordIds.includes(w.id);
                      return (
                        <button
                          key={`def-${w.id}`}
                          type="button"
                          disabled={matched}
                          onClick={() => handleSelectDefinition(w.id)}
                          className={`w-full rounded-lg border px-4 py-3 text-left text-xs leading-relaxed transition-colors ${
                            matched
                              ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200'
                              : 'border-white/10 bg-[#090D16] text-slate-300 hover:border-amber-400/50 hover:text-white'
                          }`}
                        >
                          {w.definition}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Part B: Vocabulary & Movie Comprehension Questions */}
              <section className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white">
                  Part 2: Vocabulary & Comprehension Questions
                </h2>

                {movie.quizQuestions.map((q, idx) => {
                  const hiddenOpts = eliminatedOptions[q.id] || [];
                  const hintVisible = Boolean(revealedQuizHints[q.id]);

                  return (
                    <fieldset
                      key={q.id}
                      className="rounded-xl border border-white/10 bg-[#111726] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-amber-400">
                          Question {idx + 1} ·{' '}
                          {q.category === 'vocabulary' ? 'Vocabulary' : 'Movie Comprehension'}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {!hintVisible && (
                            <button
                              type="button"
                              onClick={() => handleUseQuizHint(q.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-400/20"
                            >
                              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                Quiz Hint ({studentState.inventory.quiz_hint > 0 ? '1 owned' : '15 CC'})
                              </span>
                            </button>
                          )}

                          {hiddenOpts.length === 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveWrongAnswer(q.id, q.correctIndex, q.options.length)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                            >
                              <Wand2 className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                              <span>
                                Remove 1 Wrong ({studentState.inventory.remove_wrong > 0 ? '1 owned' : '20 CC'})
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      <legend className="text-base font-medium text-white">{q.prompt}</legend>

                      {hintVisible && (
                        <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                          <span className="font-semibold">Hint:</span> {q.hint}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const removed = hiddenOpts.includes(optIdx);
                          const selected = quizAnswers[q.id] === optIdx;
                          return (
                            <button
                              key={`${q.id}-opt-${optIdx}`}
                              type="button"
                              disabled={removed}
                              aria-pressed={selected}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                                removed
                                  ? 'cursor-not-allowed border-white/5 bg-[#090D16]/40 text-slate-600 line-through'
                                  : selected
                                  ? 'border-amber-400 bg-amber-400/15 text-white font-medium'
                                  : 'border-white/10 bg-[#090D16] text-slate-300 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </section>

              {quizValidationErr && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm text-rose-200"
                >
                  {quizValidationErr}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Watching</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Check Answers & Earn Rewards</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
