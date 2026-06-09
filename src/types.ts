export interface Word {
  id: string;
  word: string;
  partOfSpeech: 'Noun' | 'Verb' | 'Adjective' | 'Adverb';
  definition: string;
  example: string;
  isCustom?: boolean;
  mastered?: boolean;
  incorrectDescriptions?: string[]; // Custom presets, or we can generate them dynamically
}

export interface QuizQuestion {
  word: Word;
  options: string[];
}

export interface QuizResult {
  id: string;
  score: number;
  total: number;
  accuracy: number;
  timeTaken: string; // e.g., "2m 14s"
  secondsTaken: number;
  createdAt: string;
  streak: number;
  missedWords: {
    wordId: string;
    userAnswer: string;
  }[];
}

export interface UserStats {
  points: number;
  streak: number;
  wordsMastered: number;
  quizzesPlayed: number;
  averageAccuracy: number;
  bestStreak: number;
}
