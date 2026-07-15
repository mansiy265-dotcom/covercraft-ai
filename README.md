# CoverCraft AI

CoverCraft AI is a professional AI-powered cover letter generator. It captures a candidate's details, sends a dynamic prompt to the Gemini API, and displays a tailored cover letter with a copy-to-clipboard option.

## Assignment coverage

### Phase 1 — Base MVP
- Candidate Name, Job Role, Target Company, Key Skills, and Job Description form fields
- Vanilla JavaScript form state and validation
- Dedicated generated-output component
- Functional Copy to Clipboard button
- Responsive SaaS-style interface

### Phase 2 — Priority 1
- Gemini API integration through a Node.js/Express server
- Dynamic prompt engineering using user input
- API key stored securely in `.env`
- Visible `Generating...` loading state
- Error handling and disabled button state during generation

Phase 3 resume upload and PDF parsing are intentionally not included.

## Tech stack

- HTML
- CSS
- Vanilla JavaScript
- Node.js
- Express
- Gemini API

## Run locally

1. Install Node.js 18 or newer.
2. Open this project folder in VS Code.
3. Open the terminal and run:

```bash
npm install
```

4. Create a file named `.env` in the project root.
5. Add your Gemini API key:

```env
GEMINI_API_KEY=your_real_api_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3000
```

6. Start the project:

```bash
npm start
```

7. Open:

```text
http://localhost:3000
```

## Security

The Gemini API key is used only in `server.js`. It is never sent to the browser. The `.env` file is included in `.gitignore`, so it must not be committed to GitHub.

Before publishing, confirm that `.env` does not appear in GitHub Desktop's changed-files list.

## Main project flow

```text
HTML form → JavaScript fetch → Express API route → Gemini API → Output card
```
