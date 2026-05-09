import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Clock, Lightbulb, Calendar, Bell, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MOOD_COLORS, MOOD_EMOJIS } from '../services/moodDetection.js';
import axios from 'axios';
import { useState } from 'react';

export default function TaskSidebar() {
  const { aiResponse, tasks, completedTasks, toggleTaskComplete, detectedMood } = useApp();
  const [notifyingTask, setNotifyingTask] = useState(null);
  const moodColor = detectedMood ? MOOD_COLORS[detectedMood] : '#5c6df4';

  const sendWhatsAppReminder = async (task, index) => {
    setNotifyingTask(index);
    try {
      await axios.post('/api/v1/notification/send-whatsapp', { task });
      alert('WhatsApp reminder sent successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send WhatsApp reminder.');
    } finally {
      setNotifyingTask(null);
    }
  };

  if (!aiResponse) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center opacity-60">
        <div className="w-16 h-16 bg-surface-700 rounded-full flex items-center justify-center mb-4">
          <Lightbulb size={24} className="text-gray-400" />
        </div>
        <h3 className="text-gray-300 font-medium mb-2">Awaiting your thoughts</h3>
        <p className="text-xs text-gray-500 max-w-[200px] leading-relaxed">
          Share how you're feeling, and I'll generate some thoughtful tasks and suggestions for you.
        </p>
      </div>
    );
  }

  const completionRate = tasks.length > 0 ? Math.round((completedTasks.size / tasks.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto p-4">
      {/* Mood & Analysis strip */}
      <div className="glass rounded-2xl p-4" style={{ borderColor: `${moodColor}30` }}>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">{detectedMood ? MOOD_EMOJIS[detectedMood] : '🧠'}</span>
          <div>
            <p className="text-xs text-gray-500">Mood Analysis</p>
            <p className="text-sm font-semibold capitalize" style={{ color: moodColor }}>
              {detectedMood || 'Analyzed'}
            </p>
          </div>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">{aiResponse.mood_analysis}</p>
      </div>

      {/* Tasks */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <CheckCircle2 size={15} className="text-brand-400" />
            Tasks
          </h3>
          {tasks.length > 0 && (
            <span className="text-xs text-gray-500">{completedTasks.size}/{tasks.length}</span>
          )}
        </div>

        {/* Progress bar */}
        {tasks.length > 0 && (
          <div className="mb-3">
            <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-purple"
              />
            </div>
            <p className="text-xs text-gray-600 mt-1">{completionRate}% complete</p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <AnimatePresence>
            {tasks.map((task, i) => {
              const done = completedTasks.has(i);
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="task-item"
                >
                  <div
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200
                      ${done
                        ? 'bg-surface-700/50 opacity-60'
                        : 'bg-surface-700 hover:bg-surface-600'
                      }`}
                  >
                    <button onClick={() => toggleTaskComplete(i)} className="flex items-start gap-3 flex-1 text-left">
                      <div className="mt-0.5 flex-shrink-0">
                        {done
                          ? <CheckCircle2 size={16} className="text-brand-400" />
                          : <Circle size={16} className="text-gray-600" />
                        }
                      </div>
                      <span className={`text-sm leading-snug ${done ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                        {task}
                      </span>
                    </button>
                    {!done && (
                      <button 
                        onClick={() => sendWhatsAppReminder(task, i)}
                        disabled={notifyingTask === i}
                        title="Send WhatsApp Reminder"
                        className="ml-2 p-1.5 rounded-full hover:bg-surface-500 text-slate-400 hover:text-green-400 transition flex-shrink-0 disabled:opacity-50"
                      >
                        {notifyingTask === i ? <Loader2 size={14} className="animate-spin" /> : <Bell size={14} />}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {tasks.length === 0 && (
            <p className="text-xs text-gray-600 text-center py-2">No tasks extracted yet</p>
          )}
        </div>
      </div>

      {/* Schedule */}
      {aiResponse.schedule?.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
            <Calendar size={15} className="text-accent-cyan" />
            Today's Schedule
          </h3>
          <div className="flex flex-col gap-2">
            {aiResponse.schedule.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="flex items-start gap-3 text-xs"
              >
                <div className="flex flex-col items-center mt-1">
                  <div className="w-2 h-2 rounded-full bg-accent-cyan" />
                  {i < (aiResponse.schedule.length - 1) && (
                    <div className="w-0.5 h-4 bg-accent-cyan/20 mt-1" />
                  )}
                </div>
                <p className="text-gray-400 leading-relaxed">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {aiResponse.suggestions?.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
            <Lightbulb size={15} className="text-accent-amber" />
            AI Suggestions
          </h3>
          <div className="flex flex-col gap-2">
            {aiResponse.suggestions.map((tip, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="flex gap-2.5 p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl"
              >
                <span className="text-amber-400 text-base flex-shrink-0">💡</span>
                <p className="text-xs text-gray-300 leading-relaxed">{tip}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
