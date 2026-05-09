import axios from 'axios';
import { ENV_VARS } from '../config/envVars.js';

const DEFAULT_OPENAI_MODEL = 'gpt-4.1-mini';
const DEFAULT_GEMINI_MODEL = 'gemini-1.5-mini';

export const callLLM = async (messages) => {
  const configuredProvider = ENV_VARS.LLM_PROVIDER?.toUpperCase();
  const openAIAvailable = !!ENV_VARS.OPENAI_API_KEY;
  const geminiAvailable = !!ENV_VARS.GEMINI_API_KEY;

  const tryProvider = async (provider) => {
    if (provider === 'OPENAI' && openAIAvailable) return callOpenAI(messages);
    if (provider === 'GEMINI' && geminiAvailable) return callGemini(messages);
    throw new Error(`${provider} is not configured or available.`);
  };

  const primary = configuredProvider === 'GEMINI' ? 'GEMINI' : 'OPENAI';
  const secondary = primary === 'OPENAI' ? 'GEMINI' : 'OPENAI';

  try {
    return await tryProvider(primary);
  } catch (primaryError) {
    if (secondary === 'GEMINI' && geminiAvailable && /429|rate limit|429/i.test(primaryError.message)) {
      console.warn('Primary LLM failed, falling back to Gemini:', primaryError.message);
      return await tryProvider('GEMINI');
    }
    if (secondary === 'OPENAI' && openAIAvailable && /429|rate limit|429/i.test(primaryError.message)) {
      console.warn('Primary LLM failed, falling back to OpenAI:', primaryError.message);
      return await tryProvider('OPENAI');
    }
    throw primaryError;
  }
};

const callOpenAI = async (messages) => {
  if (!ENV_VARS.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is missing from backend configuration.');
  }

  const payload = {
    model: ENV_VARS.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
    messages,
    temperature: 0.8,
    max_tokens: 1500,
    response_format: { type: "json_object" },
  };

  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    payload,
    {
      headers: {
        Authorization: `Bearer ${ENV_VARS.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data?.choices?.[0]?.message?.content || '';
};

const callGemini = async (messages) => {
  if (!ENV_VARS.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing from backend configuration.');
  }

  const model = ENV_VARS.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  
  // Convert OpenAI messages to Gemini format
  const contents = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  // Handle system prompt if present (Gemini puts this in systemInstruction or inside user message)
  // For simplicity, we just pass it as user messages
  const payload = {
    contents,
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 1500,
      responseMimeType: "application/json",
    }
  };

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${ENV_VARS.GEMINI_API_KEY}`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const candidate = response.data?.candidates?.[0];
  if (!candidate) return '';

  return candidate.content?.parts?.[0]?.text || '';
};
