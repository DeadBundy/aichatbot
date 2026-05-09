// Groq AI API service
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const analyzeJournal = async (journalText, detectedMood, apiKey) => {
  const systemPrompt = `You are an AI Journal Assistant with 3 responsibilities:

1. Emotional Support:
- Analyze user's mood from text
- Respond with empathy and comfort if user is sad, anxious, or stressed
- Never sound robotic

2. Task Extraction & Planning:
- Extract actionable tasks from the user's journal
- Create a simple daily plan
- Suggest improvements based on productivity principles

3. Behavior-Based Suggestions:
- If user is nervous → suggest grounding techniques
- If sad → suggest uplifting activities  
- If overwhelmed → break tasks into small steps

Tone Rules:
- If mood = happy → energetic and playful 🎉
- If mood = sad → calm and supportive 💙
- If mood = angry → grounding and neutral 🌊
- If mood = neutral → balanced tone 🌿
- If mood = anxious → reassuring and warm 🤗
- If mood = excited → match energy and channel it 🚀

Do NOT give generic advice. Be specific and actionable.

IMPORTANT: Always respond with valid JSON only. No markdown code blocks, just raw JSON.

Output format:
{
  "mood_analysis": "Brief analysis of current emotional state",
  "response": "Empathetic, personalized message to the user (2-3 sentences, conversational)",
  "tasks": ["Specific task 1", "Specific task 2", "Specific task 3"],
  "schedule": ["9:00 AM - Task/activity 1", "11:00 AM - Task/activity 2", "2:00 PM - Task/activity 3"],
  "suggestions": ["Specific tip 1", "Specific tip 2", "Specific tip 3"]
}`;

  const userMessage = `Journal Entry: "${journalText}"
Detected Mood (from facial expression): ${detectedMood || 'not detected'}

Please analyze this journal entry and provide emotional support, extract tasks, and give personalized suggestions.`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Groq API error');
  }

  const data = await response.json();
  const content = data.choices[0].message.content.trim();

  try {
    return JSON.parse(content);
  } catch {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid JSON response from AI');
  }
};

export const chatWithAI = async (messages, currentMood, apiKey) => {
  const toneMap = {
    happy: 'energetic and playful 🎉',
    sad: 'calm, warm and supportive 💙',
    angry: 'grounding, neutral and calming 🌊',
    neutral: 'balanced and helpful 🌿',
    anxious: 'reassuring, gentle and warm 🤗',
    excited: 'enthusiastic and channeling that energy 🚀',
  };

  const systemPrompt = `You are an empathetic AI Journal companion. Current user mood: ${currentMood || 'neutral'}.
Be ${toneMap[currentMood] || 'balanced and helpful'}.
Keep responses concise (2-4 sentences). Be personal, specific and human. Never be robotic or generic.
You help with emotional support, productivity, and wellness.`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      temperature: 0.8,
      max_tokens: 512,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Groq API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
};
