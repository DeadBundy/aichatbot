import { getTherapyReply, resetTherapySession, generateVoiceAudio } from '../services/therapy.service.js';

export const chatAssistant = async (req, res) => {
  try {
    const { message, history, sessionId } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const result = await getTherapyReply({ message, history, sessionId });
    return res.status(200).json({ 
      success: true, 
      reply: result.reply, 
      sessionId: result.sessionId,
      tasks: result.tasks,
      mood_analysis: result.mood_analysis,
      schedule: result.schedule,
      suggestions: result.suggestions
    });
  } catch (error) {
    console.error('Therapy chat error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Unable to process the message at this time. Please try again.',
      error: error.message || error.toString()
    });
  }
};

export const resetAssistantSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (sessionId) {
      await resetTherapySession(sessionId);
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Therapy reset error:', error.message || error);
    return res.status(500).json({ success: false, message: 'Unable to reset session.' });
  }
};

export const synthesizeVoice = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ success: false, message: 'Text is required for voice output.' });
    }

    const audioBuffer = await generateVoiceAudio(text);
    res.setHeader('Content-Type', 'audio/mpeg');
    return res.send(Buffer.from(audioBuffer));
  } catch (error) {
    console.error('Therapy voice error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Unable to generate voice audio. Falling back to browser speech.',
    });
  }
};
