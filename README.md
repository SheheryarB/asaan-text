# Asaan Text — HCI Project 13

A separate development project for a smart text simplifier. No files or data from the explainable AI research project are used.

## 1. Run your first application

Node.js 22 or later is required (Node 24 is available on this machine). Open a terminal in this folder:

```powershell
npm start
```

Open http://127.0.0.1:3000 in your browser. Keep the terminal running. Press Ctrl+C to stop it. No installation or API account is needed.

1. Choose English or Urdu.
2. Choose a government notice or utility bill.
3. Select **Try an example**, or choose from the fictional example selector. There are 24 additional documents (12 English, 12 Urdu).
4. Select **Make it easier**. DEMO · RULES means no LLM was used.
5. Compare the two texts. Try Listen; a matching installed local voice is required. Urdu voices may not be available on your device. The app never substitutes an English voice for Urdu.
6. Try **Report a problem**. This downloads a JSON report locally; it does not submit to a server. Original document text is excluded.

## 2. Understand the simple stack

- `public/index.html`: the page and its accessible labels.
- `public/style.css`: spacing, colors, mobile layout and Urdu RTL.
- `public/app.js`: button actions, bilingual labels, audio and feedback.
- `public/pipeline.js`: glossary, sentence splitting, checks and reading indicators.
- `server.mjs`: serves only approved public files and optionally calls the LLM. The browser never receives a key.
- `test/pipeline.test.mjs`: automated examples of correct and unsafe behavior.

HTML is the page structure, CSS is its appearance, JavaScript adds behavior, and Node runs JavaScript on your computer. There is no database or framework to learn yet.

## 3. Reading target and pipeline

Audience: adults who find formal English or Urdu notices difficult. English design target: approximately US Grade 5, familiar words and roughly 8–15 words per sentence. This is a design target, not a guarantee or a measure of intelligence. Urdu target: everyday vocabulary, one action per sentence and short sentences; validate with Urdu-speaking readers. Do not equate Urdu sentence length with an English grade.

Pipeline: validate input → split sentences → apply small developer-authored glossary → optionally send original sentences plus separate glossary drafts to the LLM → check each candidate → show accepted text or original with review flag → compute indicators. Original text remains visible. Independent language review is still pending.

**Conservative MVP:** only unchanged sentences or exact glossary transformations pass automatically. Number sequences must also match, including Arabic decimal and thousands separators. Any other AI rewrite is rejected and the original is shown with a flag, even if the rewrite might be correct. An optional evaluator control reveals unverified drafts separately; they never enter result audio. Proposals with changed numbers are rejected without showing a draft. Context-dependent glossary entries can still be wrong: human review remains necessary. Rules are case-sensitive. The splitter now handles common titles, initials, decimals, dates, numbered steps, quotes and Urdu punctuation; it conservatively keeps ambiguous abbreviations together. Arbitrary abbreviations and punctuation without whitespace remain limitations. No automatic translation or named-entity recognition is claimed.

English Flesch–Kincaid grade is estimated only for 100+ words using approximate syllable counts; treat it as a rough indicator, not validation. Short notices show word count and average sentence length. Urdu shows these descriptive counts only. Comprehension testing is the main evaluation.

Medicine category returns the entire source unchanged, including doses, units, timing and warnings. Forms, news and medical simplification are future scope; never add medical advice.

## 4. Test

```powershell
npm test
npm run evaluate
```

Tests use a mocked LLM and incur no service cost. Evaluation produces `reports/offline-evaluation.json` with expected and actual text for 24 fictional documents. With the server running and AI disabled, `node scripts/check-http.mjs` checks the real local endpoints. See `VERIFICATION.md` for observed browser checks and remaining limits. Have a fluent Urdu reader review wording and voice quality before participant sessions.

## 5. Optional real LLM — disabled by default

The adapter implements OpenAI's Responses API with strict JSON output, a 30-second timeout, one in-flight request, 4,000 input characters and 2,000 maximum output tokens. A server flag, API key, model setting, and per-request checkbox consent are all required. Successful actual API results are labeled AI + CHECKS; mocked tests and glossary results are never labeled AI-generated.

**Costs:** demo, tests and local server have no API or hosting charge. Real API calls are metered separately from this app; cost depends on the chosen model's input/output token rates. Before enabling, check the current provider pricing, choose a model and a small budget, and configure provider usage controls. Do not assume a ChatGPT subscription pays API charges. No live paid call has been made or validated here. No model or price is hard-coded. Approximate request cost = input tokens / 1,000,000 × input rate + output tokens / 1,000,000 × output rate; token counts differ by language and model. Token caps are not a complete spending cap.

Once you have reviewed costs, set `OPENAI_API_KEY`, `OPENAI_MODEL`, and `ENABLE_LLM=true` in the server process environment, then restart. Never paste a key into chat, frontend files, Git, or screenshots. The app does not load `.env` automatically. Use your environment's secure secret setup; `.env*` is ignored as a precaution. Do not expose this local server on the internet: public deployment would require authentication, rate limits and stronger operational controls.

Only AI mode sends document text to OpenAI, after the checkbox consent. `store:false` is requested, but this is not a promise of zero provider retention. Use fictional or de-identified documents. Local audio requires a voice marked local by the browser. Feedback is downloaded, not stored by the server.

Official API reference used: https://developers.openai.com/api/reference/resources/responses/methods/create

## 6. Next development steps

Read `AI-PILOT.md` for the selected candidate model, dated cost estimate and proposed four-document live test. AI remains disabled, and live quality is unverified. Next run the comprehension pilot in `EVALUATION.md` and review the glossary with English and Urdu speakers. Broader drafts require review; there is no button that promotes them to trusted results. Hosting remains deferred.
