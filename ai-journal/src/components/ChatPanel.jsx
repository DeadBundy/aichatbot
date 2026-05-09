import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Mic, Volume2, RefreshCcw, Square } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { sendChatMessage, resetTherapySession, fetchTherapyVoice } from '../services/therapyService.js';

export default function ChatPanel() {
  const { chatMessages, setChatMessages, sessionId, setSessionId, resetChat, setAiResponse, tasks, setTasks, completedTasks, setCompletedTasks, setDetectedMood } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [usedVoice, setUsedVoice] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const prevCompletedRef = useRef(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const hasScannedRef = useRef(false);

  useEffect(() => {
    if (tasks.length > 0 && completedTasks.size === tasks.length && prevCompletedRef.current < tasks.length) {
      const praiseMsg = "Wow, I noticed you just completed all your tasks! I am so proud of you for taking these steps. You are doing amazing! 🌟";
      setChatMessages((prev) => [...prev, { role: 'assistant', content: praiseMsg }]);
      playVoice(praiseMsg);
    }
    prevCompletedRef.current = completedTasks.size;
  }, [completedTasks.size, tasks.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, listening]);

  // Face Detection on Mount
  useEffect(() => {
    let active = true;
    
    const initFaceDetection = async () => {
      if (hasScannedRef.current || chatMessages.length > 1) return; // Only scan once at the start of a new chat
      setCameraLoading(true);
      
      try {
        // Wait for face-api to be ready globally
        let attempts = 0;
        while (!window.faceapi && attempts < 20) {
          await new Promise(r => setTimeout(r, 100));
          attempts++;
        }
        
        if (!window.faceapi) throw new Error("Face API not loaded");

        // Load models
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        await Promise.all([
          window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);

        // Start Camera
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);

        // Give camera 2 seconds to focus/adjust lighting
        await new Promise(r => setTimeout(r, 2000));
        
        if (!active || !videoRef.current) return;
        
        // Detect face
        const detection = await window.faceapi
          .detectSingleFace(videoRef.current, new window.faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();
          
        if (detection) {
          const expressions = detection.expressions;
          const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
          const mood = sorted[0][0];
          
          setDetectedMood(mood);
          
          if (mood !== 'neutral' && mood !== 'happy') {
            // Trigger auto-message based on mood
            const hiddenMsg = `[System: The user just entered the chat. Face scan detected they look ${mood}. Please warmly acknowledge this and ask how you can help them right now.]`;
            
            setLoading(true);
            const userMsg = { role: 'user', content: hiddenMsg };
            // Don't add to visible chat messages
            
            const result = await sendChatMessage({ message: hiddenMsg, history: [], sessionId });
            if (result.sessionId && result.sessionId !== sessionId) {
              setSessionId(result.sessionId);
            }
            
            // Replace greeting with AI's adaptive greeting
            setChatMessages([{ role: 'assistant', content: result.reply }]);
            
            if (result.tasks || result.mood_analysis) {
              setAiResponse(result);
              if (result.tasks?.length > 0) setTasks(result.tasks);
            }
            
            playVoice(result.reply);
          }
        }
      } catch (err) {
        console.warn("Face detection failed or skipped:", err);
      } finally {
        if (active) {
          setCameraLoading(false);
          setCameraActive(false);
          hasScannedRef.current = true;
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
          }
        }
      }
    };

    initFaceDetection();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [sessionId, chatMessages.length]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setInput((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
        setUsedVoice(true);
      }
    };

    recognitionRef.current.onend = () => setListening(false);
    recognitionRef.current.onerror = () => setListening(false);

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  async function playVoice(text) {
    if (!text) return;
    try {
      setSpeaking(true);
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const buffer = await fetchTherapyVoice(text);
      const blob = new Blob([buffer], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
      };
      audio.play();
    } catch (err) {
      speakText(text);
    }
  }

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const startListening = () => {
    if (!recognitionRef.current || listening) return;
    try {
      stopVoice();
      recognitionRef.current.start();
      setListening(true);
      setUsedVoice(true);
    } catch {
      setListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    setUsedVoice(false);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    if (listening) {
      stopListening();
    }

    const userMsg = { role: 'user', content: text };
    setChatMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    const shouldPlayVoice = usedVoice;
    setUsedVoice(false);

    try {
      const result = await sendChatMessage({ message: text, history: chatMessages, sessionId });
      if (result.sessionId && result.sessionId !== sessionId) {
        setSessionId(result.sessionId);
      }
      setChatMessages((prev) => [...prev, { role: 'assistant', content: result.reply }]);
      
      // Update app context with new data if provided
      if (result.tasks || result.mood_analysis) {
        setAiResponse(result);
        if (result.tasks && result.tasks.length > 0) {
          setTasks(result.tasks);
          setCompletedTasks(new Set()); // Reset completion when new tasks arrive
        }
      }

      if (shouldPlayVoice) {
        playVoice(result.reply);
      }
    } catch (err) {
      setError(err.message || 'Unable to send message.');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearConversation = async () => {
    stopVoice();
    setLoading(true);
    setError(null);
    try {
      await resetTherapySession(sessionId);
      resetChat();
    } catch (err) {
      setError(err.message || 'Unable to clear chat.');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="relative flex flex-col h-full bg-surface-900/50">
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 pb-32">
        <div className="flex flex-col gap-6 max-w-3xl mx-auto">
          <AnimatePresence initial={false}>
            {chatMessages.map((msg, index) => (
              <motion.div
                key={`${msg.role}-${index}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-accent-purple text-white shadow-md">
                    ✨
                  </div>
                )}
                <div className={`relative max-w-[85%] text-[15px] leading-relaxed ${msg.role === 'assistant' ? 'text-slate-200' : 'bg-surface-700/80 px-5 py-3 rounded-2xl text-white shadow-sm border border-white/5'}`}>
                  {msg.content}
                  
                  {msg.role === 'assistant' && index === chatMessages.length - 1 && !loading && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speaking ? stopVoice() : playVoice(msg.content)}
                        className={`inline-flex items-center justify-center h-8 w-8 rounded-full transition ${speaking ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30' : 'bg-surface-700 text-slate-400 hover:bg-surface-600 hover:text-white'}`}
                        title={speaking ? 'Stop speaking' : 'Read aloud'}
                      >
                        {speaking ? <Square size={12} className="fill-current" /> : <Volume2 size={14} />}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-surface-700/50">
                <Loader2 className="h-4 w-4 animate-spin text-brand-400" />
              </div>
              <div className="flex items-center text-sm text-slate-400">
                MindEase is thinking...
              </div>
            </motion.div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 text-center mx-auto w-full max-w-md">
              {error}
            </div>
          )}

          {listening && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-3 py-4"
            >
              <div className="flex gap-1">
                <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 bg-brand-400 rounded-full" />
                <motion.div animate={{ height: [8, 24, 8] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 bg-brand-400 rounded-full" />
                <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 bg-brand-400 rounded-full" />
              </div>
              <span className="text-sm font-medium text-brand-300 animate-pulse">Listening...</span>
            </motion.div>
          )}

          <div ref={bottomRef} className="h-4" />
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 px-4 md:px-8 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-end gap-2 w-full max-w-3xl rounded-[32px] border border-white/10 bg-surface-800/95 p-2 shadow-2xl backdrop-blur-xl">
          <button
            type="button"
            onClick={clearConversation}
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-white/5 hover:text-white transition"
            title="Start new conversation"
          >
            <RefreshCcw size={18} />
          </button>

          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKey}
            placeholder={listening ? "Speak now..." : "Message MindEase..."}
            rows={1}
            className="max-h-[120px] min-h-[48px] w-full resize-none bg-transparent py-3.5 px-2 text-[15px] text-white placeholder:text-slate-500 focus:outline-none"
            style={{ height: '48px' }}
          />

          {!input.trim() ? (
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full transition shadow-lg ${
                listening 
                  ? 'bg-rose-500 text-white hover:bg-rose-600' 
                  : 'bg-surface-700 text-slate-300 hover:bg-surface-600 hover:text-white'
              }`}
            >
              {listening ? <Square size={16} className="fill-current" /> : <Mic size={20} />}
            </button>
          ) : (
            <button
              type="button"
              onClick={sendMessage}
              disabled={loading}
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-400 shadow-lg shadow-brand-500/20 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send size={18} className="ml-1" />}
            </button>
          )}
        </div>
      </div>

      {/* Hidden Video for Face Detection */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="hidden"
      />
    </div>
  );
}
