import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

const SESSION_STORAGE_KEY = 'mind-ease-session-id';
const DEFAULT_GREETING = {
  role: 'assistant',
  content: 'Hi, I’m MindEase. I’m here to listen and support you. What would you like to talk about today?',
};

const createSessionId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const AppProvider = ({ children }) => {
  const [sessionId, setSessionId] = useState(() => {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    return stored || createSessionId();
  });

  const [chatMessages, setChatMessages] = useState([DEFAULT_GREETING]);
  const [aiResponse, setAiResponse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [detectedMood, setDetectedMood] = useState(null);

  useEffect(() => {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }, [sessionId]);

  const toggleTaskComplete = (index) => {
    setCompletedTasks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const resetChat = () => {
    setChatMessages([DEFAULT_GREETING]);
    setTasks([]);
    setCompletedTasks(new Set());
    setAiResponse(null);
  };

  return (
    <AppContext.Provider value={{
      sessionId,
      setSessionId,
      chatMessages,
      setChatMessages,
      aiResponse,
      setAiResponse,
      tasks,
      setTasks,
      completedTasks,
      setCompletedTasks,
      toggleTaskComplete,
      detectedMood,
      setDetectedMood,
      resetChat,
    }}>
      {children}
    </AppContext.Provider>
  );
};
