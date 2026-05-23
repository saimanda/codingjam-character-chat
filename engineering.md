# AI Character Chat — Engineering Design Doc

**Author:** AI Agent
**Status:** Draft v0.1
**Last updated:** 2026-05-23
**Reviewers:** User

---

## 1. Summary

A simple, stateless client-server application for 5-turn AI character conversations. The frontend is a vanilla JavaScript single-page app that tracks the remaining message count and holds conversation history in memory. The backend is a FastAPI Python server that constructs the system prompt—specifically enforcing the negative constraint—and proxies the conversation history to the LLM (e.g., Gemini API).

## 2. Assumptions

- **Target scale:** <1k DAU in v1.
- **Latency budget:** p95 <3s for the core chat interaction.
- **Platform:** Web browser (mobile responsive).
- **Cost ceiling:** Negligible (standard LLM API costs).
- **Out of scope:** Persistent storage, accounts, multi-character sessions.

## 3. Goals & non-goals

**Goals (v1):**
- Manage the 5-message limit state cleanly on the client side.
- Build a robust system prompt to enforce the "never say" constraint.
- Chat response latency p95 <3s.

**Non-goals (v1):**
- No database or server-side persistence of any kind.
- No user authentication.
- No WebSockets or streaming responses (standard HTTP POST is sufficient for short turns).

## 4. Architecture

```mermaid
flowchart LR
  Client[Browser (Vanilla JS)] -->|POST /api/chat| API[FastAPI Server]
  API -->|prompt + history| Model[(LLM / Gemini)]
  Model --> API
  API --> Client
```

**What's here:**
- Vanilla JS Client — Manages UI state, counts down messages, holds conversation history.
- FastAPI Server — Validates requests, builds the system prompt, calls the LLM.

**What's deliberately NOT here:**
- **No Database** — All state lives in the browser memory for the duration of the 5 messages. Syncing and storage is a non-goal.
- **No Session Management / Redis** — The backend is completely stateless to keep the architecture as boring and cheap as possible.

## 5. Key components

### Frontend App (`app.js`)
- **Responsibility:** Render setup form, handle the 5-message countdown, format chat history.
- **Tech choice:** Vanilla JavaScript, HTML, CSS.
- **Why this choice:** Following the `moodjar-example` pattern. Boring, zero-build-step, perfectly suited for a minimal UI.
- **Interface:** Exposes DOM event listeners and calls the `/api/chat` backend endpoint.

### Backend API (`main.py`)
- **Responsibility:** Securely wrap the LLM call, inject system instructions for the negative constraint.
- **Tech choice:** Python + FastAPI.
- **Why this choice:** Python has the best LLM SDK support, and FastAPI is fast, simple, and already in our reference stack.
- **Interface:** Exposes a single `POST /api/chat` HTTP endpoint.

## 6. Data model

Because the backend is stateless, there are no database schemas. The primary data contract is the API request/response shape.

```typescript
// Request Payload (JSON)
type ChatRequest = {
  characterName: string;
  personality: string;
  neverSay: string;
  history: {
    role: "user" | "model";
    content: string;
  }[]; // The full conversation history up to this point
};

// Response Payload (JSON)
type ChatResponse = {
  reply: string;
};
```

**Notes:**
- `history` is intentionally denormalized from any server state and passed fully by the client. Because the conversation is strictly capped at 5 turns, the maximum payload size is trivial (a few KB).

## 7. API surface

### `POST /api/chat`

- **Input:** `ChatRequest` (JSON)
- **Output:** `ChatResponse` (JSON)
- **Errors:** 
  - `400 Bad Request` if history exceeds 5 user turns.
  - `502 Bad Gateway` if the upstream LLM API fails or times out.
- **Latency budget:** p95 <3s end-to-end, including model call.

## 8. Key trade-offs (with rejected alternatives)

### Decision: Stateless backend vs. Server-side session state
- **Chose:** Stateless backend (Client sends full chat history in each request).
- **Considered:** Server-side Redis or SQLite to store active sessions by a session ID.
- **Why we picked this:** The conversation is capped at exactly 5 messages. The token/bandwidth overhead of sending the full history each time is minimal. This completely eliminates the need for session management, database migrations, and stale session cleanup on the server, drastically simplifying v1.

### Decision: HTTP POST vs. WebSockets / Streaming
- **Chose:** Single HTTP POST request/response.
- **Considered:** Server-Sent Events (SSE) or WebSockets to stream the LLM response token-by-token.
- **Why we picked this:** The character interactions are designed to be short ("text message" length). Streaming adds significant complexity to the frontend and backend. If latency becomes an issue, we can migrate to SSE, but HTTP POST is much simpler for v1.

## 9. Risks & unknowns

- **Model ignoring the negative constraint** — Likelihood: Medium. Mitigation: We will heavily reinforce the constraint in the system prompt (e.g., "UNDER NO CIRCUMSTANCES SHOULD YOU EVER SAY...").
- **LLM Latency >3s** — Likelihood: Medium. Mitigation: We will use a fast model variant (e.g., Gemini 1.5 Flash) instead of a slower, heavier model.

## 10. Testing strategy

**Unit tests (must have):**
- `backend/prompts.py` — Test that `build_system_prompt()` properly formats the character name, personality, and heavily emphasizes the `neverSay` constraint string.
- `backend/api.py` — Test that `validate_request_history()` throws a 400 error if the incoming history array contains more than 5 user messages.

**Integration tests (one per happy path):**
- **Single Chat Turn** — POST to `/api/chat` with a valid `ChatRequest` object. Mock the LLM SDK response, and verify the endpoint returns a `200 OK` with the expected `reply` JSON.

**Deliberately not tested (and why):**
- **LLM Output Strictness** — We are deliberately NOT writing automated tests to verify if the LLM successfully avoids the prohibited word. LLMs are non-deterministic, making assertions flaky. We will test that we *pass* the prompt correctly to the SDK, not the AI's behavior itself.
- **Frontend UI automation** — No Playwright or Cypress tests. The UI is simple enough to verify manually in v1.

## 11. Rollout & monitoring

- **Rollout:** Direct deployment to a single server (or serverless function for the backend, static host for frontend).
- **Monitoring:** API latency on `/api/chat` and upstream LLM API error rates (429s, 500s).

## 12. Cost & capacity

- **Per-user cost:** ~1000 input tokens, ~100 output tokens per turn. Using standard fast model pricing, this is fractions of a cent per user session.
- **What breaks at 10x scale:** Nothing architectural. The backend is completely stateless. We might hit provider rate limits, which we'd mitigate by requesting quota increases.

## 13. Open questions

- [ ] Should the system prompt be hidden from the client, or is it okay if savvy users inspect the network tab and see the exact instructions we wrap around their input? (Assigned to: PM/Eng Lead)

## 14. Out of scope (will not do)

- **No Database:** No Postgres, SQLite, or Redis.
- **No Auth:** No user accounts, sessions, or OAuth.
- **No build steps for frontend:** No React, Webpack, or npm for the client. Just vanilla JS/HTML/CSS.
