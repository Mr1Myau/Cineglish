export interface PlacementQuestion {
  id: string;
  section: 'vocabulary' | 'grammar' | 'reading' | 'usage';
  levelTag: 'A1' | 'A2' | 'B1' | 'B2';
  prompt: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pt-1',
    section: 'vocabulary',
    levelTag: 'A1',
    prompt: 'Choose the best word to complete the sentence: "Before the movie starts, let us buy a ___ of popcorn."',
    options: ['bucket', 'jacket', 'pillow', 'ladder'],
    correctIndex: 0,
    explanation: 'Popcorn at a cinema is commonly served in a bucket or large box.',
  },
  {
    id: 'pt-2',
    section: 'grammar',
    levelTag: 'A1',
    prompt: 'Choose the correct verb form: "My sister ___ animated movies every weekend."',
    options: ['watch', 'watches', 'watching', 'is watch'],
    correctIndex: 1,
    explanation: 'Third-person singular ("My sister") in the present simple takes "-es": watches.',
  },
  {
    id: 'pt-3',
    section: 'usage',
    levelTag: 'A2',
    prompt: 'What is the polite way to ask a friend what a movie is about without spoilers?',
    options: [
      'Tell me the ending right now.',
      'Could you give me a quick summary without spoiling the ending?',
      'Where did the camera stop filming?',
      'How long was the ticket line?',
    ],
    correctIndex: 1,
    explanation: '"Without spoiling the ending" naturally asks for a spoiler-free overview.',
  },
  {
    id: 'pt-4',
    section: 'vocabulary',
    levelTag: 'A2',
    prompt: 'In an adventure film, a "clue" helps the hero ___ a mystery.',
    options: ['forget', 'solve', 'hide', 'drop'],
    correctIndex: 1,
    explanation: 'We "solve" a mystery by putting clues together.',
  },
  {
    id: 'pt-5',
    section: 'grammar',
    levelTag: 'A2',
    prompt: 'Complete the sentence: "We ___ the trailer twice before we went to the theater."',
    options: ['had watched', 'have watch', 'watching', 'will watched'],
    correctIndex: 0,
    explanation: 'Past perfect ("had watched") shows an action completed before another past action ("went").',
  },
  {
    id: 'pt-6',
    section: 'reading',
    levelTag: 'A2',
    passage:
      'Maya moved to a new city where nobody knew her. On her first morning at school, she noticed a small stray robot repairing a broken birdhouse behind the gym.',
    prompt: 'Where did Maya see the small robot?',
    options: [
      'Inside her kitchen',
      'Behind the school gym',
      'On a crowded subway train',
      'At the public library',
    ],
    correctIndex: 1,
    explanation: 'The passage states she saw the robot "behind the gym."',
  },
  {
    id: 'pt-7',
    section: 'vocabulary',
    levelTag: 'B1',
    prompt: 'If a film character is "determined," how do they behave?',
    options: [
      'They give up as soon as things get hard.',
      'They keep working toward their goal even when it is difficult.',
      'They prefer to sleep all afternoon.',
      'They change their mind every five minutes.',
    ],
    correctIndex: 1,
    explanation: '"Determined" means having strong willpower to keep going despite obstacles.',
  },
  {
    id: 'pt-8',
    section: 'grammar',
    levelTag: 'B1',
    prompt: 'Choose the correct conditional: "If you ___ movies with English subtitles, you will recognize more phrases."',
    options: ['watch', 'watched', 'will watch', 'would watch'],
    correctIndex: 0,
    explanation: 'First conditional uses present simple ("watch") in the "if" clause and "will" in the main clause.',
  },
  {
    id: 'pt-9',
    section: 'reading',
    levelTag: 'B1',
    passage:
      'Although the young inventor failed three times to launch his glider, each test revealed a tiny flaw in the wing angle. Rather than abandoning the project, he sketched a lighter frame before sunrise.',
    prompt: 'Why did the inventor keep testing his glider?',
    options: [
      'He wanted to win a cooking prize.',
      'Each test showed him a specific detail he could improve.',
      'His teacher forced him to stay outside all night.',
      'He lost the instructions for the project.',
    ],
    correctIndex: 1,
    explanation: 'Each test revealed a flaw he could learn from and improve.',
  },
  {
    id: 'pt-10',
    section: 'usage',
    levelTag: 'B1',
    prompt: 'Which phrase best expresses a prediction before watching a scene?',
    options: [
      'Based on the dark clouds, I suspect a storm is about to trap the explorers.',
      'I already finished the quiz yesterday.',
      'The popcorn tasted slightly salty.',
      'Turn off the projector immediately.',
    ],
    correctIndex: 0,
    explanation: '"Based on..., I suspect... is about to..." is natural prediction language.',
  },
  {
    id: 'pt-11',
    section: 'vocabulary',
    levelTag: 'B2',
    prompt: 'What does "reluctant" mean in the sentence: "He was reluctant to cross the ancient bridge alone"?',
    options: [
      'Eager and excited',
      'Hesitant and unwilling',
      'Completely invisible',
      'Loud and cheerful',
    ],
    correctIndex: 1,
    explanation: '"Reluctant" means feeling hesitant or not wanting to do something.',
  },
  {
    id: 'pt-12',
    section: 'reading',
    levelTag: 'B2',
    passage:
      'Great animated films succeed not because every frame looks realistic, but because small gestures—a paused breath, a tilted shoulder—communicate emotion without needing a single line of dialogue.',
    prompt: 'According to the passage, what makes animation emotionally powerful?',
    options: [
      'Explaining every feeling through long speeches',
      'Subtle physical gestures that express meaning silently',
      'Using only black-and-white drawings',
      'Having as many characters on screen as possible',
    ],
    correctIndex: 1,
    explanation: 'The passage highlights small gestures conveying emotion without dialogue.',
  },
];
