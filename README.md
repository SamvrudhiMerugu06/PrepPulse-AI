# PrepPulse AI 🚀

PrepPulse AI is an AI-powered interview preparation platform that simulates real interview sessions and evaluates responses in real time.

It generates role-specific interview questions, analyzes answers using AI, and provides detailed feedback including scores, strengths, weaknesses, and improvement suggestions. The platform also tracks performance metrics like confidence and readiness and generates a final AI-based interview report with downloadable PDF support.

## Features ✨

- AI-generated interview questions
- Role & company-based preparation
- Resume-based personalized questions
- Real-time answer evaluation
- Confidence & readiness scoring
- Final AI-generated performance report
- Downloadable PDF report
- Timer-based interview simulation
- Performance analytics charts
- Voice input support

## Tech Stack 🛠️

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js

### AI API
- OpenRouter API (LLaMA model)

## Project Structure 📂

```text
PrepPulseAI/
│── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   ├── assets/
│   ├── data/
│
│── README.md
│── .gitignore
```

## Installation ⚙️

### Clone the repository

```bash
git clone <your-repo-url>
cd PrepPulseAI
```

### Install backend dependencies

```bash
cd backend
npm install
```

### Add environment variables

Create `.env` inside backend:

```env
OPENROUTER_API_KEY=your_api_key_here
```

### Run backend server

```bash
node server.js
```

Backend runs on:

```text
http://localhost:5000
```

### Run frontend

Open `frontend/index.html` in browser.

## Future Enhancements 🚀

- More company-specific questions
- Better AI evaluation accuracy
- Authentication system
- User progress tracking
- Leaderboard system

## Author 👨‍💻

Developed by **Samvrudhi**