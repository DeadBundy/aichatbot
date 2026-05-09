import { generateVoiceAudio } from './services/therapy.service.js';

(async () => {
  try {
    await generateVoiceAudio('hello world');
    console.log("SUCCESS");
  } catch (err) {
    console.error("ERROR:", err.message);
    if (err.response) {
      console.error(err.response.data.toString());
    }
  }
})();
