// Mood detection using face-api.js loaded from CDN
// This module manages face detection state

export const MOOD_EMOJIS = {
  happy: '😄',
  sad: '😢',
  angry: '😠',
  fearful: '😨',
  disgusted: '🤢',
  surprised: '😲',
  neutral: '😐',
  anxious: '😰',
  excited: '🤩',
};

export const MOOD_COLORS = {
  happy: '#facc15',
  sad: '#60a5fa',
  angry: '#f87171',
  fearful: '#c084fc',
  disgusted: '#4ade80',
  surprised: '#fb923c',
  neutral: '#9ca3af',
  anxious: '#c084fc',
  excited: '#4ade80',
};

export const MOOD_LABELS = {
  happy: 'Happy',
  sad: 'Sad',
  angry: 'Angry',
  fearful: 'Fearful',
  disgusted: 'Disgusted',
  surprised: 'Surprised',
  neutral: 'Neutral',
  anxious: 'Anxious',
  excited: 'Excited',
};

// Map face-api expressions to our mood labels
export const expressionToMood = (expressions) => {
  if (!expressions) return 'neutral';
  const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
  return sorted[0][0];
};

// Load face-api models from CDN
export const loadFaceApiModels = async () => {
  if (!window.faceapi) {
    throw new Error('face-api.js not loaded');
  }
  const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
  await Promise.all([
    window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
  ]);
};
