# 🎓 AdaptiLearn Backend

**AI-powered adaptive tutoring system that works like ChatGPT** - users can ask about any topic and receive explanations automatically calibrated to their knowledge level.

[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7+-green.svg)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **No topic selection. No configuration. Just natural conversation that adapts to your level.**

## Features

- **Universal Subject Detection**: Automatically detects what users are asking about - no topic selection needed
- **Invisible Assessment**: Analyzes conversation patterns to determine knowledge level (beginner/intermediate/advanced)
- **Adaptive Explanations**: Same concept explained differently based on detected expertise
- **Socratic Mode**: Guides discovery through questions instead of direct answers
- **Real-time Streaming**: WebSocket support for streaming AI responses
- **Progress Tracking**: Tracks knowledge evolution across all subjects discussed

## Tech Stack

- Node.js 20+ with TypeScript
- Express.js
- MongoDB with Mongoose
- Google Gemini AI
- Socket.io for real-time features
- Zod for validation

## Quick Start

### Prerequisites

- Node.js 20 or higher
- MongoDB (local or Atlas)
- Google Gemini API key

### Installation

1. Clone and install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=mongodb://localhost:27017/adaptlearn
PORT=3000
```

4. Start development server:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Chat (Main Feature)

**POST /api/chat**
Send a message and receive an adaptive response.

Request:
```json
{
  "message": "What is quantum entanglement?",
  "sessionId": "optional-session-id",
  "mode": "learning"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "message": "AI response calibrated to user level",
    "sessionId": "session-uuid",
    "subject": {
      "id": "quantum-entanglement",
      "name": "Quantum Entanglement",
      "domain": "science"
    },
    "assessment": {
      "level": 45,
      "category": "intermediate",
      "confidence": 0.8
    }
  }
}
```

**POST /api/chat/stream**
Same as above but streams response via Server-Sent Events.

### Sessions

- **POST /api/sessions** - Create new session
- **GET /api/sessions** - Get user's session history
- **GET /api/sessions/:sessionId** - Get session details
- **GET /api/sessions/:sessionId/messages** - Get session messages
- **POST /api/sessions/:sessionId/pause** - Pause session
- **POST /api/sessions/:sessionId/resume** - Resume session
- **POST /api/sessions/:sessionId/end** - End session

### Profile

- **GET /api/profile** - Get user profile
- **PATCH /api/profile/preferences** - Update learning preferences
- **GET /api/profile/subjects** - Get all subjects user has discussed
- **GET /api/profile/subjects/:subjectId** - Get detailed subject progress

### Analytics

- **GET /api/analytics/overview** - Get learning analytics overview
- **GET /api/analytics/subjects/:subjectId** - Get detailed subject analytics

### Health

- **GET /api/health** - Health check (no auth required)

## Authentication

MVP uses simple header-based user identification:

```
x-user-id: your-unique-user-id
```

New users are automatically created when first seen.

## How It Works

### 1. Subject Detection
When a user sends a message, Gemini analyzes it to detect what subject they're discussing. Subjects are created organically - there's no predefined list.

### 2. Knowledge Assessment
After collecting 3+ messages about a subject, the system assesses the user's knowledge level by analyzing:
- Vocabulary sophistication
- Question complexity
- Conceptual depth
- Cross-domain connections

### 3. Adaptive Response
Responses are calibrated to the detected level:
- **Beginners**: Everyday language, vivid analogies, step-by-step
- **Intermediate**: Technical terms with definitions, moderate formalism
- **Advanced**: Precise terminology, rigorous formalism, current research

### 4. Continuous Adaptation
The system monitors comprehension signals and adjusts explanations in real-time if the user shows confusion or sophistication.

## Development

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## Project Structure

```
src/
├── config/          # Configuration
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── models/          # Mongoose schemas
├── routes/          # API routes
├── services/        # Business logic
│   ├── gemini.service.ts       # AI integration
│   ├── subject.service.ts      # Subject detection & tracking
│   ├── assessment.service.ts   # Knowledge assessment
│   ├── session.service.ts      # Session management
│   └── comprehension.service.ts # Real-time comprehension monitoring
├── types/           # TypeScript types
├── utils/           # Utilities
├── app.ts           # Express app setup
└── index.ts         # Entry point
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| PORT | No | 3000 | Server port |
| NODE_ENV | No | development | Environment |
| MONGODB_URI | Yes | - | MongoDB connection string |
| GEMINI_API_KEY | Yes | - | Google Gemini API key |
| ALLOWED_ORIGINS | No | http://localhost:5173 | CORS origins (comma-separated) |
| RATE_LIMIT_WINDOW_MS | No | 60000 | Rate limit window |
| RATE_LIMIT_MAX_REQUESTS | No | 100 | Max requests per window |
| LOG_LEVEL | No | info | Logging level |

## License

MIT
