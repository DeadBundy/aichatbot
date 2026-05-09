import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, BookOpen, BarChart3, Settings, Menu, X, Sparkles, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MOOD_EMOJIS, MOOD_COLORS } from '../services/moodDetection.js';

const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 w-full text-left
      ${active
        ? 'bg-brand-600/30 text-brand-300 border border-brand-500/30'
        : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
  >
    <Icon size={18} />
    <span className="text-sm font-medium">{label}</span>
    {active && <ChevronRight size={14} className="ml-auto text-brand-400" />}
  </button>
);

export default function LandingPage() {
  const { setCurrentView, journalHistory, detectedMood } = useApp();
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    setParticles(Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    })));
  }, []);

  const moodCount = journalHistory.reduce((acc, entry) => {
    if (entry.mood) acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});

  const topMood = Object.entries(moodCount).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-brand-500/20"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{ y: [-10, 10, -10], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-purple flex items-center justify-center">
            <Brain size={20} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-gradient">AI Journal</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-surface-800 px-3 py-1.5 rounded-full border border-white/5">
          <Sparkles size={12} className="text-brand-400" />
          Powered by Groq LLaMA 3
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Animated brain icon */}
          <motion.div
            className="mb-8 relative inline-block"
            animate={{ y: [-5, 5, -5] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-500 via-accent-purple to-accent-pink flex items-center justify-center shadow-2xl"
              style={{ boxShadow: '0 0 60px rgba(92, 109, 244, 0.4)' }}>
              <Brain size={44} className="text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-accent-green rounded-full flex items-center justify-center text-xs">✨</div>
          </motion.div>

          <h1 className="font-display text-5xl font-bold mb-4 leading-tight">
            Your AI-Powered<br />
            <span className="text-gradient">Emotional Journal</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Write your thoughts, detect your mood via camera, and get personalized AI insights,
            task plans, and emotional support — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              id="start-journaling-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentView('journal')}
              className="glow-btn px-8 py-4 bg-gradient-to-r from-brand-600 to-accent-purple rounded-2xl font-semibold text-white text-lg flex items-center gap-3 justify-center"
            >
              <BookOpen size={22} />
              Start Journaling
              <ChevronRight size={18} />
            </motion.button>

            {journalHistory.length > 0 && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setCurrentView('history')}
                className="px-8 py-4 glass rounded-2xl font-semibold text-gray-300 text-lg flex items-center gap-3 justify-center hover:text-white transition-colors"
              >
                <BarChart3 size={22} />
                View History
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Stats row */}
        {journalHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-3 gap-6 max-w-md mx-auto"
          >
            {[
              { label: 'Entries', value: journalHistory.length, icon: '📝' },
              { label: 'Top Mood', value: topMood ? MOOD_EMOJIS[topMood] : '–', icon: '🎭' },
              { label: 'Streak', value: `${Math.min(journalHistory.length, 7)}d`, icon: '🔥' },
            ].map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 flex flex-wrap gap-3 justify-center"
        >
          {['🎤 Voice Input', '📷 Mood Camera', '🤖 AI Analysis', '📋 Task Planner', '💬 AI Chat', '📊 History'].map((f, i) => (
            <span key={i} className="px-4 py-2 glass rounded-full text-sm text-gray-300 border border-white/5">
              {f}
            </span>
          ))}
        </motion.div>
      </main>

      {/* Disclaimer */}
      <footer className="relative z-10 text-center pb-6 text-xs text-gray-600 px-4">
        ⚠️ AI Journal is NOT a medical or therapeutic tool. For mental health support, consult a professional.
      </footer>
    </div>
  );
}
