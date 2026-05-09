const sessionHistory = new Map();
const MAX_MEMORY_ENTRIES = 12;

export const getSessionMemory = (sessionId) => {
  if (!sessionId) return [];
  return sessionHistory.get(sessionId) || [];
};

export const appendSessionMemory = (sessionId, message) => {
  if (!sessionId || !message || !message.role || !message.content) return;
  const history = getSessionMemory(sessionId);
  history.push(message);
  sessionHistory.set(sessionId, history.slice(-MAX_MEMORY_ENTRIES));
};

export const resetSessionMemory = (sessionId) => {
  if (!sessionId) return;
  sessionHistory.delete(sessionId);
};
