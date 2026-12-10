# Text Summarizer

A web application for automatic summarization of text documents in Serbian.

The user can paste text or upload a document (TXT, DOCX or PDF), choose a summarization method and the summary length, and get an automatically generated summary together with basic statistics and a sentence importance map.

The project is developed as part of a bachelor thesis on automatic text summarization using natural language processing techniques.

## Tech stack

- **Backend:** Python, FastAPI
- **Frontend:** Next.js (React), TypeScript, Tailwind CSS

## Summarization methods

- **TextRank** (extractive): a sentence similarity graph ranked with PageRank.
- **Submodular optimization** (extractive): selects sentences that cover all topics of the text without redundancy.
- **LLM** (abstractive): a large language model rewrites the text in its own words. Gemini is used by default, through its OpenAI-compatible API.

## LLM configuration

The LLM method is available only when an API key is set. Copy `backend/.env.example` to `backend/.env` and fill in the values:

```
LLM_API_KEY=your_api_key
LLM_MODEL=gemini-3-flash-preview
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
```

The `.env` file is ignored by git and must never be committed. Any provider with an OpenAI-compatible `chat/completions` endpoint can be used by changing `LLM_BASE_URL` and `LLM_MODEL`.
