import React, { useState, useEffect } from 'react';
import { Word, UserStats, QuizResult } from './types';
import { PRESET_WORDS } from './data';
import QuizPanel from './components/QuizPanel';
import WordsPanel from './components/WordsPanel';
import StatsPanel from './components/StatsPanel';
import ProfilePanel from './components/ProfilePanel';
import { BookOpen, Trophy, Flame, User, GraduationCap, CircleUser, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'quiz' | 'words' | 'stats' | 'profile'>('quiz');
  
  // Stored state keys
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('lexi_username') || 'You (ENGleaner)';
  });

  const [customWords, setCustomWords] = useState<Word[]>(() => {
    const stored = localStorage.getItem('lexi_custom_words');
    return stored ? JSON.parse(stored) : [];
  });

  // Stored mastered word ids
  const [masteredWordIds, setMasteredWordIds] = useState<string[]>(() => {
    const stored = localStorage.getItem('lexi_mastered_word_ids');
    // Pre-populate some word IDs to match the screenshots (e.g. 14 mastered)
    return stored ? JSON.parse(stored) : ['w1', 'w5', 'w9', 'w12', 'w18'];
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const stored = localStorage.getItem('lexi_stats');
    if (stored) return JSON.parse(stored);
    
    // Default stats to match screenshot (12 days streak, 2450 points, 342 mastered)
    return {
      points: 2450,
      streak: 12,
      wordsMastered: 342,
      quizzesPlayed: 14,
      averageAccuracy: 88,
      bestStreak: 15,
    };
  });

  const [quizHistory, setQuizHistory] = useState<QuizResult[]>(() => {
    const stored = localStorage.getItem('lexi_quiz_history');
    if (stored) return JSON.parse(stored);

    // Initial mock history for analytics presentation
    return [
      {
        id: 'q1',
        score: 9,
        total: 10,
        accuracy: 90,
        timeTaken: '1m 45s',
        secondsTaken: 105,
        createdAt: 'Yesterday',
        streak: 11,
        missedWords: [],
      },
      {
        id: 'q2',
        score: 8,
        total: 10,
        accuracy: 80,
        timeTaken: '2m 14s',
        secondsTaken: 134,
        createdAt: '2 days ago',
        streak: 10,
        missedWords: [],
      }
    ];
  });

  // Combine default words and custom words, mapping the dynamic mastered properties
  const words: Word[] = [...PRESET_WORDS, ...customWords].map((word) => ({
    ...word,
    mastered: masteredWordIds.includes(word.id),
  }));

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem('lexi_username', userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem('lexi_custom_words', JSON.stringify(customWords));
  }, [customWords]);

  useEffect(() => {
    localStorage.setItem('lexi_mastered_word_ids', JSON.stringify(masteredWordIds));
  }, [masteredWordIds]);

  useEffect(() => {
    localStorage.setItem('lexi_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('lexi_quiz_history', JSON.stringify(quizHistory));
  }, [quizHistory]);

  // Actions
  const handleAddCustomWord = (wordData: Omit<Word, 'id' | 'isCustom'>) => {
    const newCustomWord: Word = {
      ...wordData,
      id: 'custom_' + Date.now(),
      isCustom: true,
    };
    const updated = [newCustomWord, ...customWords];
    setCustomWords(updated);
  };

  const handleToggleMastered = (wordId: string) => {
    let newMasteredIds = [...masteredWordIds];
    if (newMasteredIds.includes(wordId)) {
      newMasteredIds = newMasteredIds.filter((id) => id !== wordId);
    } else {
      newMasteredIds.push(wordId);
    }
    setMasteredWordIds(newMasteredIds);

    // Recalculate stats wordsMastered dynamically based on screenshot balance + new selections
    setStats((prev) => {
      const delta = newMasteredIds.length - masteredWordIds.length;
      return {
        ...prev,
        wordsMastered: Math.max(0, prev.wordsMastered + delta),
      };
    });
  };

  const handleCompleteQuiz = (
    score: number,
    total: number,
    seconds: number,
    missed: { wordId: string; userAnswer: string }[]
  ) => {
    const accuracy = Math.round((score / total) * 100);
    const resultId = 'qres_' + Date.now();
    
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeTakenStr = minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;

    const newResult: QuizResult = {
      id: resultId,
      score,
      total,
      accuracy,
      timeTaken: timeTakenStr,
      secondsTaken: seconds,
      createdAt: 'Just now',
      streak: stats.streak + (score >= 6 ? 1 : 0), // Increments streak if passed with >=60% accuracy
      missedWords: missed,
    };

    const newHistory = [newResult, ...quizHistory];
    setQuizHistory(newHistory);

    // Update Stats
    setStats((prev) => {
      const newStreak = score >= 6 ? prev.streak + 1 : prev.streak;
      const pointsGain = score * 10;
      const totalAccuracy = prev.averageAccuracy * prev.quizzesPlayed + accuracy;
      const newQuizzesPlayed = prev.quizzesPlayed + 1;
      const calculatedAccuracy = Math.round(totalAccuracy / newQuizzesPlayed);

      return {
        ...prev,
        points: prev.points + pointsGain,
        streak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        quizzesPlayed: newQuizzesPlayed,
        averageAccuracy: calculatedAccuracy,
      };
    });
  };

  const handleResetEverythingState = () => {
    setUserName('You (ENGleaner)');
    setCustomWords([]);
    setMasteredWordIds([]);
    setQuizHistory([]);
    setStats({
      points: 0,
      streak: 0,
      wordsMastered: 0,
      quizzesPlayed: 0,
      averageAccuracy: 0,
      bestStreak: 0,
    });
    localStorage.removeItem('lexi_username');
    localStorage.removeItem('lexi_custom_words');
    localStorage.removeItem('lexi_mastered_word_ids');
    localStorage.removeItem('lexi_stats');
    localStorage.removeItem('lexi_quiz_history');
  };

  // Nav labels helper
  const tabs = [
    { id: 'quiz', label: 'Quiz', icon: GraduationCap },
    { id: 'words', label: 'Words', icon: BookOpen },
    { id: 'stats', label: 'Stats', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
  ] as const;

  return (
    <div id="lexi-root" className="min-h-screen bg-background text-on-background flex flex-col antialiased">
      
      {/* GLOBAL HEADER BAR */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-surface-container-lowest border-b border-surface-container-high shadow-xs z-40 transition-all duration-200">
        <div className="flex justify-between items-center w-full max-w-[600px] md:max-w-7xl mx-auto h-full px-5">
          {/* Logo Name centered or aligned */}
          <h1 className="text-xl font-bold text-primary flex items-center gap-1.5 font-headline-lg tracking-tight select-none">
            <GraduationCap className="text-primary w-6 h-6 shrink-0" />
            <span>ENGleaner</span>
          </h1>

          {/* User profile toggle tab click shortcut */}
          <button
            aria-label="Profile"
            className={`text-on-surface-variant hover:bg-surface-container p-2 rounded-full transition-all active:scale-95 flex items-center justify-center cursor-pointer ${
              activeTab === 'profile' ? 'bg-primary-container/20 text-primary' : ''
            }`}
            onClick={() => setActiveTab('profile')}
          >
            <CircleUser className="w-5 h-5 text-primary" />
          </button>
        </div>
      </header>

      {/* VIEWPORTS LAYOUT WRAPPER */}
      <div className="flex-grow flex w-full max-w-7xl mx-auto pt-20 pb-24 md:pb-8 px-4 gap-6">
        
        {/* DESKTOP PERSISTENT SIDE NAVIGATION BAR */}
        <aside className="hidden md:flex flex-col w-64 bg-surface-container-lowest border border-surface-container-high rounded-2xl p-5 shadow-sm h-fit gap-6 sticky top-24 shrink-0 justify-between">
          <div className="flex flex-col gap-6">
            <div className="border-b border-surface-container-low pb-3">
              <p className="text-[11px] uppercase tracking-widest text-on-surface-variant font-bold">ENGleaner Hub</p>
              <h2 className="text-base font-bold text-on-surface mt-1 truncate">{userName}</h2>
            </div>
            
            <nav className="flex flex-col gap-2">
              {tabs.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3.5 py-3 px-4.5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                      isActive
                        ? 'bg-primary text-on-primary shadow-md font-bold'
                        : 'text-on-surface-variant hover:bg-surface hover:text-on-surface'
                    }`}
                  >
                    <TabIcon className="w-5 h-5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Simple streak counter widget on desktop bottom rail */}
          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container-high flex items-center gap-3 shadow-inner">
            <Flame className="w-6 h-6 text-tertiary shrink-0 animate-bounce fill-current" />
            <div>
              <p className="text-xs font-bold text-on-surface leading-tight">{stats.streak} Days active</p>
              <p className="text-[10px] text-on-surface-variant leading-tight mt-0.5">Durable streak</p>
            </div>
          </div>
        </aside>

        {/* CONTAINER CONTENT VIEW */}
        <main className="flex-1 w-full max-w-[600px] mx-auto md:max-w-none flex flex-col pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              {activeTab === 'quiz' && (
                <QuizPanel
                  words={words}
                  stats={stats}
                  history={quizHistory}
                  onCompleteQuiz={handleCompleteQuiz}
                  userName={userName}
                />
              )}

              {activeTab === 'words' && (
                <WordsPanel
                  words={words}
                  onAddCustomWord={handleAddCustomWord}
                  onToggleMastered={handleToggleMastered}
                />
              )}

              {activeTab === 'stats' && (
                <StatsPanel
                  stats={stats}
                  history={quizHistory}
                  userName={userName}
                />
              )}

              {activeTab === 'profile' && (
                <ProfilePanel
                  userName={userName}
                  onUpdateUserName={setUserName}
                  onResetStats={handleResetEverythingState}
                  stats={stats}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* MOBILE PERSISTENT BOTTOM TAB BAR (Hidden on medium/large screens) */}
      <nav className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 w-[90%] max-w-[500px] z-50 flex justify-around items-center py-2.5 px-4 bg-surface-container-lowest border border-surface-container-high shadow-[0_4px_30px_rgba(0,0,0,0.06)] rounded-full backdrop-blur-md select-none">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-full transition-all duration-200 cursor-pointer active:scale-95 ${
                isActive
                  ? 'bg-primary text-on-primary px-5.5 shadow-md scale-102 font-bold'
                  : 'text-on-surface-variant'
              }`}
            >
              <TabIcon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-semibold mt-1 uppercase tracking-wide">{isActive ? tab.label : ''}</span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}
