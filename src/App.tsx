import { useCallback, useEffect, useState } from 'react';
import { MOVIES } from './data/movies';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ExploreMoviesPage } from './components/ExploreMoviesPage';
import { AboutPage, HowItWorksPage } from './components/InfoPages';
import { MovieLearningPage } from './components/MovieLearningPage';
import { Navbar, type AppView } from './components/Navbar';
import { PlacementTestPage } from './components/PlacementTestPage';
import { StudentHubPage } from './components/StudentHubPage';
import type {
  AssessmentRecord,
  MovieProgress,
  ShopItemId,
  StudentState,
  VideoOverride,
} from './types/cineglish';
import {
  REWARDS,
  awardOnce,
  consumeInventoryItem,
  createEmptyMovieProgress,
  evaluateAchievements,
  purchaseShopItem,
  updateLearningStreak,
} from './utils/gamification';
import {
  getTodayISO,
  loadStudentState,
  loadVideoOverrides,
  saveStudentState,
  saveVideoOverrides,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'explore';
    return 'home';
  });
  const [selectedMovieId, setSelectedMovieId] = useState<string>(MOVIES[0].id);
  const [studentState, setStudentState] = useState<StudentState>(() => loadStudentState());
  const stateRef = useState(() => ({ current: studentState }))[0];
  stateRef.current = studentState;

  const [videoOverrides, setVideoOverrides] = useState<Record<string, VideoOverride>>(() =>
    loadVideoOverrides()
  );

  useEffect(() => {
    saveStudentState(studentState);
  }, [studentState]);

  useEffect(() => {
    saveVideoOverrides(videoOverrides);
  }, [videoOverrides]);

  const commitState = useCallback((next: StudentState) => {
    stateRef.current = next;
    setStudentState(next);
  }, [stateRef]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMovie = (movieId: string) => {
    setSelectedMovieId(movieId);
    setActiveView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateMovieProgress = useCallback(
    (movieId: string, updater: (prev: MovieProgress) => MovieProgress) => {
      const today = getTodayISO();
      setStudentState((prev) => {
        const existing = prev.movieProgress[movieId] || createEmptyMovieProgress(movieId);
        const updatedProgress = updater(existing);
        const newlyStudied = Math.max(
          0,
          updatedProgress.studiedVocabIds.length - existing.studiedVocabIds.length
        );

        let next = updateLearningStreak(prev, today);
        const prevAct = next.dailyActivity[today] || {
          date: today,
          minutes: 0,
          wordsStudied: 0,
          quizzesCompleted: 0,
        };

        next = {
          ...next,
          movieProgress: {
            ...next.movieProgress,
            [movieId]: updatedProgress,
          },
          dailyActivity: {
            ...next.dailyActivity,
            [today]: {
              ...prevAct,
              wordsStudied: prevAct.wordsStudied + newlyStudied,
            },
          },
        };

        const evaluated = evaluateAchievements(next).nextState;
        stateRef.current = evaluated;
        return evaluated;
      });
    },
    [stateRef]
  );

  const handleRecordStudySeconds = useCallback((seconds: number) => {
    const today = getTodayISO();
    setStudentState((prev) => {
      const nextSeconds = prev.totalStudySeconds + seconds;
      const prevAct = prev.dailyActivity[today] || {
        date: today,
        minutes: 0,
        wordsStudied: 0,
        quizzesCompleted: 0,
      };
      const addMinutes = seconds >= 15 ? 0.25 : 0;
      const nextMinutes = Math.round((prevAct.minutes + addMinutes) * 100) / 100;
      let next = updateLearningStreak(prev, today);
      next = {
        ...next,
        totalStudySeconds: nextSeconds,
        dailyActivity: {
          ...next.dailyActivity,
          [today]: {
            ...prevAct,
            minutes: Math.max(1, Math.round(nextMinutes)),
          },
        },
      };
      stateRef.current = next;
      return next;
    });
  }, [stateRef]);

  const handleBuyShopItem = useCallback((itemId: ShopItemId) => {
    const purchase = purchaseShopItem(stateRef.current, itemId);
    if (purchase.ok) {
      commitState(purchase.nextState);
    }
    return { ok: purchase.ok, error: purchase.error };
  }, [commitState, stateRef]);

  const handleUseOrBuyPowerUp = useCallback((itemId: ShopItemId) => {
    const prev = stateRef.current;
    if ((prev.inventory[itemId] || 0) > 0) {
      const consumed = consumeInventoryItem(prev, itemId);
      commitState(consumed.nextState);
      return { ok: true, msg: 'Activated power-up from your inventory!' };
    }
    const bought = purchaseShopItem(prev, itemId);
    if (!bought.ok) {
      return { ok: false, msg: bought.error || 'Not enough CineCoins.' };
    }
    const consumed = consumeInventoryItem(bought.nextState, itemId);
    commitState(consumed.nextState);
    return { ok: true, msg: 'Purchased and activated power-up!' };
  }, [commitState, stateRef]);

  const handleCompleteQuiz = useCallback(
    (payload: {
      movieId: string;
      vocabCorrect: number;
      vocabTotal: number;
      compCorrect: number;
      compTotal: number;
      percentage: number;
    }) => {
      const today = getTodayISO();
      let coinsEarned = 0;
      let xpEarned = 0;
      const notes: string[] = [];

      const prev = stateRef.current;
      let next = updateLearningStreak(prev, today);
      const existing = next.movieProgress[payload.movieId] || createEmptyMovieProgress(payload.movieId);

      next = {
        ...next,
        movieProgress: {
          ...next.movieProgress,
          [payload.movieId]: {
            ...existing,
            vocabQuizScore: payload.vocabCorrect,
            vocabQuizTotal: payload.vocabTotal,
            comprehensionQuizScore: payload.compCorrect,
            comprehensionQuizTotal: payload.compTotal,
            lastQuizPercentage: payload.percentage,
            completed: true,
            completedAt: existing.completedAt || new Date().toISOString(),
          },
        },
      };

      const rVocab = awardOnce(
        next,
        `${payload.movieId}:vocab_quiz`,
        REWARDS.VOCAB_QUIZ_COMPLETE.coins,
        REWARDS.VOCAB_QUIZ_COMPLETE.xp,
        `Completed vocabulary quiz`
      );
      next = rVocab.nextState;
      if (rVocab.granted) {
        coinsEarned += REWARDS.VOCAB_QUIZ_COMPLETE.coins;
        xpEarned += REWARDS.VOCAB_QUIZ_COMPLETE.xp;
        notes.push(`+${REWARDS.VOCAB_QUIZ_COMPLETE.coins} CC for completing Vocabulary Quiz`);
      }

      const rComp = awardOnce(
        next,
        `${payload.movieId}:comp_quiz`,
        REWARDS.COMPREHENSION_QUIZ_COMPLETE.coins,
        REWARDS.COMPREHENSION_QUIZ_COMPLETE.xp,
        `Completed comprehension quiz`
      );
      next = rComp.nextState;
      if (rComp.granted) {
        coinsEarned += REWARDS.COMPREHENSION_QUIZ_COMPLETE.coins;
        xpEarned += REWARDS.COMPREHENSION_QUIZ_COMPLETE.xp;
        notes.push(`+${REWARDS.COMPREHENSION_QUIZ_COMPLETE.coins} CC for completing Comprehension Quiz`);
      }

      const rLesson = awardOnce(
        next,
        `${payload.movieId}:lesson_complete`,
        REWARDS.MOVIE_LESSON_COMPLETE.coins,
        REWARDS.MOVIE_LESSON_COMPLETE.xp,
        `Completed full movie lesson`
      );
      next = rLesson.nextState;
      if (rLesson.granted) {
        coinsEarned += REWARDS.MOVIE_LESSON_COMPLETE.coins;
        xpEarned += REWARDS.MOVIE_LESSON_COMPLETE.xp;
        notes.push(`+${REWARDS.MOVIE_LESSON_COMPLETE.coins} CC for completing the full movie lesson`);
      }

      if (payload.percentage === 100) {
        const rPerfect = awardOnce(
          next,
          `${payload.movieId}:perfect_100`,
          REWARDS.PERFECT_QUIZ_BONUS.coins,
          REWARDS.PERFECT_QUIZ_BONUS.xp,
          `Achieved 100% on movie quiz`
        );
        next = rPerfect.nextState;
        if (rPerfect.granted) {
          coinsEarned += REWARDS.PERFECT_QUIZ_BONUS.coins;
          xpEarned += REWARDS.PERFECT_QUIZ_BONUS.xp;
          notes.push(`+${REWARDS.PERFECT_QUIZ_BONUS.coins} CC bonus for 100% quiz score`);
        }
      }

      const rDaily = awardOnce(
        next,
        `daily_goal:${today}`,
        REWARDS.DAILY_GOAL_COMPLETE.coins,
        REWARDS.DAILY_GOAL_COMPLETE.xp,
        `Daily learning goal reached (${today})`
      );
      next = rDaily.nextState;
      if (rDaily.granted) {
        coinsEarned += REWARDS.DAILY_GOAL_COMPLETE.coins;
        xpEarned += REWARDS.DAILY_GOAL_COMPLETE.xp;
        notes.push(`+${REWARDS.DAILY_GOAL_COMPLETE.coins} CC daily learning goal bonus`);
      }

      const prevAct = next.dailyActivity[today] || {
        date: today,
        minutes: 1,
        wordsStudied: 0,
        quizzesCompleted: 0,
      };

      next = {
        ...next,
        dailyActivity: {
          ...next.dailyActivity,
          [today]: {
            ...prevAct,
            quizzesCompleted: prevAct.quizzesCompleted + 1,
          },
        },
      };

      const ach = evaluateAchievements(next);
      next = ach.nextState;
      if (ach.newlyUnlocked.length > 0) {
        notes.push(`Unlocked ${ach.newlyUnlocked.length} new achievement(s)!`);
      }

      commitState(next);
      return { coinsEarned, xpEarned, notes };
    },
    [commitState, stateRef]
  );

  const handleCompleteAssessment = useCallback((record: AssessmentRecord) => {
    const today = getTodayISO();
    let coinsEarned = 0;
    let xpEarned = 0;

    let next = updateLearningStreak(stateRef.current, today);
    next = {
      ...next,
      estimatedLevel: record.estimatedLevel,
      assessments: [record, ...next.assessments],
    };

    const reward = awardOnce(
      next,
      `placement_test_first`,
      REWARDS.PLACEMENT_TEST_COMPLETE.coins,
      REWARDS.PLACEMENT_TEST_COMPLETE.xp,
      'Completed Cineglish English placement assessment'
    );
    if (reward.granted) {
      coinsEarned = REWARDS.PLACEMENT_TEST_COMPLETE.coins;
      xpEarned = REWARDS.PLACEMENT_TEST_COMPLETE.xp;
    }

    const evaluated = evaluateAchievements(reward.nextState).nextState;
    commitState(evaluated);

    return { coinsEarned, xpEarned };
  }, [commitState, stateRef]);

  const handleSaveVideoOverride = useCallback(
    (movieId: string, override: VideoOverride | null) => {
      setVideoOverrides((prev) => {
        const next = { ...prev };
        if (override === null) {
          delete next[movieId];
        } else {
          next[movieId] = override;
        }
        return next;
      });
    },
    []
  );

  const activeMovie = MOVIES.find((m) => m.id === selectedMovieId) || MOVIES[0];
  const activeMovieProgress =
    studentState.movieProgress[activeMovie.id] || createEmptyMovieProgress(activeMovie.id);

  return (
    <div className="flex min-h-screen flex-col bg-[#090D16] text-slate-100">
      <Navbar activeView={activeView} onNavigate={navigate} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomePage
            movies={MOVIES}
            studentState={studentState}
            onNavigate={navigate}
            onSelectMovie={handleSelectMovie}
          />
        )}

        {activeView === 'explore' && (
          <ExploreMoviesPage
            movies={MOVIES}
            studentState={studentState}
            videoOverrides={videoOverrides}
            onSelectMovie={handleSelectMovie}
          />
        )}

        {activeView === 'learn' && (
          <MovieLearningPage
            movie={activeMovie}
            progress={activeMovieProgress}
            studentState={studentState}
            videoOverrides={videoOverrides}
            onBackToCatalog={() => navigate('explore')}
            onUpdateProgress={handleUpdateMovieProgress}
            onUseOrBuyPowerUp={handleUseOrBuyPowerUp}
            onCompleteQuiz={handleCompleteQuiz}
            onSaveVideoOverride={handleSaveVideoOverride}
            onRecordStudySeconds={handleRecordStudySeconds}
          />
        )}

        {activeView === 'assessment' && (
          <PlacementTestPage
            movies={MOVIES}
            studentState={studentState}
            onCompleteAssessment={handleCompleteAssessment}
            onSelectMovie={handleSelectMovie}
          />
        )}

        {activeView === 'hub' && (
          <StudentHubPage
            movies={MOVIES}
            studentState={studentState}
            onUpdateName={(name) =>
              setStudentState((prev) => ({ ...prev, displayName: name }))
            }
            onBuyShopItem={handleBuyShopItem}
            onSelectMovie={handleSelectMovie}
            onNavigate={navigate}
          />
        )}

        {activeView === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {activeView === 'about' && <AboutPage onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
