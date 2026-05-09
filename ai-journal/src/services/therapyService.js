const THERAPY_API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const sendChatMessage = async ({ message, history, sessionId }) => {
  const response = await fetch(`${THERAPY_API_BASE}/api/therapy/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, sessionId }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || 'Unable to send message.');
  }

  return data;
};

export const resetTherapySession = async (sessionId) => {
  const response = await fetch(`${THERAPY_API_BASE}/api/therapy/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data?.message || 'Unable to clear the chat session.');
  }
};

export const fetchTherapyVoice = async (text) => {
  const response = await fetch(`${THERAPY_API_BASE}/api/therapy/voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.message || 'Voice endpoint failed.');
  }

  return response.arrayBuffer();
};
