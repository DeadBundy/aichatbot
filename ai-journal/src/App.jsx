import React from 'react';
import { motion } from 'framer-motion';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { useAuth } from './context/AuthContext.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import TaskSidebar from './components/TaskSidebar.jsx';
import Login from './components/Login.jsx';
import Signup from './components/Signup.jsx';
import Home from './components/Home.jsx';
import JournalPage from './components/JournalPage.jsx';
import { Loader2, LogOut } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" replace />;
}

function AppContent() {
  const { user, logout } = useAuth();

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.25 }}
      className="min-h-screen px-4 py-6 md:px-8 lg:px-16"
    >
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-5xl flex-col rounded-[30px] border border-white/10 bg-surface-800/85 shadow-2xl shadow-black/30 backdrop-blur-xl">
        <header className="glass-strong border-b border-white/10 px-6 py-5 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div>
              <Link to="/" className="text-sm uppercase tracking-[0.3em] text-brand-300 hover:text-brand-400 transition">← Back to Home</Link>
              <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Your supportive AI companion</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                A calm, private chat environment for emotional support, reflection, and gentle guidance.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3">
              {user?.image && <img src={user.image} alt="Profile" className="h-8 w-8 rounded-full object-cover border border-white/10" />}
              <span className="text-sm font-medium text-slate-200">{user?.username || 'User'}</span>
              <button 
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300 shadow-inner shadow-black/20 text-right max-w-xs">
              Powered by your configured AI backend with support for Gemini and ElevenLabs voice.
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-row overflow-hidden">
          <div className="flex-1 min-w-0 h-full">
            <ChatPanel />
          </div>
          <div className="w-[320px] hidden lg:block border-l border-white/10 bg-surface-900/40">
            <TaskSidebar />
          </div>
        </main>
      </div>
    </motion.div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route 
        path="/" 
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/chat" 
        element={
          <PrivateRoute>
            <AppProvider>
              <AppContent />
            </AppProvider>
          </PrivateRoute>
        } 
      />
      <Route 
        path="/journal" 
        element={
          <PrivateRoute>
            <JournalPage />
          </PrivateRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
