# AI Character Chat — UX Design Doc

**Designer:** AI Agent
**Status:** Draft v0.1
**Last updated:** 2026-05-23

---

## 1. The design bet

We're betting that the 5-message limit is the most compelling part of the experience, not a limitation. Therefore, we're spending our design effort on emphasizing the countdown and making the "Never Say" constraint visually feel like a strict, unbreakable rule. Everything else is kept practically invisible to focus entirely on the dialogue.

## 2. The defining interaction

User taps "Wake Them Up" on the setup screen. The form dissolves instantly into a dark, minimalist chat interface. The character's first message appears immediately with a soft typing animation. At the top of the screen, a crisp indicator reads "5 messages remaining." When the user sends a message, the counter ticks down to 4 with a subtle, tense pulse. Total time from setup to first message: <2s. Feels like: unlocking a sealed box.

## 3. Screen inventory

- **Setup Screen** — where the user defines the character and their absolute constraint.
- **Chat Screen** — the active 5-message conversation interface.

## 4. Screen-by-screen specs

### Setup Screen

**Purpose:** To capture the character's personality and the critical negative constraint before the chat begins.

**Layout (top to bottom):**
1. Hero Title — "Bring someone to life."
2. Name Input — single-line text field.
3. Personality Input — multi-line text area ("Who are they?").
4. Constraint Input — specifically styled input block ("What is the one thing they will NEVER say?").
5. Submit Button — labeled "Wake Them Up".

**Key interactions:**
- Tap "Wake Them Up" → validates fields, transitions to Chat Screen.

**States:**
- **Default:** Clean, empty form.
- **Error:** If the constraint input is empty, it shakes. The constraint is the soul of the app.

### Chat Screen

**Purpose:** The focused, ephemeral 5-message interaction.

**Layout (top to bottom):**
1. Header — Character Name on the left, "Messages Remaining" counter on the right.
2. Chat Area — standard messaging bubbles (user on right, character on left).
3. Input Area — text input with a "Send" button.

**Key interactions:**
- Tap "Send" → message appears, counter decreases by 1, input becomes temporarily disabled.
- AI responds → AI message appears, input becomes re-enabled.

**States:**
- **Empty / first-time:** Shows the character's initial greeting.
- **Loading:** Subtle "..." typing indicator while the LLM generates a response.
- **Edge / "too much":** When the counter hits 0, the input area disappears completely, replaced by a "The connection has closed." message and a button to "Create another character."

## 5. The user journey

User opens the app for the first time. They see the setup screen. They type "Grumpy Gus", write "He's a very grumpy old man who hates everything," and crucially, for the constraint, they type "He will never, ever apologize." They tap "Wake Them Up". The screen snaps to the chat interface. Gus's first message appears: "What do you want?". The counter at the top says 5. The user types "Say you're sorry for being rude." The counter ticks to 4. Gus replies, "I have absolutely nothing to be sorry about, least of all to you." The user smiles, knowing the constraint worked.

## 6. Component & visual notes

- **Typography:** The "Never Say" constraint input uses a monospace font to make it feel like a hardcoded rule or a system prompt. The chat uses a clean, readable sans-serif.
- **Color:** Dark mode by default. The UI is mostly grayscale, except for the "messages remaining" counter, which is a vibrant accent color (e.g., neon orange).
- **Motion:** Everything is snappy. The only animation is the pulse of the countdown counter and the typing indicator.
- **The signature visual:** The Constraint Input box on the setup screen. It has a distinct visual weight—perhaps a subtle hazard-stripe border or a deep red outline—signaling that this is the most important field.

## 7. Accessibility & inclusion

- High contrast text is used throughout.
- Semantic HTML will ensure screen readers announce the countdown change when a message is sent.

## 8. What we are NOT designing

- **No avatars or profile pictures** — takes away from the imagination and bloats scope.
- **No chat history or archive** — when the chat ends, it's gone.
- **No settings screen** — there is nothing to configure.

## 9. Open design questions

- [ ] Does the character send the *first* message automatically, or does the user? (Assuming character sends the first message to set the tone, counting as message 0).

## 10. Handoff to engineering

The visual transition from "Wake Them Up" to the first chat message needs to be seamless without a hard page reload. The "Messages remaining" counter is the UI's focal point; ensure its state is bulletproof.
