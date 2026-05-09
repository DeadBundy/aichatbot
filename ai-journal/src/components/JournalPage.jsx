import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save, Loader2, Calendar, Clock } from 'lucide-react';

const moodEmojis = {
  happy: '😊',
  calm: '😌',
  anxious: '😰',
  sad: '😢',
  angry: '😠',
  tired: '😫'
};

export default function JournalPage() {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('/api/v1/journal/all');
      if (response.data.success) {
        setHistory(response.data.journals);
      }
    } catch (error) {
      console.error("Failed to fetch history", error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    const fetchJournal = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/v1/journal/${date}`);
        if (response.data.success) {
          setContent(response.data.journal.content || '');
          setMood(response.data.journal.mood || '');
        }
      } catch (error) {
        console.error("Failed to fetch journal", error);
      } finally {
        setLoading(false);
        setSaveMessage('');
      }
    };
    fetchJournal();
  }, [date]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post('/api/v1/journal/save', { date, content, mood });
      setSaveMessage('Saved successfully!');
      fetchHistory(); // Refresh history list
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error("Failed to save journal", error);
      setSaveMessage('Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 md:px-8 lg:px-16 flex flex-col">
      <header className="flex justify-between items-center py-4 mb-4">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition">
          <ArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>
        <h1 className="text-xl font-semibold text-white tracking-wide">Daily Journal</h1>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-surface-800/80 border border-white/10 rounded-[24px] p-6 shadow-xl flex flex-col h-full lg:h-auto max-h-[calc(100vh-140px)]">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-accent-purple" />
              Select Date
            </h2>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-surface-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-purple"
            />
            
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-slate-300 mb-3">Mood of the day</h2>
              <select 
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full bg-surface-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-purple appearance-none"
              >
                <option value="">Select mood...</option>
                <option value="happy">😊 Happy</option>
                <option value="calm">😌 Calm</option>
                <option value="anxious">😰 Anxious</option>
                <option value="sad">😢 Sad</option>
                <option value="angry">😠 Angry</option>
                <option value="tired">😫 Tired</option>
              </select>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10 flex-1 flex flex-col min-h-0">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <Clock size={16} className="text-accent-purple" />
                Recent Journals
              </h2>
              <div className="flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-500">No previous journals found.</p>
                ) : (
                  history.map((j) => (
                    <button
                      key={j._id}
                      onClick={() => setDate(j.date)}
                      className={`text-left px-3 py-2 rounded-lg transition text-sm flex items-center justify-between ${
                        date === j.date 
                          ? 'bg-accent-purple/20 text-accent-purple border border-accent-purple/30' 
                          : 'text-slate-300 hover:bg-surface-700/50'
                      }`}
                    >
                      <span>{new Date(j.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <span>{moodEmojis[j.mood] || ''}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="bg-surface-800/80 border border-white/10 rounded-[30px] p-6 shadow-xl flex-1 flex flex-col relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">
                {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h2>
              <div className="flex items-center gap-4">
                {saveMessage && <span className="text-sm text-brand-300">{saveMessage}</span>}
                <button 
                  onClick={handleSave}
                  disabled={saving || loading}
                  className="inline-flex items-center gap-2 bg-accent-purple hover:bg-purple-500 text-white px-5 py-2 rounded-full text-sm font-medium transition disabled:opacity-50"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Save Journal
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 size={32} className="animate-spin text-accent-purple" />
              </div>
            ) : (
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts here... This space is completely private."
                className="flex-1 w-full resize-none bg-transparent text-slate-200 placeholder-slate-500 text-lg leading-relaxed focus:outline-none"
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
