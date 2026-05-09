import axios from 'axios';
import { ENV_VARS } from './config/envVars.js';

(async () => {
  try {
    const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${ENV_VARS.GEMINI_API_KEY}`);
    console.log(response.data.models.map(m => m.name));
  } catch (err) {
    console.error("ERROR:", err.message);
  }
})();
