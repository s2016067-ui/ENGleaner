import React, { useState, useEffect, useRef } from 'react';
import { Word, QuizQuestion, QuizResult, UserStats } from '../types';
import { Play, Flame, Trophy, Award, Target, Timer, ArrowRight, XCircle, CheckCircle, RotateCcw, Eye, X, HelpCircle, Shuffle, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuizPanelProps {
  words: Word[];
  stats: UserStats;
  history: QuizResult[];
  onCompleteQuiz: (score: number, total: number, seconds: number, missed: { wordId: string; userAnswer: string }[]) => void;
  userName: string;
}

type QuizScreen = 'dashboard' | 'active' | 'results' | 'review';

export default function QuizPanel({ words, stats, history, onCompleteQuiz, userName }: QuizPanelProps) {
  const [currentScreen, setCurrentScreen] = useState<QuizScreen>('dashboard');
  
  // Active Quiz State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  
  // Quiz Timer State
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Record of user answers during this specific session
  // Array matching the questions index
  const [sessionAnswers, setSessionAnswers] = useState<string[]>([]);
  const [lastQuizResult, setLastQuizResult] = useState<QuizResult | null>(null);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Format seconds to text like "2m 14s"
  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  };

  // Start the Quiz
  const startQuiz = () => {
    if (words.length < 4) {
      alert('You need at least 4 words in your bank to play a quiz! Add some custom words or check your database.');
      return;
    }

    // Pick 10 random words (or less if pool is smaller)
    const shuffledWords = [...words].sort(() => 0.5 - Math.random());
    const selectedWords = shuffledWords.slice(0, Math.min(10, words.length));

    // Build Quiz Questions
    const quizQuestions: QuizQuestion[] = selectedWords.map((word) => {
      // Get correct definition
      const correctDef = word.definition;
      
      // Get incorrect definitions
      let incorrects: string[] = [];
      if (word.incorrectDescriptions && word.incorrectDescriptions.length >= 3) {
        incorrects = [...word.incorrectDescriptions].sort(() => 0.5 - Math.random()).slice(0, 3);
      } else {
        // Fallback: pick any 3 random definitions from other words in bank
        const otherWordDefs = words
          .filter((w) => w.id !== word.id)
          .map((w) => w.definition);
        incorrects = [...otherWordDefs].sort(() => 0.5 - Math.random()).slice(0, 3);
      }

      // Mix them together
      const mixedOptions = [correctDef, ...incorrects].sort(() => 0.5 - Math.random());

      return {
        word,
        options: mixedOptions,
      };
    });

    setQuestions(quizQuestions);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setSelectedOptionIndex(null);
    setSessionAnswers([]);
    setSecondsElapsed(0);
    setCurrentScreen('active');

    // Start Timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
  };

  // Handle option select
  const handleSelectOption = (option: string, index: number) => {
    setSelectedOption(option);
    setSelectedOptionIndex(index);
  };

  // Skip Question
  const handleSkipQuestion = () => {
    const currentQ = questions[currentQuestionIndex];
    const newAnswers = [...sessionAnswers, 'Skipped / Unanswered'];
    setSessionAnswers(newAnswers);
    advanceQuiz(newAnswers);
  };

  // Next Question / Submit Option
  const handleNextQuestion = () => {
    if (selectedOption === null) return;
    const newAnswers = [...sessionAnswers, selectedOption];
    setSessionAnswers(newAnswers);
    advanceQuiz(newAnswers);
  };

  // Core quiz progress logic
  const advanceQuiz = (answersList: string[]) => {
    if (currentQuestionIndex < questions.length - 1) {
      // Go to next question
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setSelectedOptionIndex(null);
    } else {
      // End Quiz session
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Compute score details
      let finalScore = 0;
      const missed: { wordId: string; userAnswer: string }[] = [];

      questions.forEach((q, index) => {
        const userAns = answersList[index];
        if (userAns === q.word.definition) {
          finalScore++;
        } else {
          missed.push({
            wordId: q.word.id,
            userAnswer: userAns,
          });
        }
      });

      const accuracy = Math.round((finalScore / questions.length) * 100);
      const timeStr = formatTime(secondsElapsed);

      // Save localized result mockup
      const mockResult: QuizResult = {
        id: 'qres_' + Date.now(),
        score: finalScore,
        total: questions.length,
        accuracy,
        timeTaken: timeStr,
        secondsTaken: secondsElapsed,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        streak: stats.streak,
        missedWords: missed,
      };

      setLastQuizResult(mockResult);
      onCompleteQuiz(finalScore, questions.length, secondsElapsed, missed);
      setCurrentScreen('results');
    }
  };

  // Find missed word info for mistakes screen
  const getMissedWordDetails = (wordId: string) => {
    return words.find((w) => w.id === wordId);
  };

  return (
    <div id="quiz-wrapper" className="w-full">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: HOME DASHBOARD SCREEN */}
        {currentScreen === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            {/* Elegant Hero card */}
            <section className="flex flex-col items-center text-center mt-2">
              <div className="w-full aspect-video rounded-2xl bg-surface-container-low overflow-hidden mb-6 relative ambient-shadow border border-surface-container-high select-none">
                <img
                  alt="Educational illustration"
                  className="w-full h-full object-cover opacity-90 transition-transform duration-700 hover:scale-[1.02]"
                  referrerPolicy="no-referrer"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZcOuqmUPbZ21O2sPK4d3N8XuLxdRJsyg_1aQUpBkviD0eSkbRjPqgU66MKBeP4enHXc7qNgFjFaenHzhj8yyi_5bMfaviWOLJ9IX7TsCEOUBl10RGh9l0zVuospE7sIZl1HAoCLttdw1CpLOBKCFkuiNi5DVfk7GHus0GJd4Zou8ij_hs0wl-M4BTmb_I8Ejo1hlt-BRUJ_6Rd2j_1Vc29nNdL7m2pj8MhFnmEOCt7tuiZ4zsKRLigJ5AJn3_AwmhloRkGoMJePUv"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low/70 to-transparent"></div>
              </div>
              <h1 className="font-display text-[32px] leading-tight font-bold text-on-surface mb-3 tracking-tight">
                Master English <br /> <span className="text-gradient-primary">Vocabulary</span>
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-[85%] leading-relaxed">
                Elevate your lexicon through focused, randomized daily quizzes. Track your progress and master advanced terminology.
              </p>
            </section>

            {/* Start Quiz Call to action */}
            <section className="flex justify-center w-full my-1">
              <button
                onClick={startQuiz}
                className="w-full md:w-auto bg-primary text-on-primary font-label-lg text-[15px] py-4 px-10 rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover active:scale-95 flex items-center justify-center gap-2 group transition-all"
              >
                <Play className="w-5 h-5 fill-current" />
                Start Quiz
              </button>
            </section>

            {/* Info Bento Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              {/* Mechanics Card */}
              <div className="bg-surface-container-lowest rounded-xl p-5 border border-surface-container shadow-sm flex flex-col gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center">
                  <Shuffle className="w-5 h-5" />
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Dynamic Learning</h3>
                <p className="text-body-md text-on-surface-variant leading-relaxed">
                  Experience randomized question sets tailored to your skill level, ensuring a fresh challenge every session without repetitive patterns.
                </p>
              </div>

              {/* Cumulative Score card */}
              <div className="bg-surface-container-lowest rounded-xl p-5 border border-surface-container shadow-sm flex flex-col gap-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-surface-container-high/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                <div className="w-10 h-10 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                  <Award className="w-5 h-5 fill-current" />
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Vocabulary Score</h3>
                <div className="flex items-end gap-2 mt-auto">
                  <span className="font-display text-[28px] font-bold text-primary">{stats.points.toLocaleString()}</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant mb-1 uppercase tracking-wider">pts</span>
                </div>
                <p className="font-body-md text-body-md text-secondary mt-1 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  Total score accumulated
                </p>
              </div>
            </section>

            {/* Quick stats strip */}
            <section className="w-full bg-surface-container-lowest rounded-xl p-5 border border-surface-container flex justify-between items-center">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Current Streak</span>
                <span className="text-[20px] font-bold text-on-surface flex items-center gap-2 mt-1">
                  <Flame className="w-5 h-5 text-tertiary fill-current" />
                  {stats.streak} Days
                </span>
              </div>
              <div className="h-10 w-px bg-surface-container-high mx-4"></div>
              <div className="flex flex-col items-end">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Words Mastered</span>
                <span className="text-[20px] font-bold text-on-surface mt-1">
                  {stats.wordsMastered}
                </span>
              </div>
            </section>
          </motion.div>
        )}

        {/* VIEW 2: ACTIVE QUIZ FOCUS SCREEN */}
        {currentScreen === 'active' && questions.length > 0 && (
          <motion.div
            key="active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col w-full"
          >
            {/* Progress indicator block */}
            <div className="w-full flex flex-col items-center mb-6">
              <span className="font-label-sm text-label-sm text-on-surface-variant mb-1.5 uppercase tracking-widest font-semibold">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden shadow-inner">
                <div
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                  className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full transition-all duration-300"
                ></div>
              </div>
            </div>

            {/* Prominent Vocabulary Card */}
            <div className="w-full bg-surface rounded-2xl shadow-[0_4px_20px_rgba(15,82,186,0.05)] p-8 flex flex-col items-center justify-center border border-surface-container-high mb-6 relative overflow-hidden">
              <span className="bg-surface-container px-3 py-1 rounded-full font-label-sm text-label-sm text-on-surface-variant mb-2.5 shadow-sm ring-1 ring-inset ring-outline-variant/10 z-10 font-semibold">
                {questions[currentQuestionIndex].word.partOfSpeech}
              </span>
              <h2 className="font-display text-[32px] font-bold text-on-surface text-center z-10 leading-snug">
                {questions[currentQuestionIndex].word.word}
              </h2>
            </div>

            {/* Multiple choice active answers block */}
            <div className="w-full flex flex-col gap-3.5 mb-8">
              {questions[currentQuestionIndex].options.map((option, idx) => {
                const isSelected = selectedOption === option;
                return (
                  <button
                    key={`${currentQuestionIndex}_opt_${idx}`}
                    onClick={() => handleSelectOption(option, idx)}
                    className={`quiz-option w-full text-center p-4 bg-surface-container-lowest border rounded-xl font-quiz-question text-[17px] text-on-surface transition-all duration-200 focus:outline-none ${
                      isSelected
                        ? 'border-primary bg-surface-container shadow-none ring-2 ring-primary'
                        : 'border-outline-variant hover:border-primary/40 hover:bg-surface-container-low/50 shadow-sm'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {/* Action buttons (Skip and Next) in footer */}
            <div className="w-full flex gap-4 items-center mt-auto pt-4">
              <button
                onClick={handleSkipQuestion}
                className="flex-1 py-4 px-6 bg-transparent text-primary hover:text-primary-hover font-label-lg text-label-lg rounded-full border-2 border-primary/25 hover:bg-primary/5 transition-all active:scale-95 text-center font-bold"
              >
                Skip
              </button>
              
              <button
                onClick={handleNextQuestion}
                disabled={selectedOption === null}
                className={`flex-[2] py-4 px-6 font-semibold rounded-full font-label-lg text-label-lg transition-all text-center flex items-center justify-center gap-1.5 ${
                  selectedOption === null
                    ? 'bg-surface-container-highest text-on-surface-variant/40 cursor-not-allowed'
                    : 'bg-primary hover:bg-primary-hover text-on-primary shadow-md active:scale-95'
                }`}
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: QUIZ COMPLETE SUCCESS RESULTS SCREEN */}
        {currentScreen === 'results' && lastQuizResult && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full flex flex-col items-center"
          >
            {/* Header high-key graphic background layer mock */}
            <div className="absolute top-0 left-0 w-full h-[180px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none rounded-t-[24px]"></div>

            <div className="w-full glass-card rounded-2xl p-6 shadow-lg border border-surface-container flex flex-col items-center text-center z-10 relative">
              {/* Premium badge animated */}
              <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center mb-6 border border-surface-container shadow-inner relative overflow-hidden group">
                <Trophy className="w-12 h-12 text-primary animate-pulse" />
              </div>

              {/* Score panel */}
              <div className="mb-2">
                <span className="font-body-md text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Final Score</span>
                <h1 className="font-display text-[48px] font-bold text-primary mt-1 flex items-baseline justify-center gap-1 pb-1">
                  {lastQuizResult.score}
                  <span className="font-headline-md text-xl font-medium text-outline">/{lastQuizResult.total}</span>
                </h1>
              </div>

              {/* Message */}
              <div className="mb-8">
                <h2 className="font-headline-lg text-2xl font-bold text-on-surface mb-1">
                  {lastQuizResult.score >= 8 ? 'Excellent work!' : lastQuizResult.score >= 5 ? 'Good effort!' : 'Keep practicing!'}
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-[280px] mx-auto">
                  {lastQuizResult.score >= 8 
                    ? "You've leveled up your vocabulary. Keep practicing to master these words."
                    : "Review your mistakes to reinforce definition retrieval and cognitive memory hooks."}
                </p>
              </div>

              {/* Bento grid of analytics metrics */}
              <div className="grid grid-cols-2 gap-3.5 w-full mb-8">
                {/* Accuracy */}
                <div className="bg-surface-container-low rounded-xl p-4 flex flex-col items-center justify-center gap-1 border border-surface-container-high shadow-inner">
                  <Target className="text-outline w-5 h-5" />
                  <span className="font-bold text-lg text-on-surface mt-1">{lastQuizResult.accuracy}%</span>
                  <span className="font-label-sm text-xs text-on-surface-variant">Accuracy</span>
                </div>

                {/* Time taken */}
                <div className="bg-surface-container-low rounded-xl p-4 flex flex-col items-center justify-center gap-1 border border-surface-container-high shadow-inner">
                  <Timer className="text-outline w-5 h-5" />
                  <span className="font-bold text-lg text-on-surface mt-1">{lastQuizResult.timeTaken}</span>
                  <span className="font-label-sm text-xs text-on-surface-variant">Time Taken</span>
                </div>

                {/* Streak notification */}
                <div className="col-span-2 bg-primary-container rounded-xl p-4 flex items-center justify-between border border-transparent shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
                      <Flame className="text-primary fill-current w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-label-lg font-bold text-sm text-on-primary-container">Longest Streak</h3>
                      <p className="text-xs text-primary font-semibold">New Personal Best!</p>
                    </div>
                  </div>
                  <span className="font-headline-lg text-[22px] font-bold text-on-primary-container mr-2">{lastQuizResult.streak}</span>
                </div>
              </div>

              {/* Actions panel */}
              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={startQuiz}
                  className="w-full bg-primary hover:bg-primary-hover text-on-primary font-label-lg text-[15px] py-4 px-6 rounded-full flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <RotateCcw className="w-5 h-5" />
                  Play Again
                </button>

                {lastQuizResult.missedWords.length > 0 ? (
                  <button
                    onClick={() => setCurrentScreen('review')}
                    className="w-full bg-surface-container text-on-surface hover:bg-surface-container-high font-label-lg text-[15px] py-4 px-6 rounded-full flex items-center justify-center gap-2 transition-all shadow-sm border border-surface-container-high active:scale-95"
                  >
                    <Eye className="w-5 h-5 animate-pulse" />
                    Review Mistakes
                  </button>
                ) : (
                  <div className="py-2.5 px-4 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm">
                    <CheckCircle className="w-4 h-4" /> Perfect Score! No mistakes to review!
                  </div>
                )}
              </div>

              {/* Return to home screen */}
              <div className="mt-5">
                <button
                  onClick={() => setCurrentScreen('dashboard')}
                  className="font-semibold text-sm text-on-surface-variant hover:text-primary transition-all py-2 px-4"
                >
                  Return to Home
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 4: REVIEW MISTAKES ERROR REVIEW SCREEN */}
        {currentScreen === 'review' && lastQuizResult && (
          <motion.div
            key="review"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="w-full flex flex-col gap-6"
          >
            {/* Header bar matching Image 1 */}
            <div className="flex justify-between items-center bg-surface-container p-4 rounded-xl border border-surface-container-high shadow-inner">
              <h2 className="text-xl font-bold font-headline-lg text-primary">Review Definitions</h2>
              <button
                onClick={() => setCurrentScreen('results')}
                className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant transition-all active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Explanatory subtitle */}
            <div className="text-center mb-2">
              <h2 className="text-2xl font-bold font-display text-on-surface mb-1">Keep Learning!</h2>
              <p className="text-body-md text-on-surface-variant">Here are the words you missed this session.</p>
            </div>

            {/* List missed items */}
            <div className="flex flex-col gap-4">
              {lastQuizResult.missedWords.map((missedItem, index) => {
                const wordObj = getMissedWordDetails(missedItem.wordId);
                if (!wordObj) return null;
                return (
                  <div
                    key={`missed_${missedItem.wordId}_${index}`}
                    className="bg-surface rounded-xl border border-surface-container-high p-4 flex flex-col gap-3 shadow-sm"
                  >
                    <div className="flex justify-between items-center border-b border-surface-container-low pb-2 flex-wrap gap-2">
                      <h3 className="text-lg font-bold font-quiz-question text-on-surface flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-tertiary" /> {wordObj.word}
                      </h3>
                      <span className="bg-surface-container text-on-surface-variant text-xs font-semibold px-2.5 py-1 rounded-full">
                        {wordObj.partOfSpeech}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {/* WRONG ANSWER SLOT WITH RED BOX CANCEL LINE MATCHING IMAGE 1 */}
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-error-container/20 border border-error/20">
                        <XCircle className="text-error w-5 h-5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-xs font-bold text-error block mb-0.5 tracking-wider uppercase">YOUR ANSWER</span>
                          <p className="text-sm text-on-surface line-through decoration-error/50 font-medium">
                            {missedItem.userAnswer}
                          </p>
                        </div>
                      </div>

                      {/* CORRECT ANSWER SLOT WITH SECONDARY GREEN BOX CHECK MATCHING IMAGE 1 */}
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary-container/20 border border-secondary/20 mt-1">
                        <CheckCircle className="text-secondary w-5 h-5 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-xs font-bold text-secondary block mb-0.5 tracking-wider uppercase">CORRECT DEFINITION</span>
                          <p className="text-sm text-on-surface font-semibold">
                            {wordObj.definition}
                          </p>
                          <p className="text-xs text-on-surface-variant italic mt-1.5 font-medium border-l border-secondary/40 pl-2">
                            "{wordObj.example}"
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Done button with arrow forward at bottom matching Image 1 */}
            <div className="pt-2 pb-6">
              <button
                onClick={() => setCurrentScreen('results')}
                className="w-full bg-primary hover:bg-primary-hover text-on-primary font-bold py-4 rounded-full shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
              >
                Done
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
