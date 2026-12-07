import type {
  AccentType,
  EnglishLevel,
  Movie,
  MovieGenre,
  PredictionPrompt,
  QuizQuestion,
  VideoStatus,
  VocabItem,
} from '../types/cineglish';

export interface MovieSeed {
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
  backdrop: 'fantasy' | 'scifi' | 'animation' | 'comedy';
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  tagline: string;
  videoTitle: string;
  videoSource: string;
  youtubeId: string | null;
  videoStatus: VideoStatus;
  featured?: boolean;
  vocab: Array<{
    word: string;
    pos: string;
    def: string;
    ex: string;
    kz: string;
    ru: string;
    hint: string;
  }>;
  bonus: Array<{
    word: string;
    pos: string;
    def: string;
    ex: string;
    kz: string;
    ru: string;
    hint: string;
  }>;
  predictions: Array<{
    sceneTitle: string;
    visualMood: 'castle' | 'city' | 'forest' | 'street';
    visualCaption: string;
    question: string;
  }>;
  comprehension: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    hint: string;
    explanation: string;
  }>;
  actualSummary: string;
}

export function buildMovie(seed: MovieSeed): Movie {
  const vocabulary: VocabItem[] = seed.vocab.map((v, idx) => ({
    id: `${seed.id}-v${idx + 1}`,
    word: v.word,
    partOfSpeech: v.pos,
    definition: v.def,
    example: v.ex,
    kazakh: v.kz,
    russian: v.ru,
    hint: v.hint,
  }));

  const bonusVocabulary: VocabItem[] = seed.bonus.map((v, idx) => ({
    id: `${seed.id}-bv${idx + 1}`,
    word: v.word,
    partOfSpeech: v.pos,
    definition: v.def,
    example: v.ex,
    kazakh: v.kz,
    russian: v.ru,
    hint: v.hint,
  }));

  const predictionPrompts: PredictionPrompt[] = seed.predictions.map((p, idx) => ({
    id: `${seed.id}-p${idx + 1}`,
    sceneTitle: p.sceneTitle,
    visualMood: p.visualMood,
    visualCaption: p.visualCaption,
    question: p.question,
  }));

  // Build 3 tailored vocabulary questions from the movie's own vocabulary list
  const v0 = vocabulary[0];
  const v1 = vocabulary[1];
  const v2 = vocabulary[2];
  const v3 = vocabulary[3];
  const v4 = vocabulary[4];
  const v5 = vocabulary[5];

  const escapeRegex = (text: string) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const blankSentence = v2.example.replace(
    new RegExp(`\\b${escapeRegex(v2.word)}\\w*\\b`, 'i'),
    '______'
  );

  const vocabQuestions: QuizQuestion[] = [
    {
      id: `${seed.id}-q1`,
      category: 'vocabulary',
      type: 'multiple-choice',
      prompt: `In "${seed.title}", what does the word "${v0.word}" mean?`,
      options: [v0.definition, v1.definition, v3.definition, v4.definition],
      correctIndex: 0,
      hint: v0.hint,
      explanation: `"${v0.word}" (${v0.partOfSpeech}) means: ${v0.definition}`,
    },
    {
      id: `${seed.id}-q2`,
      category: 'vocabulary',
      type: 'fill-blank',
      prompt: `Choose the right word to complete the sentence: "${
        blankSentence === v2.example ? `${v2.definition} → ______` : blankSentence
      }"`,
      options: [v4.word, v2.word, v5.word, v1.word],
      correctIndex: 1,
      hint: v2.hint,
      explanation: `"${v2.word}" fits naturally here: ${v2.example}`,
    },
    {
      id: `${seed.id}-q3`,
      category: 'vocabulary',
      type: 'multiple-choice',
      prompt: `Which word matches this definition: "${v5.definition}"?`,
      options: [v1.word, v3.word, v5.word, v0.word],
      correctIndex: 2,
      hint: v5.hint,
      explanation: `"${v5.word}" means: ${v5.definition}`,
    },
  ];

  const comprehensionQuestions: QuizQuestion[] = seed.comprehension.map((c, idx) => ({
    id: `${seed.id}-cq${idx + 1}`,
    category: 'comprehension',
    type: 'multiple-choice',
    prompt: c.prompt,
    options: c.options,
    correctIndex: c.correctIndex,
    hint: c.hint,
    explanation: c.explanation,
  }));

  return {
    id: seed.id,
    slug: seed.slug,
    title: seed.title,
    releaseYear: seed.releaseYear,
    genres: seed.genres,
    accent: seed.accent,
    difficulty: seed.difficulty,
    duration: seed.duration,
    description: seed.description,
    educationalValue: seed.educationalValue,
    speakingNotes: seed.speakingNotes,
    posterTheme: {
      backdrop: seed.backdrop,
      primaryHex: seed.primaryHex,
      secondaryHex: seed.secondaryHex,
      accentHex: seed.accentHex,
      tagline: seed.tagline,
    },
    videoTitle: seed.videoTitle,
    videoSource: seed.videoSource,
    youtubeId: seed.youtubeId,
    videoStatus: seed.videoStatus,
    featured: seed.featured,
    vocabulary,
    bonusVocabulary,
    predictionPrompts,
    quizQuestions: [...vocabQuestions, ...comprehensionQuestions],
    actualSummary: seed.actualSummary,
  };
}
