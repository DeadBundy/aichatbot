import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Square } from 'lucide-react';

export default function VoiceInput({ onTranscript }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (e) => {
        let final = '';
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) {
            final += e.results[i][0].transcript;
          } else {
            interim += e.results[i][0].transcript;
          }
        }
        const fullText = (transcript + final).trim();
        setTranscript(fullText || interim);
        if (final) onTranscript(fullText);
      };

      recognition.onerror = (e) => {
        setError(`Error: ${e.error}`);
        setIsRecording(false);
      };

      recognition.onend = () => {
        if (isRecording) {
          recognition.start(); // keep going
        }
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setError(null);
      setTranscript('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  if (!supported) {
    return (
      <div className="text-xs text-gray-500 bg-surface-800 px-3 py-2 rounded-lg flex items-center gap-2">
        <MicOff size={12} />
        Voice input not supported in this browser. Try Chrome.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <motion.button
        id="voice-record-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleRecording}
        className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
          ${isRecording
            ? 'bg-red-500 mic-active'
            : 'bg-surface-700 hover:bg-brand-600/30 border border-brand-500/30'
          }`}
      >
        {isRecording ? <Square size={16} className="text-white" /> : <Mic size={18} className="text-brand-400" />}
      </motion.button>

      <div className="flex-1">
        {isRecording ? (
          <div className="flex items-center gap-1.5">
            <div className="flex items-end gap-0.5 h-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <span className="text-xs text-red-400 ml-2">Listening...</span>
          </div>
        ) : (
          <span className="text-xs text-gray-500">
            {transcript ? `✓ ${transcript.slice(0, 40)}...` : 'Click mic to dictate your journal'}
          </span>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
