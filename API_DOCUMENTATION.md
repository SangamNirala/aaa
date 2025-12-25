# AdaptiLearn API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints (except `/health`) require the `x-user-id` header:
```
x-user-id: your-unique-user-id
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "errorCode": "ERROR_CODE",
  "message": "Human-readable error message",
  "details": { ... }
}
```

## Endpoints

### Health Check

#### GET /health
Check service health status.

**No authentication required**

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "database": "connected",
    "uptime": 123.45
  }
}
```

---

### Chat Endpoints

#### POST /chat
Send a message and receive an adaptive response.

**Headers:**
- `x-user-id`: User identifier (required)

**Request Body:**
```json
{
  "message": "What is quantum entanglement?",
  "sessionId": "optional-session-uuid",
  "mode": "learning"
}
```

**Parameters:**
- `message` (string, required): User's message (1-5000 characters)
- `sessionId` (string, optional): Existing session ID. If not provided, creates new session
- `mode` (string, optional): "learning" or "socratic". Default: "learning"

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Quantum entanglement is a phenomenon where...",
    "messageId": "msg-uuid",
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
    },
    "comprehension": {
      "score": 70
    }
  }
}
```

#### POST /chat/stream
Stream AI response in real-time via Server-Sent Events.

**Same request format as POST /chat**

**Response:** Server-Sent Events stream

Event types:
1. `metadata` - Session and subject info
2. `chunk` - Text chunks as they're generated
3. `complete` - Stream finished
4. `error` - Error occurred

**Example events:**
```
data: {"type":"metadata","sessionId":"...","subject":{...},"assessment":{...}}

data: {"type":"chunk","text":"Quantum ","sequenceNumber":0}

data: {"type":"chunk","text":"entanglement ","sequenceNumber":1}

data: {"type":"complete"}
```

#### POST /chat/feedback
Submit feedback on an AI response.

**Request Body:**
```json
{
  "messageId": "msg-uuid",
  "helpful": true,
  "feedbackText": "Great explanation!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Feedback submitted"
  }
}
```

---

### Session Endpoints

#### POST /sessions
Create a new session explicitly.

**Request Body:**
```json
{
  "mode": "learning"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "session-uuid",
    "mode": "learning",
    "message": "Session created. What would you like to learn about today?"
  }
}
```

#### GET /sessions
Get user's session history.

**Query Parameters:**
- `limit` (number, optional): Max sessions to return. Default: 20
- `skip` (number, optional): Number to skip for pagination. Default: 0

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "sessionId": "...",
        "startedAt": "2024-01-01T00:00:00.000Z",
        "status": "completed",
        "conversation": {
          "messageCount": 10,
          "subjectsDiscussed": ["quantum-mechanics", "relativity"]
        }
      }
    ],
    "limit": 20,
    "skip": 0
  }
}
```

#### GET /sessions/:sessionId
Get session details.

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "...",
    "userId": "...",
    "startedAt": "...",
    "status": "active",
    "mode": "learning",
    "currentSubject": "quantum-mechanics",
    "conversation": { ... }
  }
}
```

#### GET /sessions/:sessionId/messages
Get messages for a session.

**Query Parameters:**
- `limit` (number, optional): Max messages. Default: 50
- `skip` (number, optional): Skip for pagination. Default: 0

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "messageId": "...",
        "role": "user",
        "content": "What is quantum entanglement?",
        "timestamp": "..."
      },
      {
        "messageId": "...",
        "role": "assistant",
        "content": "Quantum entanglement is...",
        "timestamp": "..."
      }
    ],
    "total": 10,
    "limit": 50,
    "skip": 0
  }
}
```

#### POST /sessions/:sessionId/pause
Pause an active session.

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Session paused"
  }
}
```

#### POST /sessions/:sessionId/resume
Resume a paused session.

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Session resumed",
    "contextReminder": "Welcome back! We were discussing quantum mechanics..."
  }
}
```

#### POST /sessions/:sessionId/end
End a session.

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Session ended",
    "summary": {
      "duration": 45,
      "messages": 20,
      "subjects": ["quantum-mechanics", "relativity"]
    }
  }
}
```

---

### Profile Endpoints

#### GET /profile
Get user profile.

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "...",
    "displayName": null,
    "preferences": {
      "explanationDepth": "moderate",
      "analogyTypes": ["real-world"],
      "learningStyle": "mixed"
    },
    "statistics": {
      "totalConversations": 5,
      "totalLearningTimeMinutes": 120,
      "subjectsExploredCount": 3,
      "currentStreak": 2,
      "longestStreak": 5
    },
    "createdAt": "...",
    "lastActiveAt": "..."
  }
}
```

#### PATCH /profile/preferences
Update learning preferences.

**Request Body:**
```json
{
  "explanationDepth": "detailed",
  "analogyTypes": ["real-world", "mathematical"],
  "learningStyle": "analytical"
}
```

**All fields optional**

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Preferences updated",
    "preferences": { ... }
  }
}
```

#### GET /profile/subjects
Get all subjects user has discussed.

**Response:**
```json
{
  "success": true,
  "data": {
    "subjects": [
      {
        "id": "quantum-mechanics",
        "name": "Quantum Mechanics",
        "domain": "science",
        "level": 65,
        "category": "intermediate",
        "totalMessages": 25,
        "lastInteraction": "..."
      }
    ],
    "total": 3
  }
}
```

#### GET /profile/subjects/:subjectId
Get detailed progress for a specific subject.

**Response:**
```json
{
  "success": true,
  "data": {
    "subjectId": "quantum-mechanics",
    "displayName": "Quantum Mechanics",
    "parentDomain": "science",
    "assessment": {
      "currentLevel": 65,
      "category": "intermediate",
      "confidence": 0.85,
      "messagesAnalyzed": 25
    },
    "temporal": {
      "firstInteractionAt": "...",
      "lastInteractionAt": "...",
      "totalMessages": 25
    },
    "concepts": {
      "understood": ["superposition", "wave-function"],
      "confused": ["measurement-problem"]
    }
  }
}
```

---

### Analytics Endpoints

#### GET /analytics/overview
Get learning analytics overview.

**Response:**
```json
{
  "success": true,
  "data": {
    "statistics": {
      "totalConversations": 10,
      "totalLearningTimeMinutes": 240,
      "subjectsExploredCount": 5
    },
    "subjectsSummary": {
      "total": 5,
      "byDomain": {
        "science": 2,
        "technology": 3
      },
      "byLevel": {
        "beginner": 2,
        "intermediate": 2,
        "advanced": 1
      }
    },
    "recentSubjects": [...]
  }
}
```

#### GET /analytics/subjects/:subjectId
Get detailed analytics for a specific subject.

**Response:**
```json
{
  "success": true,
  "data": {
    "subject": {
      "id": "quantum-mechanics",
      "name": "Quantum Mechanics",
      "domain": "science"
    },
    "currentLevel": 65,
    "category": "intermediate",
    "totalMessages": 25,
    "firstInteraction": "...",
    "lastInteraction": "...",
    "levelHistory": [
      {
        "timestamp": "...",
        "level": 30,
        "category": "beginner"
      },
      {
        "timestamp": "...",
        "level": 65,
        "category": "intermediate"
      }
    ],
    "concepts": {
      "understood": [...],
      "confused": [...]
    }
  }
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| MISSING_USER_ID | 400 | x-user-id header not provided |
| VALIDATION_ERROR | 400 | Invalid request data |
| SESSION_NOT_FOUND | 404 | Session doesn't exist or access denied |
| MESSAGE_NOT_FOUND | 404 | Message not found |
| SUBJECT_NOT_FOUND | 404 | Subject not found |
| NOT_FOUND | 404 | Resource not found |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Unexpected server error |
| CHAT_ERROR | 500 | Failed to process chat message |
| SESSION_ERROR | 500 | Session operation failed |

---

## Rate Limits

- General endpoints: 100 requests per minute per user
- AI endpoints (/chat, /chat/stream): 30 requests per minute per user

Rate limit headers included in responses:
- `RateLimit-Limit`: Max requests allowed
- `RateLimit-Remaining`: Requests remaining
- `RateLimit-Reset`: Time when limit resets

---

## WebSocket Events

Connect to WebSocket:
```javascript
const socket = io('http://localhost:3000', {
  query: { userId: 'your-user-id' }
});
```

### Events from Server

**typing-start**
AI started generating response.

**typing-end**
AI finished generating response.

**message-chunk**
Streaming text chunk.
```json
{
  "text": "chunk of text",
  "sequenceNumber": 0
}
```

**comprehension-update**
Comprehension score changed.
```json
{
  "score": 75,
  "trend": "improving",
  "subject": "quantum-mechanics"
}
```

**level-change**
Knowledge level category changed.
```json
{
  "subject": "quantum-mechanics",
  "oldLevel": "beginner",
  "newLevel": "intermediate"
}
```

**subject-detected**
New subject detected in conversation.
```json
{
  "subject": "quantum-mechanics",
  "domain": "science"
}
```

### Events to Server

**heartbeat**
Keep connection alive. Server responds with `heartbeat-ack`.
