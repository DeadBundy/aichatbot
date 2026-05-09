import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { MessageSquareHeart, BookOpen, LogOut } from 'lucide-react';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen px-4 py-6 md:px-8 lg:px-16 flex flex-col">
      <header className="flex justify-between items-center py-4 mb-8">
        <h1 className="text-xl font-semibold text-white tracking-wide">MindEase</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {user?.image && <img src={user.image} alt="Profile" className="h-8 w-8 rounded-full border border-white/10" />}
            <span className="text-sm font-medium text-slate-200">Hi, {user?.username}</span>
          </div>
          <button 
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="max-w-4xl w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">How can we help today?</h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">Choose between talking to our empathetic AI companion or writing down your thoughts in your personal daily journal.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <Link to="/chat">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-surface-800/80 border border-white/10 rounded-3xl p-8 h-full flex flex-col items-center text-center shadow-xl cursor-pointer hover:bg-surface-700/80 transition"
              >
                <div className="h-16 w-16 bg-brand-500/20 text-brand-400 rounded-full flex items-center justify-center mb-6">
                  <MessageSquareHeart size={32} />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">AI Therapist</h3>
                <p className="text-slate-400 leading-relaxed">
                  Have a safe, private conversation. Get gentle advice, tasks, and emotional support from our AI companion.
                </p>
              </motion.div>
            </Link>

            <Link to="/journal">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-surface-800/80 border border-white/10 rounded-3xl p-8 h-full flex flex-col items-center text-center shadow-xl cursor-pointer hover:bg-surface-700/80 transition"
              >
                <div className="h-16 w-16 bg-accent-purple/20 text-accent-purple rounded-full flex items-center justify-center mb-6">
                  <BookOpen size={32} />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">Daily Journal</h3>
                <p className="text-slate-400 leading-relaxed">
                  Write down your thoughts, reflect on your day, and track your mood. Your private space to vent and heal.
                </p>
              </motion.div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
