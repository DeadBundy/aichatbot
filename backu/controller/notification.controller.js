import { ENV_VARS } from '../config/envVars.js';
import twilio from 'twilio';

export const sendReminder = async (req, res) => {
  try {
    const { task } = req.body;
    const userPhone = req.user.phone; 

    if (!userPhone) {
      return res.status(400).json({ success: false, message: 'No phone number linked to this account.' });
    }

    if (!ENV_VARS.TWILIO_ACCOUNT_SID || !ENV_VARS.TWILIO_AUTH_TOKEN || !ENV_VARS.TWILIO_WHATSAPP_NUMBER) {
      return res.status(500).json({ success: false, message: 'Twilio credentials not configured.' });
    }

    const client = twilio(ENV_VARS.TWILIO_ACCOUNT_SID, ENV_VARS.TWILIO_AUTH_TOKEN);
    
    const toPhone = userPhone.startsWith('+') ? userPhone : `+91${userPhone}`;

    const message = await client.messages.create({
      body: `✨ *MindEase AI Reminder* ✨\n\nHi ${req.user.username},\nIt's time for your task:\n👉 *${task}*\n\nTake care of yourself! 💙`,
      from: `whatsapp:${ENV_VARS.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${toPhone}`
    });

    res.json({ success: true, messageId: message.sid });
  } catch (error) {
    console.error("Twilio Error:", error);
    res.status(500).json({ success: false, message: error.message || 'Failed to send WhatsApp reminder.' });
  }
};
