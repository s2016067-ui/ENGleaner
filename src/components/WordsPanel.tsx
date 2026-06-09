import React, { useState } from 'react';
import { Word } from '../types';
import { Search, Plus, Volume2, CheckCircle2, ChevronDown, Check, X, BookOpen, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WordsPanelProps {
  words: Word[];
  onAddCustomWord: (word: Omit<Word, 'id' | 'isCustom'>) => void;
  onToggleMastered: (wordId: string) => void;
}

export default function WordsPanel({ words, onAddCustomWord, onToggleMastered }: WordsPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPOS, setSelectedPOS] = useState<string>('All');
  const [filterMastered, setFilterMastered] = useState<string>('All'); // 'All' | 'Mastered' | 'Learning'
  const [isAddingWord, setIsAddingWord] = useState(false);

  // Custom word state
  const [newWord, setNewWord] = useState('');
  const [newPOS, setNewPOS] = useState<'Noun' | 'Verb' | 'Adjective' | 'Adverb'>('Noun');
  const [newDefinition, setNewDefinition] = useState('');
  const [newExample, setNewExample] = useState('');
  const [validationError, setValidationError] = useState('');

  // Pronounce word using Web Speech API
  const handlePronounce = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.85; // Slightly slower for clear educational hearing
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!newWord.trim() || !newDefinition.trim() || !newExample.trim()) {
      setValidationError('All fields are required.');
      return;
    }

    if (words.some(w => w.word.toLowerCase() === newWord.trim().toLowerCase())) {
      setValidationError('This word already exists in your list.');
      return;
    }

    onAddCustomWord({
      word: newWord.trim(),
      partOfSpeech: newPOS,
      definition: newDefinition.trim(),
      example: newExample.trim(),
    });

    // Reset values
    setNewWord('');
    setNewPOS('Noun');
    setNewDefinition('');
    setNewExample('');
    setIsAddingWord(false);
  };

  // Filter words
  const filteredWords = words.filter(word => {
    const matchesSearch =
      word.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      word.example.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPOS = selectedPOS === 'All' || word.partOfSpeech === selectedPOS;
    
    const matchesMastered =
      filterMastered === 'All' ||
      (filterMastered === 'Mastered' && word.mastered) ||
      (filterMastered === 'Learning' && !word.mastered);

    return matchesSearch && matchesPOS && matchesMastered;
  });

  return (
    <div id="words-panel-container" className="flex flex-col gap-6">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-surface-container-low p-5 rounded-xl border border-surface-container-high shadow-sm">
        <div>
          <h2 className="text-headline-lg font-headline-lg font-bold text-primary flex items-center gap-2">
            <BookOpen className="text-primary w-6 h-6" /> Word Bank
          </h2>
          <p className="text-body-md text-on-surface-variant font-medium mt-1">
            Browse and grow {words.length} terms ({words.filter(w => w.isCustom).length} custom additions)
          </p>
        </div>
        <button
          onClick={() => setIsAddingWord(true)}
          className="bg-primary text-on-primary hover:bg-primary/90 text-label-lg font-label-lg py-2.5 px-4 rounded-full flex items-center gap-2 transition-all shadow-md active:scale-95"
        >
          <Plus className="w-4 h-4" /> Add Word
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4 bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
          <input
            type="text"
            placeholder="Search word, definition, or example..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-surface border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-body-md text-on-surface placeholder:text-outline-variant"
          />
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'Adjective', 'Noun', 'Verb', 'Adverb'].map((pos) => (
              <button
                key={pos}
                onClick={() => setSelectedPOS(pos)}
                className={`text-label-sm font-label-sm px-3.5 py-1.5 rounded-full border transition-all ${
                  selectedPOS === pos
                    ? 'bg-primary border-primary text-on-primary shadow-sm'
                    : 'bg-surface border-outline-variant text-on-surface-variant hover:border-outline'
                }`}
              >
                {pos}s
              </button>
            ))}
          </div>

          <div className="h-6 w-px bg-outline-variant hidden sm:block" />

          <div className="flex gap-2">
            {['All', 'Learning', 'Mastered'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterMastered(status)}
                className={`text-label-sm font-label-sm px-3.5 py-1.5 rounded-full border transition-all ${
                  filterMastered === status
                    ? 'bg-secondary border-secondary text-on-secondary shadow-sm'
                    : 'bg-surface border-outline-variant text-on-surface-variant hover:border-outline'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Word Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredWords.length > 0 ? (
          filteredWords.map((word) => (
            <div
              key={word.id}
              className={`bg-surface-container-lowest border rounded-xl p-5 shadow-sm transition-all duration-300 flex flex-col gap-3 relative overflow-hidden group hover:shadow-[0_4px_20px_rgba(15,82,186,0.06)] hover:border-primary/20 ${
                word.mastered ? 'border-secondary-container bg-emerald-50/10' : 'border-surface-container-high'
              }`}
            >
              {word.mastered && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-secondary/10 rounded-bl-full flex items-center justify-center -mr-2 -mt-2 z-0">
                  <Check className="w-5 h-5 text-secondary mr-2.5 mt-2" />
                </div>
              )}

              {/* Word Header */}
              <div className="flex justify-between items-center border-b border-surface-container-low pb-3 z-10">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold font-quiz-question text-on-surface flex items-center gap-2">
                    {word.word}
                  </h3>
                  <button
                    onClick={() => handlePronounce(word.word)}
                    className="p-1.5 rounded-full hover:bg-surface-container-low text-primary-container transition-all active:scale-90"
                    title="Listen to translation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 pr-7">
                  <span className="bg-surface-container text-on-surface-variant text-label-sm font-label-sm px-2.5 py-0.5 rounded-full shadow-sm select-none">
                    {word.partOfSpeech}
                  </span>
                  {word.isCustom && (
                    <span className="bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                      Custom
                    </span>
                  )}
                </div>
              </div>

              {/* Meaning & Example */}
              <div className="flex flex-col gap-2 z-10">
                <p className="text-body-md text-on-surface font-medium leading-relaxed">
                  {word.definition}
                </p>
                <p className="text-body-md text-on-surface-variant italic leading-relaxed pl-3 border-l-2 border-surface-container-high">
                  "{word.example}"
                </p>
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-2 pt-1 border-t border-surface-container-low/50 z-10">
                <button
                  onClick={() => onToggleMastered(word.id)}
                  className={`text-label-sm font-label-sm px-4 py-2 rounded-full border transition-all flex items-center gap-1.5 active:scale-95 ${
                    word.mastered
                      ? 'bg-secondary/10 border-secondary/30 text-secondary hover:bg-secondary/15'
                      : 'bg-surface border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {word.mastered ? 'Mastered' : 'Mark as Mastered'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-surface-container-lowest border border-dashed border-surface-container-high rounded-xl p-8">
            <AlertCircle className="w-12 h-12 text-outline-variant mx-auto mb-3" />
            <p className="text-body-lg text-on-surface font-semibold">No words match your selection</p>
            <p className="text-body-md text-on-surface-variant mt-1">Try expanding your search query or clear the active filter.</p>
          </div>
        )}
      </div>

      {/* Add Custom Word Modal */}
      <AnimatePresence>
        {isAddingWord && (
          <div className="fixed inset-0 bg-neutral-950/50 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-surface-container-lowest rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-surface-container-high"
            >
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-surface-container-low">
                <h3 className="text-headline-lg font-bold text-primary flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" /> Add Custom Word
                </h3>
                <button
                  onClick={() => setIsAddingWord(false)}
                  className="p-1.5 rounded-full hover:bg-surface-container-low text-on-surface-variant transition-all active:scale-95"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {validationError && (
                <div className="mb-4 bg-tertiary-container/10 border border-tertiary/20 text-tertiary p-3 rounded-lg flex items-center gap-2 text-label-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                {/* Word */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-label-lg text-on-surface font-semibold">Word Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Audacious"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    className="px-4 py-2 bg-surface border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>

                {/* Part of Speech */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-label-lg text-on-surface font-semibold">Part of Speech</label>
                  <select
                    value={newPOS}
                    onChange={(e) => setNewPOS(e.target.value as any)}
                    className="px-4 py-2 bg-surface border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    <option value="Noun">Noun</option>
                    <option value="Verb">Verb</option>
                    <option value="Adjective">Adjective</option>
                    <option value="Adverb">Adverb</option>
                  </select>
                </div>

                {/* Definition */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-label-lg text-on-surface font-semibold">Definition</label>
                  <textarea
                    required
                    placeholder="e.g., Showing a willingness to take surprisingly bold risks."
                    value={newDefinition}
                    onChange={(e) => setNewDefinition(e.target.value)}
                    rows={3}
                    className="px-4 py-2 bg-surface border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:outline-none text-body-md"
                  />
                </div>

                {/* Example sentence */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-label-lg text-on-surface font-semibold">Example Sentence</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Her audacious plan was carried out with precise success."
                    value={newExample}
                    onChange={(e) => setNewExample(e.target.value)}
                    className="px-4 py-2 bg-surface border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>

                {/* Double Submit Buttons */}
                <div className="flex gap-3 justify-end items-center mt-4 pt-4 border-t border-surface-container-low">
                  <button
                    type="button"
                    onClick={() => setIsAddingWord(false)}
                    className="px-5 py-2.5 bg-surface border border-outline-variant rounded-full text-label-lg font-label-lg text-on-surface-variant hover:bg-surface-container"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-label-lg font-label-lg shadow-md active:scale-95 transition-all"
                  >
                    Add to Bank
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
