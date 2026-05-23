# AI Character Chat — Product Design Doc

**Author:** AI Agent
**Status:** Draft v0.1
**Last updated:** 2026-05-23
**One-liner:** Bring a character idea to life instantly through a short, authentic chat defined by what they refuse to say.

---

## 1. The user & the moment

- **Who:** Someone with a quirky or specific idea for a character who wants to immediately experience interacting with them.
- **When:** A moment of creative spark where they want an instant, interactive payoff for their idea without writing a novel or filling out a 10-page D&D sheet.
- **Why now:** Most AI character platforms are bloated with avatars, persistent memory, and infinite chat. We are building for the small, concentrated magic of a 5-message interaction.

## 2. The contract (I/O)

- **Input:** A setup screen where the user provides the character's name, a 1-paragraph personality description, and crucially, 1 thing they would *never* say.
- **Output:** A back-and-forth chat window limited to exactly 5 messages.
- **The loop:** Open app → define character constraints → chat for 5 messages → session ends.

## 3. The magical moment

> "Wait, I just told it this guy refuses to apologize, and it just gave me the most stubborn, hilarious response ever. I made this person and I'm actually talking to them!"

## 4. Scope: what we ARE building (v1)

- A simple character definition form (Name, Personality, "Never Say" constraint).
- A focused chat interface limited to 5 back-and-forth messages.
- LLM integration to power the character's responses with strict prompt adherence to the constraint.
- A clear "end of conversation" state when the 5 messages are up.

## 5. Scope: what we are NOT building

- **No persistent memory** — each chat is a fresh, one-shot interaction.
- **No character avatars or image generation** — keeps scope tight and leaves the character to the user's imagination.
- **No voice generation** — text only.
- **No multi-character worlds** — strictly 1-on-1 conversations.
- **No accounts or login** — device-local only, no friction to start creating.

## 6. The signature detail

The explicit constraint: what the character *won't* say. The interface should heavily emphasize this constraint during creation. The chat itself is ephemeral—when the 5 messages are over, the chat simply concludes, making the brief interaction feel precious and highly concentrated, rather than an infinite scroll of generic AI chatter.

## 7. Success: how we know it worked

- **Primary:** ≥60% of users who define a character complete the full 5-message chat.
- **Secondary:** Users immediately click "Create Another Character" after finishing their first 5-message chat.
- **What we're NOT measuring:** Total session length (since it's explicitly capped at 5 messages).

## 8. Open questions

- [ ] Which LLM provider gives us the best prompt adherence for negative constraints (the "never say" rule)?
- [ ] How do we gracefully and satisfyingly terminate the chat after the 5th message?

## 9. Handoff

- **For UX:** The transition from the "setup" form to the active "chat" needs to feel like the character is instantly waking up.
- **For Eng:** Prompt engineering the "never say" constraint is the hardest technical problem—if the AI hallucinates or ignores the constraint, the magic dies.
