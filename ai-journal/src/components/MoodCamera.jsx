import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { MOOD_EMOJIS, MOOD_COLORS, MOOD_LABELS, expressionToMood, loadFaceApiModels } from '../services/moodDetection.js';

export default function MoodCamera() {
  const { detectedMood, setDetectedMood } = useApp();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [confidence, setConfidence] = useState(0);

  const loadModels = async () => {
    try {
      await loadFaceApiModels();
      setModelsLoaded(true);
    } catch (e) {
      setError('Failed to load face detection models. Check internet connection.');
    }
  };

  const startCamera = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!modelsLoaded) await loadModels();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise(res => videoRef.current.onloadedmetadata = res);
        await videoRef.current.play();
      }
      setIsActive(true);
      startDetection();
    } catch (e) {
      setError('Camera access denied. Please allow camera permissions.');
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsActive(false);
  };

  const startDetection = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || !window.faceapi) return;
      try {
        const result = await window.faceapi
          .detectSingleFace(videoRef.current, new window.faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();
        if (result) {
          const mood = expressionToMood(result.expressions);
          const conf = Math.round(result.expressions[mood] * 100);
          setDetectedMood(mood);
          setConfidence(conf);
        }
      } catch (e) {
        // silent fail during detection
      }
    }, 1500);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const moodColor = detectedMood ? MOOD_COLORS[detectedMood] : '#5c6df4';
  const moodEmoji = detectedMood ? MOOD_EMOJIS[detectedMood] : '🎭';

  return (
    <div className="glass rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <Camera size={16} className="text-brand-400" />
          Mood Camera
        </h3>
        {isActive && (
          <span className="flex items-center gap-1.5 text-xs text-green-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live
          </span>
        )}
      </div>

      {/* Camera preview */}
      <div className="relative rounded-xl overflow-hidden bg-surface-800 aspect-video"
        style={{ border: isActive ? `2px solid ${moodColor}40` : '2px solid transparent', transition: 'border-color 0.5s' }}>
        <video
          ref={videoRef}
          className={`w-full h-full object-cover scale-x-[-1] ${isActive ? 'opacity-100' : 'opacity-0'}`}
          playsInline
          muted
        />
        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <Camera size={28} className="text-gray-600" />
            <span className="text-xs text-gray-600">Camera off</span>
          </div>
        )}

        {/* Detected mood overlay */}
        {isActive && detectedMood && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-2 right-2 glass-strong rounded-xl px-2 py-1 flex items-center gap-1.5"
          >
            <span className="text-lg">{moodEmoji}</span>
            <div>
              <div className="text-xs font-semibold" style={{ color: moodColor }}>
                {MOOD_LABELS[detectedMood]}
              </div>
              <div className="text-xs text-gray-500">{confidence}%</div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!isActive ? (
          <motion.button
            id="camera-start-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startCamera}
            disabled={loading}
            className="flex-1 py-2 rounded-xl bg-brand-600/20 hover:bg-brand-600/40 border border-brand-500/30 text-brand-300 text-sm font-medium flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Camera size={14} />
            )}
            {loading ? 'Starting...' : 'Enable Camera'}
          </motion.button>
        ) : (
          <motion.button
            id="camera-stop-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={stopCamera}
            className="flex-1 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium flex items-center justify-center gap-2 transition-all"
          >
            <CameraOff size={14} />
            Stop Camera
          </motion.button>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Manual mood select fallback */}
      <div>
        <p className="text-xs text-gray-500 mb-2">Or set mood manually:</p>
        <div className="grid grid-cols-4 gap-1.5">
          {['happy', 'sad', 'angry', 'neutral', 'anxious', 'excited', 'surprised', 'fearful'].map(m => (
            <button
              key={m}
              id={`mood-btn-${m}`}
              onClick={() => setDetectedMood(m)}
              className={`py-1.5 rounded-lg text-center text-xs transition-all flex flex-col items-center gap-0.5
                ${detectedMood === m
                  ? 'ring-2 bg-surface-700'
                  : 'bg-surface-800 hover:bg-surface-700'
                }`}
              style={detectedMood === m ? { ringColor: moodColor } : {}}
            >
              <span className="text-base">{MOOD_EMOJIS[m]}</span>
              <span className="text-gray-400 capitalize" style={{ fontSize: '10px' }}>{m}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
