# AdaptiLearn Backend - Project Overview

## 🎯 What Is This?

AdaptiLearn is a **ChatGPT-like adaptive tutoring system** where users can ask about ANY topic and receive explanations automatically calibrated to their knowledge level. No topic selection, no configuration - just natural conversation that adapts in real-time.

## 🌟 Core Innovations

### 1. Universal Subject Detection
Unlike traditional learning platforms with predefined courses, AdaptiLearn automatically detects what users are asking about:
- "What is quantum entanglement?" → Detects: quantum-mechanics
- "How do I make sourdough?" → Detects: bread-making
- "Explain React hooks" → Detects: react-programming

Subjects are created organically through conversation - there's no predefined catalog.

### 2. Invisible Assessment
The system analyzes conversation patterns to determine knowledge level WITHOUT asking:
- Vocabulary sophistication
- Question complexity
- Conceptual depth
- Cross-domain connections

Users are classified as beginner (0-33), intermediate (34-66), or advanced (67-100).

### 3. Adaptive Explanations
The same concept gets explained differently based on detected level:

**Beginner asking about quantum entanglement:**
> "Think of it like having two magic coins. When you flip one and it lands on heads, the other coin instantly lands on tails, no matter how far apart they are..."

**Advanced asking about quantum entanglement:**
> "Quantum entanglement describes a correlation between quantum states that violates Bell inequalities, demonstrating non-local correlations that cannot be explained by local hidden variable theories..."

## 📁 Project Structure

```
adaptlearn-backend/
├── src/
│   ├── config/              # Environment configuration
│   ├── controllers/         # Request handlers
│   │   ├── chat.controller.ts
│   │   ├── session.controller.ts
│   │   ├── profile.controller.ts
│   │   └── analytics.controller.ts
│   ├── middleware/          # Express middleware
│   │   ├── userResolver.ts
│   │   ├── rateLimiter.ts
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   ├── models/              # MongoDB schemas
│   │   ├── User.ts
│   │   ├── Session.ts
│   │   ├── Message.ts
│   │   ├── SubjectProgress.ts
│   │   └── AssessmentHistory.ts
│   ├── routes/              # API routes
│   │   ├── chat.routes.ts
│   │   ├── session.routes.ts
│   │   ├── profile.routes.ts
│   │   ├── analytics.routes.ts
│   │   └── health.routes.ts
│   ├── services/            # Business logic
│   │   ├── gemini.service.ts       # AI integration
│   │   ├── subject.service.ts      # Subject detection
│   │   ├── assessment.service.ts   # Knowledge assessment
│   │   ├── session.service.ts      # Session management
│   │   └── comprehension.service.ts # Real-time monitoring
│   ├── types/               # TypeScript definitions
│   ├── utils/               # Utilities
│   ├── app.ts               # Express app setup
│   └── index.ts             # Entry point
├── examples/
│   └── simple-client.html   # Demo web client
├── .env.example             # Environment template
├── package.json
├── tsconfig.json
├── README.md
├── QUICKSTART.md
├── API_DOCUMENTATION.md
├── TESTING_GUIDE.md
└── DEPLOYMENT.md
```

## 🔄 How It Works

### 1. User Sends Message
```
POST /api/chat
{
  "message": "What is quantum entanglement?"
}
```

### 2. Subject Detection
Gemini AI analyzes the message:
- Subject: "Quantum Entanglement"
- Normalized ID: "quantum-entanglement"
- Domain: "science"
- Confidence: 0.95

### 3. Knowledge Assessment
After 3+ messages, system analyzes:
- Vocabulary: 25/100 (uses everyday language)
- Complexity: 30/100 (asks "what is" questions)
- Depth: 20/100 (surface-level understanding)
- Connections: 15/100 (treats topic in isolation)

**Overall Level: 25 → Beginner**

### 4. Adaptive Response Generation
System constructs prompt with:
- User's question
- Conversation history
- Detected subject
- Detected level (25 - beginner)
- User preferences

Gemini generates response calibrated to beginner level:
- Everyday language
- Vivid analogies
- No jargon
- Step-by-step explanation

### 5. Continuous Monitoring
System watches for comprehension signals:
- "I don't understand" → Simplify next response
- "That makes sense!" → Can go deeper
- Sophisticated follow-up → May upgrade level

## 🎨 Key Features

### Chat System
- **POST /api/chat** - Send message, get adaptive response
- **POST /api/chat/stream** - Real-time streaming responses
- **POST /api/chat/feedback** - Submit feedback on responses

### Session Management
- Create, pause, resume, and end sessions
- Maintain conversation history
- Track subjects discussed
- Context preservation

### Profile & Progress
- User preferences (explanation depth, analogy types, learning style)
- Subject progress tracking (grows organically)
- Learning statistics and streaks
- Cross-session memory

### Analytics
- Learning overview (time spent, subjects explored)
- Per-subject analytics (level history, concepts mastered)
- Progress visualization data

### Socratic Mode
- Guides discovery through questions
- Never gives direct answers
- Progressive hint system
- Celebrates user insights

## 🛠️ Technology Stack

- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **AI**: Google Gemini API (@google/generative-ai)
- **Real-time**: Socket.io for WebSocket
- **Validation**: Zod
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate limiting

## 📊 Database Schema

### Users
- User identification and preferences
- Learning statistics and streaks
- Created/last active timestamps

### Sessions
- Conversation sessions
- Message count and subjects discussed
- Mode (learning/socratic)
- Assessment snapshots

### Messages
- Individual chat messages
- Subject detection data
- User/AI metrics
- Feedback

### SubjectProgress
- Per-subject knowledge tracking
- Current level and category
- Concepts understood/confused
- Temporal data (first/last interaction)

### AssessmentHistory
- Historical assessment snapshots
- Level progression over time
- Breakdown scores

## 🚀 Getting Started

### Quick Start (5 minutes)
```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# Add your GEMINI_API_KEY

# 3. Start MongoDB
mongod

# 4. Run
npm run dev

# 5. Test
open examples/simple-client.html
```

See **QUICKSTART.md** for detailed instructions.

## 📚 Documentation

- **README.md** - Main documentation
- **QUICKSTART.md** - Get running in 5 minutes
- **API_DOCUMENTATION.md** - Complete API reference
- **TESTING_GUIDE.md** - Testing scenarios and examples
- **DEPLOYMENT.md** - Production deployment guide

## 🧪 Testing

### Basic Test
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user" \
  -d '{"message": "What is photosynthesis?"}'
```

### Test Subject Switching
1. Ask about physics
2. Ask about cooking
3. Ask about programming
→ Watch subjects get detected automatically

### Test Level Adaptation
1. Ask basic questions
2. Ask sophisticated questions
3. Watch responses adapt

See **TESTING_GUIDE.md** for comprehensive test scenarios.

## 🔐 Security Features

- ✅ Input validation with Zod
- ✅ Rate limiting (100 req/min general, 30 req/min AI)
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Prompt injection protection
- ✅ Error handling and logging

## 📈 Scalability

### Current Capacity
- Handles 30 AI requests/min per user
- Supports unlimited users
- MongoDB indexes for performance
- Stateless API (easy horizontal scaling)

### Scaling Options
- Multiple server instances behind load balancer
- MongoDB Atlas auto-scaling
- Redis for session caching (future)
- CDN for static assets

## 🎯 MVP Scope

### ✅ Included
- Universal subject detection
- Knowledge assessment
- Adaptive responses
- Socratic mode
- Session management
- Progress tracking
- Real-time streaming
- WebSocket support

### ❌ Not Included (Future)
- User authentication (uses simple header-based ID)
- Predefined topic catalog
- Image generation
- Email notifications
- Admin dashboard
- Payment system

## 🔮 Future Enhancements

1. **Authentication**: JWT-based auth system
2. **Multimedia**: Image/diagram generation
3. **Voice**: Speech-to-text and text-to-speech
4. **Collaboration**: Multi-user learning sessions
5. **Gamification**: Points, badges, achievements
6. **Content Library**: Save favorite explanations
7. **Recommendations**: Suggest related topics
8. **Mobile Apps**: Native iOS/Android clients

## 🤝 Contributing

This is an MVP. Areas for improvement:
- Add comprehensive test suite
- Implement caching layer
- Add more sophisticated assessment algorithms
- Improve subject normalization
- Add support for multiple languages
- Optimize Gemini prompts

## 📝 License

MIT License - See LICENSE file

## 🆘 Support

### Common Issues

**"GEMINI_API_KEY is not set"**
- Create .env file from .env.example
- Add your actual API key
- Restart server

**"MongoDB connection failed"**
- Start MongoDB: `mongod`
- Or use MongoDB Atlas
- Check connection string

**"Port already in use"**
- Change PORT in .env
- Or stop process on port 3000

### Getting Help
1. Check logs in terminal
2. Test health endpoint: `GET /api/health`
3. Review documentation
4. Check MongoDB connection

## 🎓 Learning Resources

### Understanding the System
1. Read QUICKSTART.md - Get it running
2. Try examples/simple-client.html - See it in action
3. Read API_DOCUMENTATION.md - Understand endpoints
4. Run TESTING_GUIDE.md scenarios - See features
5. Read this file - Understand architecture

### Key Concepts
- **Subject Detection**: How topics are identified
- **Knowledge Assessment**: How levels are determined
- **Adaptive Prompting**: How responses are calibrated
- **Comprehension Monitoring**: How confusion is detected
- **Socratic Dialogue**: How guided discovery works

## 📊 Success Metrics

The system is working correctly when:
- ✅ Subjects are detected accurately from messages
- ✅ Knowledge levels reflect user sophistication
- ✅ Responses visibly adapt to detected levels
- ✅ Subject switching works seamlessly
- ✅ Progress is tracked across sessions
- ✅ Socratic mode guides without revealing
- ✅ Streaming works reliably
- ✅ All endpoints respond correctly

## 🎉 What Makes This Special

1. **No Configuration**: Just start chatting
2. **Universal**: Works for ANY topic
3. **Adaptive**: Automatically matches your level
4. **Invisible**: Assessment happens naturally
5. **Continuous**: Adapts throughout conversation
6. **Memory**: Remembers your progress
7. **Flexible**: Learning or Socratic modes
8. **Real-time**: Streaming responses

This is not a traditional learning platform. It's a conversational AI that happens to be brilliantly adaptive. Users experience it like ChatGPT, but with intelligence that meets them exactly where they are.

---

**Built with ❤️ for adaptive learning**
