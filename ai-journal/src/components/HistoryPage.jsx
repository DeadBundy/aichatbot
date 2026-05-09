import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Calendar, Brain } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MOOD_EMOJIS, MOOD_COLORS, MOOD_LABELS } from '../services/moodDetection.js';

const MoodBar = ({ mood, count, max }) => {
  const color = MOOD_COLORS[mood] || '#5c6df4';
  return (
    <div className="flex items-center gap-3">
      <span className="w-6 text-center">{MOOD_EMOJIS[mood] || '😐'}</span>
      <div className="flex-1 h-2 bg-surface-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(count / max) * 100}%` }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-xs text-gray-500 w-6 text-right">{count}</span>
    </div>
  );
};

export default function HistoryPage() {
  const { journalHistory, setCurrentView } = useApp();

  const moodCount = journalHistory.reduce((acc, e) => {
    if (e.mood) acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});

  const maxCount = Math.max(...Object.values(moodCount), 1);
  const dominantMood = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0]?.[0];

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 glass-strong border-b border-white/5">
        <button onClick={() => setCurrentView('landing')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="font-display font-bold text-xl text-gradient">Journal History</h1>
        <span className="text-xs text-gray-500">{journalHistory.length} entries</span>
      </header>

      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Entries list */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3">
          {journalHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Brain size={40} className="mb-3 opacity-30" />
              <p>No journal entries yet.</p>
              <button onClick={() => setCurrentView('journal')} className="mt-4 text-brand-400 text-sm hover:underline">Start journaling</button>
            </div>
          ) : (
            journalHistory.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-4 hover:border-brand-500/20 transition-all cursor-default"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    {entry.mood && (
                      <span className="text-xl">{MOOD_EMOJIS[entry.mood]}</span>
                    )}
                    <div>
                      <p className="text-xs font-medium capitalize" style={{ color: entry.mood ? MOOD_COLORS[entry.mood] : '#9ca3af' }}>
                        {entry.mood ? MOOD_LABELS[entry.mood] : 'No mood'}
                      </p>
                      <p className="text-xs text-gray-600">{formatDate(entry.date)}</p>
                    </div>
                  </div>
                  <Calendar size={13} className="text-gray-600 flex-shrink-0 mt-0.5" />
                </div>
                <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">{entry.text}</p>
                {entry.aiResponse?.tasks?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {entry.aiResponse.tasks.slice(0, 3).map((t, j) => (
                      <span key={j} className="text-xs bg-brand-600/15 text-brand-300 px-2 py-0.5 rounded-full">
                        {t.slice(0, 30)}{t.length > 30 ? '…' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>

        {/* Stats panel */}
        <div className="w-72 p-4 border-l border-white/5 overflow-y-auto">
          <div className="glass rounded-2xl p-4 mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
              <TrendingUp size={15} className="text-brand-400" />
              Mood Statistics
            </h3>
            <div className="flex flex-col gap-3">
              {Object.entries(moodCount).sort((a, b) => b[1] - a[1]).map(([mood, count]) => (
                <MoodBar key={mood} mood={mood} count={count} max={maxCount} />
              ))}
            </div>
          </div>

          {dominantMood && (
            <div className="glass rounded-2xl p-4">
              <p className="text-xs text-gray-500 mb-2">🧠 Weekly Insight</p>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{MOOD_EMOJIS[dominantMood]}</span>
                <div>
                  <p className="text-sm font-bold capitalize" style={{ color: MOOD_COLORS[dominantMood] }}>
                    {MOOD_LABELS[dominantMood]}
                  </p>
                  <p className="text-xs text-gray-500">Most frequent mood</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                You've been mostly {dominantMood} lately.
                {dominantMood === 'sad' && " Remember to take breaks and talk to someone you trust. 💙"}
                {dominantMood === 'happy' && " Keep up the positive energy! 🎉"}
                {dominantMood === 'angry' && " Try some grounding exercises when you feel stressed. 🌊"}
                {dominantMood === 'anxious' && " Breathing exercises can help calm your nerves. 🤗"}
                {dominantMood === 'neutral' && " Consistency is great — keep building good habits. 🌿"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
