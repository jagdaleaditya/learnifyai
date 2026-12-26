# LearnifyAI · Course studio

Use Node 24 and npm. Run `npm ci`, then `npm run dev:all` and open http://localhost:5173. Choose **Explore as guest** to try the Java template, save edits in this browser and download files. Sample verification is a simulation. Team, coverage and upgrade screens include illustrative data.

## Production

Run `npm run build` followed by `npm start`. Express serves the SPA and API together on PORT (default 8787). On Render use the existing service with the build and start commands in render.yaml. Check `/api/health` and reload `/login` directly. Leave VITE_API_BASE empty for a single origin. Do not use Vite preview as the production server.

## Accounts and optional services

- Enable email/password and Google in Firebase Authentication, authorize your deployment domain and configure the web app values in .env.example before building. Set FIREBASE_PROJECT_ID on the API to the matching project. Never put server keys in VITE variables.
- For manual backup and restore, enable Firestore with server-side application default credentials. On Render, use a secret file and set GOOGLE_APPLICATION_CREDENTIALS to its path. Deny direct client writes to learnifyBackups. Backups replace a single snapshot per UID, with a 950,000-byte limit. Browser data is scoped by UID or guest, and all guests sharing the same browser profile share its local drafts. Older unscoped data remains under learnify-created and learnify-contents and is not automatically assigned to any account.
- Configure a server-side Groq, Gemini or Ollama provider in server/.env or the hosting environment. AI routes require a verified Firebase ID token. Missing configuration leaves sample mode available.
- Render does not provide Docker for this service. Code execution stays disabled there. On an isolated Docker host, preload the images below and set ENABLE_CODE_RUN=1 before starting. Missing images leave the corresponding language unverified. Run the full test suite with the same flag.

```sh
docker pull python:3.12-alpine
docker pull node:24-alpine
docker pull eclipse-temurin:21-jdk-alpine
ENABLE_CODE_RUN=1 npm test
```

See [SECURITY.md](SECURITY.md) before enabling services.

## "Training": what it is and is not

Groq and Ollama Cloud serve models. They do not train weights from this app. What this project does:

1. **Retrieval learning.** Every course that passes verification is saved to `server/data/verified.jsonl`. Later generations retrieve the most relevant verified examples (TF-IDF ranking) and use them as grounding, so quality rises as you verify more. The seed dataset comes from the sample course (`npm run seed` rebuilds it).
2. **Your own data.** Paste material in Settings → AI & Training, or ingest folders: `npm run ingest -- ./my-notes Java` (.md .txt .java .py .js .ts .json .jsonl).
3. **Fine-tuning set.** `GET /api/dataset?format=chat` (also in the settings tab) downloads chat-format JSONL. Use it with Unsloth, Axolotl or a provider fine-tuning API on a GPU to train real weights.
4. **Ollama Modelfile.** `npm run modelfile [base-model]` writes `server/data/Modelfile` with the best verified examples as few-shot messages: `ollama create learnify -f server/data/Modelfile`.

## Structure

```
server/   index.js (API) · llm.js (Groq, then Ollama) · pipeline.js (generate, verify, auto-fix)
          runner.js (Java/Python/Node/TS) · knowledge.js (retrieval + dataset) · exports.js (PPTX/PDF/ZIP)
scripts/  seed-from-mock · ingest · build-modelfile
src/      pages/ components/ lib/ (api.ts client, content.ts, store.tsx, mock-data.ts)
```

Routes: `/` landing, `/login`, `/register`, `/forgot-password`, then `/dashboard /courses /courses/new /studio/:id /verification /reports /upgrades /coverage /resources /brand-kit /exports /settings /team /help`.
