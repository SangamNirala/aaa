# Quick Start Guide

Get AdaptiLearn running in 5 minutes!

## Prerequisites

- Node.js 20+ installed
- MongoDB running (local or Atlas)
- Google Gemini API key

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_api_key_here
MONGODB_URI=mongodb://localhost:27017/adaptlearn
```

**Get Gemini API Key:**
1. Go to https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy and paste into `.env`

## Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: MongoDB Atlas**
1. Create free cluster at https://www.mongodb.com/cloud/atlas
2. Get connection string
3. Update `MONGODB_URI` in `.env`

## Step 4: Start Server

```bash
npm run dev
```

You should see:
```
[info]: Connected to MongoDB
[info]: Server started on port 3000
```

## Step 5: Test It!

### Option A: Use the Simple Web Client

Open `examples/simple-client.html` in your browser. Start chatting!

### Option B: Use curl

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-123" \
  -d '{
    "message": "What is quantum entanglement?"
  }'
```

### Option C: Use Postman

1. Import this request:
   - Method: POST
   - URL: `http://localhost:3000/api/chat`
   - Headers: 
     - `Content-Type: application/json`
     - `x-user-id: test-user-123`
   - Body (JSON):
     ```json
     {
       "message": "Explain photosynthesis"
     }
     ```

2. Send the request!

## What to Try

### Test Subject Detection
Ask about different topics in the same conversation:
1. "What is quantum mechanics?"
2. "How do I make pasta?"
3. "Explain React hooks"

Watch how it detects each subject automatically!

### Test Level Adaptation
Start simple, then get technical:
1. "What is a black hole?"
2. "How does gravity work?"
3. "Can you explain the Schwarzschild metric and event horizon in terms of general relativity?"

Watch the responses get more sophisticated!

### Test Socratic Mode
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user-123" \
  -d '{
    "message": "Why does ice float on water?",
    "mode": "socratic"
  }'
```

It will ask you questions instead of answering!

## Common Issues

### "GEMINI_API_KEY is not set"
- Make sure you created `.env` file
- Make sure you added your actual API key
- Restart the server after editing `.env`

### "MongoDB connection failed"
- Check if MongoDB is running: `mongod`
- Or use MongoDB Atlas connection string
- Check firewall settings

### "Port 3000 already in use"
- Change PORT in `.env` to 3001 or another port
- Or stop the process using port 3000

## Next Steps

1. **Read the API Documentation**: See `API_DOCUMENTATION.md`
2. **Run Test Scenarios**: See `TESTING_GUIDE.md`
3. **Deploy to Production**: See `DEPLOYMENT.md`

## Example Conversation Flow

```bash
# First message - user is new to quantum physics
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: alice" \
  -d '{"message": "What is quantum entanglement?"}'

# Response will be at beginner level with simple analogies

# Second message - still learning
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: alice" \
  -d '{"message": "How does it work?", "sessionId": "SESSION_ID_FROM_FIRST_RESPONSE"}'

# Third message - showing sophistication
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "x-user-id: alice" \
  -d '{"message": "Can you explain the Bell inequality violations?", "sessionId": "SESSION_ID"}'

# System detects higher level, upgrades to intermediate/advanced
# Next response will use more technical language!
```

## Key Features to Explore

✨ **Automatic Subject Detection** - No topic selection needed
✨ **Invisible Assessment** - Analyzes your messages to determine level
✨ **Adaptive Explanations** - Same concept, different sophistication
✨ **Socratic Mode** - Learn through guided questions
✨ **Real-time Streaming** - See responses as they're generated
✨ **Progress Tracking** - Track knowledge across all subjects

## Need Help?

- Check logs: Look at the terminal where you ran `npm run dev`
- Test health: `curl http://localhost:3000/api/health`
- Read full docs: `README.md`

Happy learning! 🚀
