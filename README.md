# Payout Decoder

Payout Decoder is a responsive financial assistance application for gig workers. It helps users decode payout screenshots, reconcile earnings, track expenses and savings, prepare clarification records and review educational financial information.

## Project structure

- `client/` - React and Vite frontend
- `server/` - Express, MongoDB and Mongoose backend
- `docs/` - project documentation
- `.env.example` - backend environment placeholders

## Setup

### 1. Install dependencies

```powershell
cd "C:\Users\RIMJHIM\OneDrive\Desktop\payout\client"
npm install

cd "..\server"
npm install
```

### 2. Configure the backend

Copy `.env.example` from the project root to `server/.env` and replace placeholders locally.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/payout_decoder
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-characters
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Never share real secrets or credentials in source control.

### Optional AI services

Copy the Azure placeholders from `.env.example` into `server/.env` only for Azure services you have provisioned and approved. Azure Vision OCR and Azure OpenAI extraction are optional; without them, browser Tesseract OCR and local deterministic field extraction remain available. No Azure resource is created by this application.

The assistant can answer general financial-literacy questions using an OpenAI-compatible chat-completions API. To enable that separate assistant, set `AI_API_KEY` locally, and adjust `AI_MODEL` and `AI_API_URL` if needed. Never paste keys into frontend code or chat.

Azure Language, Translator and Content Safety are optional in the assistant. When configured, question analysis, Hindi/Kannada translation and safety checks run on the backend. Otherwise the app uses local intent rules, the assistant's selected-language response and clearly reported unconfigured services.

The monthly analytics endpoint also runs an exploratory pandas/IQR analysis when Python and pandas are available. Install the optional dependency from the project root with:

```powershell
python -m pip install -r .\server\analytics-python\requirements.txt
```

Statistical outliers are review prompts only, not fraud findings or a validated prediction model.

After the user checks the consent box, the backend sends the current message, recent chat history and a summary derived from that authenticated user's records to the configured AI provider. The summary can include monthly totals, expense categories, savings progress and payout review flags; original payout screenshots are not sent to the assistant.

### 3. Start MongoDB

Start a local MongoDB service, or use your own MongoDB connection URI.

### 4. Run the applications

Backend:

```powershell
cd "C:\Users\RIMJHIM\OneDrive\Desktop\payout\server"
npm run dev
```

Frontend:

```powershell
cd "C:\Users\RIMJHIM\OneDrive\Desktop\payout\client"
npm run dev
```

Open `http://localhost:5173`.

## Verification

```powershell
cd "C:\Users\RIMJHIM\OneDrive\Desktop\payout\client"
npm run build

cd "..\server"
npm test
```

## Important disclaimer

Generated summaries must be treated as self-reported information from user-provided records. Payout Decoder does not verify platform statements or issue official income certificates.
