import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, BookOpen, MessageSquare, CheckSquare } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MOOD_COLORS, MOOD_EMOJIS } from '../services/moodDetection.js';
import ChatPanel from './ChatPanel.jsx';
import TaskSidebar from './TaskSidebar.jsx';

export default function OutputPage() {
  const { setCurrentView, resetSession, detectedMood, aiResponse, journalText } = useApp();
  const moodColor = detectedMood ? MOOD_COLORS[detectedMood] : '#5c6df4';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 glass-strong border-b border-white/5 flex-shrink-0">
        <button
          onClick={() => setCurrentView('journal')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Edit Journal
        </button>

        <div className="flex items-center gap-3">
          {detectedMood && (
            <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-full text-sm">
              <span>{MOOD_EMOJIS[detectedMood]}</span>
              <span className="font-medium capitalize" style={{ color: moodColor }}>{detectedMood}</span>
            </div>
          )}
          <h1 className="font-display font-bold text-lg text-gradient hidden sm:block">AI Analysis</h1>
        </div>

        <motion.button
          id="new-entry-btn"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={resetSession}
          className="flex items-center gap-2 px-4 py-2 glass-strong rounded-xl text-sm text-gray-300 hover:text-white border border-white/10 hover:border-brand-500/30 transition-all"
        >
          <RotateCcw size={14} />
          New Entry
        </motion.button>
      </header>

      {/* Main 2-column layout */}
      <div className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 73px)' }}>
        {/* LEFT: Chat panel */}
        <div className="flex-1 flex flex-col border-r border-white/5">
          {/* Journal preview strip */}
          <div className="px-4 py-3 border-b border-white/5 bg-surface-800/30">
            <p className="text-xs text-gray-500 flex items-center gap-2 mb-1">
              <BookOpen size={11} />
              Your journal entry
            </p>
            <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
              {journalText}
            </p>
          </div>

          {/* Chat header */}
          <div className="px-4 py-2.5 border-b border-white/5 flex items-center gap-2">
            <MessageSquare size={14} className="text-brand-400" />
            <span className="text-xs font-semibold text-gray-300">AI Chat</span>
          </div>

          <div className="flex-1 overflow-hidden">
            <ChatPanel />
          </div>
        </div>

        {/* RIGHT: Task sidebar */}
        <div className="w-80 flex flex-col border-l border-white/5">
          <div className="px-4 py-2.5 border-b border-white/5 flex items-center gap-2">
            <CheckSquare size={14} className="text-brand-400" />
            <span className="text-xs font-semibold text-gray-300">Tasks & Schedule</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <TaskSidebar />
          </div>
        </div>
      </div>
    </div>
  );
}
