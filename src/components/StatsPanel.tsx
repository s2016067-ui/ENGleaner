import React from 'react';
import { UserStats, QuizResult } from '../types';
import { Trophy, Flame, Target, Timer, Award, BarChart3, Star, ArrowUpRight, Zap, CheckCircle2 } from 'lucide-react';

interface StatsPanelProps {
  stats: UserStats;
  history: QuizResult[];
  userName: string;
}

export default function StatsPanel({ stats, history, userName }: StatsPanelProps) {
  // Determine Skill Rank
  const getRankBadge = (masteredCount: number) => {
    if (masteredCount >= 15) return { title: 'GRE Vocab Master', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' };
    if (masteredCount >= 10) return { title: 'Golden Scholar', color: 'text-violet-500 bg-violet-500/10 border-violet-500/20' };
    if (masteredCount >= 5) return { title: 'Silver Wordsmith', color: 'text-slate-400 bg-slate-400/10 border-slate-400/20' };
    if (masteredCount >= 2) return { title: 'Bronze Lexicon', color: 'text-amber-700 bg-amber-700/10 border-amber-700/20' };
    return { title: 'ENGleaner Novice', color: 'text-primary bg-primary/10 border-primary/20' };
  };

  const rank = getRankBadge(stats.wordsMastered);

  // Average time taken
  const averageTime = history.length > 0 
    ? `${Math.round(history.reduce((acc, q) => acc + q.secondsTaken, 0) / history.length)}s` 
    : 'None';

  return (
    <div id="stats-panel-container" className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="bg-surface-container-low p-5 rounded-xl border border-surface-container-high shadow-sm">
        <h2 className="text-headline-lg font-headline-lg font-bold text-primary flex items-center gap-2">
          <BarChart3 className="text-primary w-6 h-6" /> Performance Stats
        </h2>
        <p className="text-body-md text-on-surface-variant font-medium mt-1">
          Review your learning accomplishments and monitor live weekly stats.
        </p>
      </div>

      {/* Grid: Main metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Points */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col items-center text-center">
          <Trophy className="text-amber-500 w-8 h-8 mb-2" />
          <span className="text-2xl font-bold font-display text-on-surface">{stats.points}</span>
          <span className="text-label-sm font-label-sm text-on-surface-variant mt-1.5 uppercase tracking-wide">Points Earned</span>
        </div>

        {/* Current Streak */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col items-center text-center">
          <Flame className="text-tertiary w-8 h-8 mb-2" />
          <span className="text-2xl font-bold font-display text-on-surface">{stats.streak} Days</span>
          <span className="text-label-sm font-label-sm text-on-surface-variant mt-1.5 uppercase tracking-wide">Current Streak</span>
        </div>

        {/* Words Mastered */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col items-center text-center">
          <Award className="text-secondary w-8 h-8 mb-2" />
          <span className="text-2xl font-bold font-display text-on-surface">{stats.wordsMastered}</span>
          <span className="text-label-sm font-label-sm text-on-surface-variant mt-1.5 uppercase tracking-wide">Words Mastered</span>
        </div>

        {/* Total Quizzes */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col items-center text-center">
          <Target className="text-primary w-8 h-8 mb-2" />
          <span className="text-2xl font-bold font-display text-on-surface">{stats.quizzesPlayed}</span>
          <span className="text-label-sm font-label-sm text-on-surface-variant mt-1.5 uppercase tracking-wide">Quizzes Played</span>
        </div>
      </div>

      {/* Bento Layout: Badge Achievements */}
      <div className="grid grid-cols-1 gap-6">
        {/* Level Badges Progression */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col gap-4">
          <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
            <Star className="text-amber-500 w-5 h-5" /> Badges & Milestones
          </h3>
          <p className="text-body-md text-on-surface-variant">
            Study more definition blocks and perform quizzes to level up your badges.
          </p>

          <div className="flex items-center gap-3 p-4 rounded-xl border border-surface-container-high bg-surface-container-low/50 max-w-md">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 shrink-0">
              <Award className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs uppercase text-on-surface-variant tracking-wider font-semibold">Active Title</p>
              <h4 className="text-lg font-bold text-primary mt-0.5 font-display">{rank.title}</h4>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { label: 'ENGleaner Novice', count: 0, desc: 'Joined ENGleaner' },
              { label: 'Bronze Lexicon', count: 2, desc: 'Master at least 2 words' },
              { label: 'Silver Wordsmith', count: 5, desc: 'Master at least 5 words' },
              { label: 'Golden Scholar', count: 10, desc: 'Master at least 10 words' },
              { label: 'GRE Vocab Master', count: 15, desc: 'Master at least 15 words' },
            ].map((badge) => {
              const matchesRequirement = stats.wordsMastered >= badge.count;
              return (
                <div key={badge.label} className="flex items-center gap-3 py-1">
                  <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center ${matchesRequirement ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-outline'}`}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold text-xs ${matchesRequirement ? 'text-on-surface font-bold' : 'text-outline'}`}>{badge.label}</p>
                    <p className={`text-[10px] ${matchesRequirement ? 'text-on-surface-variant' : 'text-outline-variant'}`}>{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SVG Chart: Historical accuracy rate */}
      <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col gap-4">
        <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
          <BarChart3 className="text-primary w-5 h-5" /> Recent Performance Accuracy
        </h3>
        
        {history.length > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="h-44 w-full bg-surface-container-low/50 rounded-xl p-4 flex items-end justify-between relative border border-surface-container-high">
              {/* Grid indicators */}
              <div className="absolute left-0 right-0 top-1/4 border-t border-dashed border-outline-variant/35 pointer-events-none" />
              <div className="absolute left-0 right-0 top-2/4 border-t border-dashed border-outline-variant/35 pointer-events-none" />
              <div className="absolute left-0 right-0 top-3/4 border-t border-dashed border-outline-variant/35 pointer-events-none" />
              
              {/* Render simple bars for accuracy */}
              {history.slice(-8).map((attempt, index) => (
                <div key={attempt.id} className="flex flex-col items-center flex-1 h-full justify-end group select-none">
                  <div className="text-[10px] font-bold text-primary mb-1 opacity-0 group-hover:opacity-100 transition-all">
                    {attempt.accuracy}%
                  </div>
                  <div
                    style={{ height: `${attempt.accuracy}%` }}
                    className="w-8 shrink-0 bg-gradient-to-t from-primary to-primary-container rounded-t-md cursor-pointer transition-all hover:brightness-110 shadow-sm relative"
                  >
                    <div className="absolute inset-x-0 bottom-0 top-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-[10px] font-semibold text-on-surface-variant mt-2">
                    Quiz {history.length - history.slice(-8).length + index + 1}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="flex flex-wrap gap-[16px] text-xs font-semibold text-on-surface-variant px-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-primary rounded-full" />
                <span>Quiz Score Accuracy</span>
              </div>
              <div className="flex items-center gap-1.5 ml-auto">
                <Target className="w-3.5 h-3.5 text-secondary" />
                <span>Lifetime Average Accuracy: {stats.averageAccuracy}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-amber-500" />
                <span>Average Quiz Time: {averageTime}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 bg-surface rounded-lg border border-transparent">
            <p className="text-body-md text-on-surface-variant">No quizzes recorded yet. Take your first vocabulary challenge to unlock progress analysis!</p>
          </div>
        )}
      </div>
    </div>
  );
}
