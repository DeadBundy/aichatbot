import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, ArrowLeft, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { analyzeJournal } from '../services/groqService.js';
import { MOOD_EMOJIS, MOOD_COLORS } from '../services/moodDetection.js';
import MoodCamera from './MoodCamera.jsx';
import VoiceInput from './VoiceInput.jsx';

const charLimitMax = 2000;

export default function JournalInput() {
  const {
    apiKey, saveApiKey,
    journalText, setJournalText,
    detectedMood,
    setAiResponse,
    setCurrentView,
    isAnalyzing, setIsAnalyzing,
    setTasks,
    saveJournalEntry,
    setChatMessages,
  } = useApp();

  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [showApiInput, setShowApiInput] = useState(!apiKey);
  const [error, setError] = useState(null);
  const charCount = journalText.length;

  const handleAnalyze = async () => {
    if (!journalText.trim()) {
      setError('Please write something in your journal first!');
      return;
    }
    if (!localApiKey.trim()) {
      setError('Please enter your Groq API key.');
      setShowApiInput(true);
      return;
    }
    saveApiKey(localApiKey.trim());
    setError(null);
    setIsAnalyzing(true);

    try {
      const result = await analyzeJournal(journalText, detectedMood, localApiKey.trim());
      setAiResponse(result);
      setTasks(result.tasks || []);
      // Seed chat with AI's first response
      setChatMessages([
        { role: 'assistant', content: result.response || 'Hey! I\'ve analyzed your journal.' }
      ]);
      saveJournalEntry({ text: journalText, mood: detectedMood, aiResponse: result });
      setCurrentView('output');
    } catch (e) {
      setError(`AI Error: ${e.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const moodColor = detectedMood ? MOOD_COLORS[detectedMood] : '#5c6df4';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4 glass-strong border-b border-white/5">
        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <h1 className="font-display font-bold text-lg text-gradient">New Journal Entry</h1>
        <div className="text-xs text-gray-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      </header>

      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Main input area */}
        <div className="flex-1 flex flex-col p-6 gap-4 overflow-y-auto">
          {/* API Key banner */}
          <AnimatePresence>
            {showApiInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="glass rounded-2xl p-4 border border-brand-500/20"
              >
                <p className="text-xs text-gray-400 mb-2 flex items-center gap-2">
                  <Sparkles size={12} className="text-brand-400" />
                  Enter your <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" className="text-brand-400 underline">Groq API Key</a> to enable AI analysis
                </p>
                <div className="flex gap-2">
                  <input
                    id="api-key-input"
                    type="password"
                    placeholder="gsk_..."
                    value={localApiKey}
                    onChange={e => setLocalApiKey(e.target.value)}
                    className="flex-1 bg-surface-700 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-brand-500/50"
                  />
                  <button
                    onClick={() => { saveApiKey(localApiKey); setShowApiInput(false); }}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-xl text-sm font-medium transition-colors"
                  >
                    Save
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mood indicator */}
          {detectedMood && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 px-4 py-3 glass rounded-2xl"
            >
              <span className="text-2xl">{MOOD_EMOJIS[detectedMood]}</span>
              <div>
                <p className="text-xs text-gray-500">Detected mood</p>
                <p className="text-sm font-semibold capitalize" style={{ color: moodColor }}>
                  {detectedMood}
                </p>
              </div>
              <div className="ml-auto w-2 h-2 rounded-full animate-pulse" style={{ background: moodColor }} />
            </motion.div>
          )}

          {/* Journal textarea */}
          <div className="flex-1 relative">
            <textarea
              id="journal-textarea"
              value={journalText}
              onChange={e => setJournalText(e.target.value.slice(0, charLimitMax))}
              placeholder="Write about your day... How are you feeling? What's on your mind? The AI will analyze your mood, extract tasks, and provide personalized support.

Example: 'Aaj thoda anxious feel kar raha hu because of the presentation tomorrow. Also need to call mom and finish the project report...'"
              className="w-full h-full min-h-[300px] bg-surface-800/60 border border-white/8 rounded-2xl px-5 py-4 text-white placeholder-gray-600 text-base leading-relaxed resize-none focus:outline-none focus:border-brand-500/40 transition-colors"
              style={{ borderColor: journalText ? `${moodColor}30` : undefined }}
            />
            <div className={`absolute bottom-3 right-4 text-xs ${charCount > charLimitMax * 0.9 ? 'text-amber-400' : 'text-gray-600'}`}>
              {charCount}/{charLimitMax}
            </div>
          </div>

          {/* Voice input */}
          <div className="glass rounded-2xl px-4 py-3">
            <VoiceInput onTranscript={(t) => setJournalText(prev => prev ? prev + ' ' + t : t)} />
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analyze button */}
          <motion.button
            id="analyze-journal-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAnalyze}
            disabled={isAnalyzing || !journalText.trim()}
            className="glow-btn w-full py-4 bg-gradient-to-r from-brand-600 to-accent-purple rounded-2xl font-semibold text-white text-base flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Analyze My Journal
                <Send size={16} />
              </>
            )}
          </motion.button>

          {!apiKey && !showApiInput && (
            <button onClick={() => setShowApiInput(true)} className="text-xs text-gray-500 hover:text-brand-400 transition-colors text-center">
              ⚙️ Configure API Key
            </button>
          )}
        </div>

        {/* Right sidebar - Camera */}
        <div className="w-72 p-4 border-l border-white/5 overflow-y-auto">
          <MoodCamera />

          {/* Writing prompts */}
          <div className="mt-4 glass rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-gray-400 mb-3">💡 Writing Prompts</h3>
            <div className="flex flex-col gap-2">
              {[
                'How are you feeling right now?',
                'What went well today?',
                'What\'s stressing you out?',
                'What do you want to achieve?',
                'What are you grateful for?',
              ].map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setJournalText(prev => prev ? prev + '\n\n' + prompt + ' ' : prompt + ' ')}
                  className="text-left text-xs text-gray-500 hover:text-brand-300 hover:bg-brand-500/10 px-3 py-2 rounded-lg transition-all"
                >
                  + {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
