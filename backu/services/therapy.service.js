import axios from 'axios';
import crypto from 'crypto';
import { ENV_VARS } from '../config/envVars.js';
import { callLLM } from '../utils/llmClient.js';
import { getSessionMemory, appendSessionMemory, resetSessionMemory } from '../utils/therapyMemory.js';
import { containsUrgentLanguage, buildSafetyInstruction } from '../utils/safety.js';

const ADMIN_SYSTEM_PROMPT = `You are a supportive AI emotional wellbeing assistant. Your role is to listen carefully, reflect emotions, validate feelings, and ask gentle, open-ended questions. Do not diagnose, prescribe, or replace a mental health professional. Avoid toxic positivity, dismissal, and overconfident medical advice. Keep language calm, human, and reassuring.

IMPORTANT: You must ALWAYS respond in valid JSON format.
If the user shares a problem, mood, or seems stuck, extract 3-4 actionable, gentle tasks (like taking a walk, art, calling family) based on their mood to help them.
If they are just saying hi, you don't need to provide tasks.

JSON format:
{
  "reply": "Your empathetic, conversational response here...",
  "mood_analysis": "Brief analysis of current emotional state",
  "tasks": ["Specific task 1", "Specific task 2"],
  "schedule": ["Morning - Task 1", "Evening - Task 2"],
  "suggestions": ["Tip 1"]
}`;
const URGENT_PROMPT = `If a user expresses self-harm, suicidal intent, immediate danger, or severe hopelessness, respond with urgency and empathy. Encourage contacting a trusted person, local emergency services, or a professional right away. Do not minimize their distress or provide clinical diagnoses.`;

const buildSystemPrompt = (isUrgent) => {
  return [ADMIN_SYSTEM_PROMPT, isUrgent ? URGENT_PROMPT : '', buildSafetyInstruction()].join(' ');
};

const normalizeMessage = (message) => {
  if (!message || typeof message.content !== 'string' || !message.role) return null;
  return { role: message.role, content: message.content };
};

const createSessionId = (sessionId) => {
  if (sessionId) return sessionId;
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const getTherapyReply = async ({ message, history = [], sessionId }) => {
  const safeSessionId = createSessionId(sessionId);
  const sessionMessages = getSessionMemory(safeSessionId).slice(-8);
  const clientMessages = Array.isArray(history)
    ? history.map(normalizeMessage).filter(Boolean).slice(-8)
    : [];

  const promptMessages = [
    { role: 'system', content: buildSystemPrompt(containsUrgentLanguage(message)) },
    ...(sessionMessages.length ? sessionMessages : clientMessages),
    { role: 'user', content: message.trim() },
  ].slice(-12);

  const rawReply = await callLLM(promptMessages);
  let parsedReply = {};
  
  try {
    const cleanJson = rawReply.replace(/```json/g, '').replace(/```/g, '').trim();
    parsedReply = JSON.parse(cleanJson);
  } catch (err) {
    console.error("Failed to parse LLM JSON:", rawReply);
    parsedReply = { reply: rawReply?.trim() || "I'm here with you. Please share a bit more about how you're feeling." };
  }

  const finalReply = parsedReply.reply;

  appendSessionMemory(safeSessionId, { role: 'user', content: message.trim() });
  appendSessionMemory(safeSessionId, { role: 'assistant', content: finalReply });

  return { 
    reply: finalReply, 
    sessionId: safeSessionId,
    tasks: parsedReply.tasks || [],
    mood_analysis: parsedReply.mood_analysis || "",
    schedule: parsedReply.schedule || [],
    suggestions: parsedReply.suggestions || []
  };
};

export const resetTherapySession = async (sessionId) => {
  if (!sessionId) return;
  resetSessionMemory(sessionId);
};

export const generateVoiceAudio = async (text) => {
  if (!ENV_VARS.ELEVENLABS_API_KEY || !ENV_VARS.ELEVENLABS_VOICE_ID) {
    throw new Error('ElevenLabs voice is not configured.');
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${ENV_VARS.ELEVENLABS_VOICE_ID}`;
  const response = await axios.post(
    url,
    {
      text,
      voice_settings: {
        stability: 0.55,
        similarity_boost: 0.65,
      },
    },
    {
      headers: {
        'xi-api-key': ENV_VARS.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      responseType: 'arraybuffer',
    }
  );

  return response.data;
};
