# Asaan Text

Asaan Text is a bilingual text simplifier for **HCI Development Project 13**. It helps readers understand English and Urdu government notices and utility bills by showing the original and simpler wording side by side.

## Features

- English and Urdu interfaces, with right-to-left layout for Urdu.
- A glossary and sentence rules for common wording in notices and bills.
- Checks for changes to important details such as amounts and dates, with the original shown when a rewrite needs review.
- Adjustable text size and playback speed. Speech uses a matching browser voice on the device or the optional offline Urdu voice.
- Fictional examples, reading indicators, and feedback export as a local JSON file.

## Run locally

Requires **Node.js 22 or later**. From the repository folder, run:

~~~powershell
npm start
~~~

Open [localhost:3000](http://127.0.0.1:3000/). Select a language and document type, then paste text or choose **Try an example**. Select **Make it easier** to compare the two versions. **Demo · Rules** identifies rule-based output. Select **Something unclear?** to download feedback. Press Ctrl+C in the terminal to stop the server.

To enable Urdu audio on a device without a matching voice, install [eSpeak NG](https://github.com/espeak-ng/espeak-ng/releases) and set `ESPEAK_NG_PATH` in the local `.env` file to the full executable path. Restart the server. The fallback reads the original or simplified text on the local server without an API key or internet connection.

## How simplification works

The pipeline validates the input, splits it into sentences, and applies glossary rules. When optional AI mode is enabled, the server sends the original sentences and glossary drafts to the model. The output checker accepts unchanged sentences and exact glossary transformations. Other changes are flagged for review and the corresponding original sentence is displayed. Drafts that change numbers are discarded. These checks cover specific changes and cannot establish that two sentences mean the same thing.

The English design target is approximately US Grade 5. English text of at least 100 words receives an approximate Flesch–Kincaid grade estimate. Shorter English texts and Urdu texts display descriptive indicators such as word count and average sentence length. The Urdu design target is everyday vocabulary and short, direct sentences. Medicine mode displays the original instructions unchanged.

## Project structure

| Path | Purpose |
|---|---|
| `public/index.html`, `public/style.css` | Page structure and responsive design |
| `public/app.js` | Interface, language controls, audio, and feedback |
| `public/pipeline.js`, `public/fixtures.js` | Simplification, output checks, reading indicators, and fictional examples |
| `server.mjs` | Local HTTP server and optional Groq and OpenAI adapters |
| `test/`, `scripts/` | Automated tests and evaluation scripts |

## Test

~~~powershell
npm test
npm run evaluate
~~~

The automated tests mock model responses. The offline evaluation compares 24 fictional documents with their expected outputs and writes `reports/offline-evaluation.json`. With the server running on its default port and AI disabled, run `node scripts/check-http.mjs` to test the local HTTP endpoints.

## Optional AI mode

AI mode is disabled by default. Copy `.env.example` to the Git-ignored `.env` file. For Groq, enter your key in `GROQ_API_KEY`, keep `AI_PROVIDER=groq` and `GROQ_MODEL=openai/gpt-oss-20b`, set `ENABLE_LLM=true`, and restart the server. For OpenAI, use `AI_PROVIDER=openai`, `OPENAI_API_KEY`, and `OPENAI_MODEL` instead.

The key stays on the server. Select **Use AI** beside the text input and give consent before sending each request to the configured provider. The adapters request structured JSON and label checked responses **AI + CHECKS**.

Rules mode runs locally without API charges. Review your provider's pricing and usage limits before enabling AI mode. One live Groq test with a fictional English bill passed. Broader live performance remains unverified.
