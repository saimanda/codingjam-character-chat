# AI Character Chat

AI Character Chat is a focused, 5-message interactive experiment that instantly brings a fictional character idea to life. Instead of building an endless conversational bot with complex memory, this app relies on strict, ephemeral constraints. You define a character's name, personality, and—most importantly—the **one thing they will never say**. The app then provides a short, intense back-and-forth chat where you can playfully test that constraint.

## Installation

This project consists of a minimalist Vanilla JS frontend and a stateless FastAPI Python backend.

### Prerequisites
- Python 3.10+
- `uv` installed (for rapid Python dependency management)

### Setup
1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the `backend/` directory with your API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Install Backend Dependencies:**
   Navigate into the backend folder and sync dependencies using `uv`:
   ```bash
   cd backend
   uv sync
   ```

## Running the Application

To run the application locally, you need to start both the backend API server and the frontend static server.

1. **Start the Backend Server:**
   From the `backend/` directory, launch FastAPI via Uvicorn:
   ```bash
   uv run uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```

2. **Start the Frontend Server:**
   From the `frontend/` directory, launch a simple static HTTP server:
   ```bash
   python3 -m http.server 8080
   ```

3. **Play:**
   Open your browser to [http://localhost:8080](http://localhost:8080) to start chatting!

## System Design & Source of Truth

The entire architecture, aesthetic, and philosophy of this application are documented in three highly opinionated design docs. If you want to understand the *why* and *how* of the system, these files serve as the definitive source of truth:

- **[product.md](product.md)** — The PM Design Doc (Core vision, input/output contract, and strict scope cuts).
- **[ui.md](ui.md)** — The UX Design Doc (Screen-by-screen breakdown, states, and the countdown tension mechanic).
- **[engineering.md](engineering.md)** — The Engineering Design Doc (Stateless architecture, tradeoffs, data models, and test strategy).
