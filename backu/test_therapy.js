import { getTherapyReply } from './services/therapy.service.js';

(async () => {
  try {
    const result = await getTherapyReply({ message: 'hello', history: [], sessionId: 'test' });
    console.log("SUCCESS:", result);
  } catch (err) {
    console.error("ERROR:", err.message);
    if (err.response) {
      console.error(JSON.stringify(err.response.data, null, 2));
    }
  }
})();
