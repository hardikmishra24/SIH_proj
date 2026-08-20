# SafeComment AI

> **AI-Powered Comment Safety, Toxicity Detection & Constructive Rewrite Platform**

SafeComment AI is an independent, real-time comment moderation platform engineered to detect toxicity, personal attacks, violence threats, and targeted cyberbullying patterns in online discourse before harmful content reaches others.

---

## ✨ Features

- **Real-Time AI Moderation**: Semantic classification of comments using Google Gemini (`gemini-3.5-flash` / `gemini-1.5-flash`) with structured JSON schema responses.
- **Zero-Downtime Offline Fallback**: Built-in rule-based engine that automatically provides continuous local moderation if operating offline or without an API key.
- **Constructive Rewrites**: Automatically synthesizes civil, polite alternatives for flagged comments to help users de-escalate aggressive phrasing.
- **Behavioral Cyberbullying Detection**: Tracks repeated targeted interactions between specific users across time windows to detect ongoing harassment campaigns.
- **Audit & History Log**: Searchable moderation history with filtering by safety status (`Safe`, `Warning`, `Blocked`), safety-reveal for blocked entries, and one-click log clearing.
- **Warm, Human-Designed UI**: Minimalist, cream/charcoal aesthetic (`#F7F3ED` / `#252321`) designed for focused writing and evaluation without distracting neon effects.

---

## 🛠️ Architecture & Tech Stack

```text
┌─────────────────────────────────────────────────────────┐
│              SafeComment AI (Frontend UI)               │
│          React 18 · Vite · TailwindCSS · Lucide         │
└────────────────────────────┬────────────────────────────┘
                             │ HTTP / JSON REST
                             ▼
┌─────────────────────────────────────────────────────────┐
│            Backend Web API (ASP.NET Core 10)            │
│         Controllers · EF Core · In-Memory / SQL DB      │
└──────────────┬───────────────────────────┬──────────────┘
               │                           │
     (Online with Key)             (Offline Fallback)
               ▼                           ▼
┌─────────────────────────────┐ ┌─────────────────────────┐
│      Google Gemini API      │ │    Rule-Based Engine    │
│    (Structured Inference)   │ │   (Local Regex & NLP)   │
└─────────────────────────────┘ └─────────────────────────┘
```

- **Backend**: ASP.NET Core 10 Web API, Entity Framework Core (SQL Server / LocalDB / SQLite / In-Memory fallback).
- **Frontend**: React 18, Vite, TailwindCSS (warm light design system), Lucide React, Recharts.
- **AI Engines**: Google Gemini API (`generateContent`) + Local Rule-Based NLP & Sentiment Analyzer.

---

## 🚀 Getting Started

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download) (or .NET 8+)
- [Node.js (v18+)](https://nodejs.org/) & npm

---

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/safecomment-ai.git
cd safecomment-ai
```

---

### 2. Configure Environment Variables
Copy `.env.example` to create your local `.env` file:
```bash
# On Windows PowerShell:
Copy-Item .env.example .env

# On Mac/Linux:
cp .env.example .env
```

Open `.env` and add your Google Gemini API key:
```env
GEMINI_API_KEY=AIzaSyYourActualGeminiKeyHere
GEMINI_MODEL=gemini-3.5-flash
```
*(Note: If you leave `GEMINI_API_KEY` blank, the platform will automatically run in offline mode using the built-in rule engine).*

---

### 3. Run the Backend API
```bash
cd backend/AICommentModeration.API
dotnet run
```
The backend will launch at:
- **API URL**: `http://localhost:5000`
- **Swagger Documentation**: `http://localhost:5000/swagger`

---

### 4. Run the Frontend UI
In a new terminal:
```bash
cd frontend/moderation-ui
npm install
npm run dev
```
The frontend will launch at:
- **Web App**: `http://localhost:5173`

---

## 📡 API Reference

### 1. Analyze Comment
**`POST /api/moderation/analyze`**

Evaluates the safety, toxicity, and threat level of a comment in real-time.

**Request Body:**
```json
{
  "userId": 1,
  "targetUserId": 2,
  "content": "You are terrible at this job."
}
```

**Response:**
```json
{
  "isToxic": true,
  "isPersonalAttack": true,
  "isThreat": false,
  "isHarassment": false,
  "isCyberbullying": false,
  "severity": "MEDIUM",
  "toxicityScore": 0.65,
  "action": "WARNING",
  "reason": "Comment contains derogatory language directed at a person.",
  "rewriteSuggestion": "I believe there is room for improvement in this work.",
  "modelUsed": "Gemini (gemini-3.5-flash)"
}
```

---

### 2. Moderation Configuration
**`GET /api/moderation/config`**

Returns active AI engine status, configured model, and API key availability.

---

### 3. Moderation History
- **`GET /api/comments/history`** — Retrieves past analyzed comments and decisions.
- **`DELETE /api/comments/history`** — Clears all saved comment history from the database.

---

## 🔒 Security & Privacy
- Sensitive credentials and API keys are stored exclusively in `.env` and excluded from source control via `.gitignore`.
- Analysis prompts enforce strict JSON schema outputs to prevent prompt injection and ensure deterministic API behavior.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).