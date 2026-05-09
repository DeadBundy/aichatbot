# MindEase AI Therapist

This workspace contains a React frontend in `ai-journal` and an Express backend in `backu`.

## What changed

- Replaced the front-end user experience with a calm, therapist-style chat interface.
- Added a backend therapy API route at `/api/therapy/chat`.
- Added session-based short-term memory for recent conversation context.
- Added provider-switchable LLM support for `OPENAI` or `GEMINI`.
- Added optional ElevenLabs voice output via `/api/therapy/voice`.
- Added safety handling for distress and self-harm language.

## Run locally

### Backend

```bash
cd backu
npm install
npm start
```

The backend listens on port `5000` by default.

### Frontend

```bash
cd ai-journal
npm install
npm run dev
```

The frontend proxies `/api` requests to `http://localhost:5000`.

## Environment variables

Add the following to `backu/.env` or your environment:

- `LLM_PROVIDER` - `OPENAI` or `GEMINI` (default: `OPENAI`)
- `OPENAI_API_KEY` - OpenAI API key
- `GEMINI_API_KEY` - Gemini API key
- `OPENAI_MODEL` - optional, default `gpt-4.1-mini`
- `GEMINI_MODEL` - optional, default `gemini-1.5-mini`
- `ELEVENLABS_API_KEY` - for voice audio support
- `ELEVENLABS_VOICE_ID` - voice id for ElevenLabs output
- `APP_BASE_URL` - optional backend base URL (default: `http://localhost:5000`)

## Notes

- The backend now serves frontend assets from `../ai-journal/dist` when available.
- The conversation uses short-term memory on the backend to maintain context.
- The assistant is intentionally designed to avoid diagnosis, medical claims, and toxic positivity.
