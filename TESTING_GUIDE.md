# AdaptiLearn Testing Guide

## Setup for Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env` file:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/adaptlearn
GEMINI_API_KEY=your_actual_gemini_api_key
ALLOWED_ORIGINS=http://localhost:5173
LOG_LEVEL=debug
```

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

### 4. Start Server
```bash
npm run dev
```

Server should start on http://localhost:3000

---

## Testing Scenarios

### Scenario 1: New User, New Subject

**Test the complete onboarding flow for a new user.**

#### Step 1: Send first message about quantum physics
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-001" \
  -d '{
    "message": "What is quantum entanglement?"
  }'
```

**Expected:**
- New user created automatically
- New session created
- Subject "quantum-entanglement" detected
- Response at beginner level (simple language, analogies)
- Returns sessionId for future messages

#### Step 2: Continue conversation
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-001" \
  -d '{
    "message": "How does it work?",
    "sessionId": "SESSION_ID_FROM_STEP_1"
  }'
```

**Expected:**
- Same session continues
- Subject continuity detected (still quantum-entanglement)
- Still at beginner level (only 2 messages so far)

#### Step 3: Send sophisticated message
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-001" \
  -d '{
    "message": "Can you explain the mathematical formalism using the Bell states and how they violate local realism?",
    "sessionId": "SESSION_ID_FROM_STEP_1"
  }'
```

**Expected:**
- Assessment triggered (3rd message)
- Level upgraded to intermediate or advanced
- Next response uses more technical language

---

### Scenario 2: Subject Switching

**Test automatic subject detection when user changes topics.**

#### Step 1: Start with physics
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-002" \
  -d '{
    "message": "Explain special relativity"
  }'
```

#### Step 2: Switch to cooking
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-002" \
  -d '{
    "message": "How do I make sourdough bread?",
    "sessionId": "SESSION_ID_FROM_STEP_1"
  }'
```

**Expected:**
- New subject detected: "sourdough-bread" or "bread-making"
- Subject added to session's subjectsDiscussed array
- Response appropriate for cooking (not physics)
- Level resets to beginner for new subject

#### Step 3: Return to physics
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-002" \
  -d '{
    "message": "Back to relativity - what about time dilation?",
    "sessionId": "SESSION_ID_FROM_STEP_1"
  }'
```

**Expected:**
- Subject switches back to relativity
- Previous level for relativity is remembered

---

### Scenario 3: Socratic Mode

**Test guided discovery through questions.**

#### Step 1: Enable Socratic mode
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-003" \
  -d '{
    "message": "Why does ice float on water?",
    "mode": "socratic"
  }'
```

**Expected:**
- AI responds with guiding questions, not direct answer
- Questions like "What do you know about density?" or "What happens to water when it freezes?"

#### Step 2: Respond to questions
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-003" \
  -d '{
    "message": "Water expands when it freezes",
    "sessionId": "SESSION_ID_FROM_STEP_1",
    "mode": "socratic"
  }'
```

**Expected:**
- More guiding questions building on their answer
- Encouragement for correct thinking

#### Step 3: Reach understanding
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-003" \
  -d '{
    "message": "So ice is less dense than water, which makes it float!",
    "sessionId": "SESSION_ID_FROM_STEP_1",
    "mode": "socratic"
  }'
```

**Expected:**
- AI confirms their discovery
- Celebrates their understanding
- May fill in any remaining gaps

---

### Scenario 4: Session Management

#### Create session explicitly
```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-004" \
  -d '{
    "mode": "learning"
  }'
```

#### Get session details
```bash
curl -X GET http://localhost:3000/api/sessions/SESSION_ID \
  -H "x-user-id: test-user-004"
```

#### Pause session
```bash
curl -X POST http://localhost:3000/api/sessions/SESSION_ID/pause \
  -H "x-user-id: test-user-004"
```

#### Resume session
```bash
curl -X POST http://localhost:3000/api/sessions/SESSION_ID/resume \
  -H "x-user-id: test-user-004"
```

**Expected:**
- Context reminder about what was being discussed

#### End session
```bash
curl -X POST http://localhost:3000/api/sessions/SESSION_ID/end \
  -H "x-user-id: test-user-004"
```

**Expected:**
- Summary with duration, message count, subjects discussed

---

### Scenario 5: Profile and Preferences

#### Get profile
```bash
curl -X GET http://localhost:3000/api/profile \
  -H "x-user-id: test-user-005"
```

#### Update preferences
```bash
curl -X PATCH http://localhost:3000/api/profile/preferences \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-005" \
  -d '{
    "explanationDepth": "detailed",
    "analogyTypes": ["mathematical", "visual"],
    "learningStyle": "analytical"
  }'
```

#### Get all subjects
```bash
curl -X GET http://localhost:3000/api/profile/subjects \
  -H "x-user-id: test-user-005"
```

**Expected:**
- List of all subjects user has discussed
- Each with current level and category

#### Get subject details
```bash
curl -X GET http://localhost:3000/api/profile/subjects/quantum-mechanics \
  -H "x-user-id: test-user-005"
```

---

### Scenario 6: Streaming Response

**Test real-time streaming.**

Using curl with SSE:
```bash
curl -N -X POST http://localhost:3000/api/chat/stream \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-006" \
  -d '{
    "message": "Explain photosynthesis"
  }'
```

**Expected:**
- Metadata event first with session and subject info
- Multiple chunk events with text pieces
- Complete event at the end

Using JavaScript:
```javascript
const eventSource = new EventSource('http://localhost:3000/api/chat/stream');

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'metadata') {
    console.log('Session:', data.sessionId);
    console.log('Subject:', data.subject);
  } else if (data.type === 'chunk') {
    process.stdout.write(data.text);
  } else if (data.type === 'complete') {
    console.log('\n\nStream complete');
    eventSource.close();
  }
};
```

---

### Scenario 7: Analytics

#### Get overview
```bash
curl -X GET http://localhost:3000/api/analytics/overview \
  -H "x-user-id: test-user-007"
```

**Expected:**
- Total conversations, learning time, subjects explored
- Breakdown by domain and level

#### Get subject analytics
```bash
curl -X GET http://localhost:3000/api/analytics/subjects/quantum-mechanics \
  -H "x-user-id: test-user-007"
```

**Expected:**
- Level history showing progression over time
- Concepts understood and confused
- Total messages and time spent

---

### Scenario 8: Comprehension Monitoring

**Test real-time comprehension detection.**

#### Send confused message
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-008" \
  -d '{
    "message": "I don'\''t understand what you mean by wave function",
    "sessionId": "SESSION_ID"
  }'
```

**Expected:**
- Comprehension score drops
- Next response automatically simplifies
- May include phrases like "Let me explain that differently"

#### Send understanding message
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-008" \
  -d '{
    "message": "Oh I see! That makes sense now. So the wave function describes probability?",
    "sessionId": "SESSION_ID"
  }'
```

**Expected:**
- Comprehension score increases
- AI confirms understanding and may go deeper

---

## Testing with Postman

### Import Collection

Create a Postman collection with these variables:
- `baseUrl`: http://localhost:3000/api
- `userId`: test-user-postman
- `sessionId`: (set after first chat request)

### Pre-request Script
Add to collection:
```javascript
pm.request.headers.add({
  key: 'x-user-id',
  value: pm.variables.get('userId')
});
```

### Test Scripts

For chat endpoint:
```javascript
if (pm.response.code === 200) {
  const response = pm.response.json();
  pm.variables.set('sessionId', response.data.sessionId);
  pm.test('Session ID received', () => {
    pm.expect(response.data.sessionId).to.exist;
  });
  pm.test('Subject detected', () => {
    pm.expect(response.data.subject).to.exist;
  });
}
```

---

## Testing WebSocket

### Using JavaScript
```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:3000', {
  query: { userId: 'test-user-ws' }
});

socket.on('connect', () => {
  console.log('Connected');
});

socket.on('level-change', (data) => {
  console.log('Level changed:', data);
});

socket.on('subject-detected', (data) => {
  console.log('New subject:', data);
});

// Send heartbeat every 30 seconds
setInterval(() => {
  socket.emit('heartbeat');
}, 30000);
```

---

## Validation Testing

### Test invalid requests

#### Missing user ID
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Test"
  }'
```

**Expected:** 400 error with MISSING_USER_ID

#### Message too long
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user" \
  -d '{
    "message": "'$(python3 -c "print('a' * 6000)")'"
  }'
```

**Expected:** 400 error with VALIDATION_ERROR

#### Invalid session ID
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user" \
  -d '{
    "message": "Test",
    "sessionId": "invalid-session-id"
  }'
```

**Expected:** 404 error with SESSION_NOT_FOUND

---

## Performance Testing

### Rate Limiting
Send 35 requests rapidly to /api/chat:
```bash
for i in {1..35}; do
  curl -X POST http://localhost:3000/api/chat \
    -H "Content-Type: application/json" \
    -H "x-user-id: test-rate-limit" \
    -d '{"message": "Test '$i'"}' &
done
wait
```

**Expected:** First 30 succeed, remaining get 429 RATE_LIMIT_EXCEEDED

---

## Database Verification

### Check MongoDB Collections

```javascript
// Connect to MongoDB
use adaptlearn

// Check users
db.users.find({ userId: "test-user-001" })

// Check sessions
db.sessions.find({ userId: "test-user-001" })

// Check subject progress
db.subjectprogresses.find({ userId: "test-user-001" })

// Check messages
db.messages.find({ sessionId: "SESSION_ID" }).sort({ timestamp: 1 })

// Check assessment history
db.assessmenthistories.find({ userId: "test-user-001" }).sort({ timestamp: -1 })
```

---

## Success Criteria

✅ Users are auto-created on first request
✅ Subjects are detected automatically from conversation
✅ Knowledge level is assessed after 3+ messages
✅ Responses adapt based on detected level
✅ Subject switching works seamlessly
✅ Socratic mode asks questions instead of answering
✅ Sessions can be paused and resumed
✅ Progress is tracked across subjects
✅ Streaming works reliably
✅ Rate limiting prevents abuse
✅ All endpoints validate input properly
✅ Errors are handled gracefully
