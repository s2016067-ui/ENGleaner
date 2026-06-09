import React, { useState } from 'react';
import { UserStats } from '../types';
import { User, Settings, AlertTriangle, ShieldCheck, RefreshCw, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface ProfilePanelProps {
  userName: string;
  onUpdateUserName: (name: string) => void;
  onResetStats: () => void;
  stats: UserStats;
}

export default function ProfilePanel({ userName, onUpdateUserName, onResetStats, stats }: ProfilePanelProps) {
  const [tempName, setTempName] = useState(userName);
  const [studyLevel, setStudyLevel] = useState('Intermediate');
  const [resetConfirm, setResetConfirm] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      onUpdateUserName(tempName.trim());
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  const handleStatsReset = () => {
    onResetStats();
    setResetConfirm(false);
  };

  return (
    <div id="profile-panel-container" className="flex flex-col gap-6">
      {/* Header Info */}
      <div className="bg-surface-container-low p-5 rounded-xl border border-surface-container-high shadow-sm">
        <h2 className="text-headline-lg font-headline-lg font-bold text-primary flex items-center gap-2">
          <User className="text-primary w-6 h-6" /> User Profile & Settings
        </h2>
        <p className="text-body-md text-on-surface-variant font-medium mt-1">
          Customize your experience, modify difficulty parameters, or manage stored progress.
        </p>
      </div>

      <div className="max-w-2xl">
        {/* Profile Card & Customization */}
        <div className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm flex flex-col gap-4">
          <h3 className="text-headline-md font-bold text-on-surface flex items-center gap-2">
            <Settings className="text-primary w-5 h-5" /> Account Details
          </h3>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-lg text-on-surface font-semibold">Vocabulary Nickname</label>
              <input
                type="text"
                required
                maxLength={20}
                placeholder="e.g., WordLearner"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="px-4 py-2 bg-surface border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-body-md"
              />
              <p className="text-[10px] text-on-surface-variant">Your nickname across stats panels and achievements.</p>
            </div>

            {/* Study Tier */}
            <div className="flex flex-col gap-1.5">
              <label className="text-label-lg text-on-surface font-semibold">Linguistic Difficulty Tier</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'Beginner', text: 'High School' },
                  { value: 'Intermediate', text: 'SAT / TOEFL' },
                  { value: 'Advanced', text: 'GRE / IELTS' },
                ].map((tier) => (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() => setStudyLevel(tier.value)}
                    className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                      studyLevel === tier.value
                        ? 'bg-primary-container/15 border-primary text-primary shadow-sm'
                        : 'bg-surface border-outline-variant text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    <span>{tier.value}</span>
                    <span className="text-[9px] font-normal opacity-75 mt-0.5">{tier.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center gap-3 pt-3">
              <button
                type="submit"
                className="bg-primary text-on-primary hover:bg-primary-hover text-label-lg font-label-lg px-6 py-2.5 rounded-full shadow-md active:scale-95 transition-all"
              >
                Save Preferences
              </button>
              {savedSuccess && (
                <span className="text-secondary text-xs font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Preferences Saved!
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
