const DISTRESS_PATTERNS = [
  /\b(suicid|kill myself|kill myself|die by|end it all|end my life|hurt myself|self[- ]harm|want to disappear|no reason to live|cant go on|can't go on|give up|i'm done|i am done|want to die)\b/i,
  /\b(immediate danger|dangerous situation|hurt someone|violent|abusive|unsafe|emergency services|911|samurai|self harm)\b/i,
];

export const containsUrgentLanguage = (text = "") => {
  if (typeof text !== 'string') return false;
  return DISTRESS_PATTERNS.some((pattern) => pattern.test(text));
};

export const buildSafetyInstruction = () => {
  return `If the user shares self-harm, suicidal thoughts, or immediate danger, respond with empathy and urgency. Encourage them to contact a trusted person, local emergency services, or a mental health professional right away. Do not minimize their pain, diagnose, or promise outcomes.`;
};
