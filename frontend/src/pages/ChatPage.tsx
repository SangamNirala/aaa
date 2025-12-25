import { useState } from 'react';
import { useChatStore } from '../stores/chatStore';
import { chatService } from '../services/chatService';
import toast from 'react-hot-toast';
import MessageBubble from '../components/chat/MessageBubble';
import ChatInput from '../components/chat/ChatInput';
import ChatHeader from '../components/chat/ChatHeader';

export default function ChatPage() {
  const { messages, currentSessionId, currentSubject, currentLevel, addMessage, setSession, updateSubject, updateLevel, isStreaming, setStreaming } = useChatStore();
  const [input, setInput] = useState('');

  const handleSend = async (message: string) => {
    if (!message.trim() || isStreaming) return;

    // Add user message
    addMessage({
      messageId: `temp-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    setInput('');
    setStreaming(true);

    try {
      const response = await chatService.sendMessage(message, currentSessionId || undefined);
      
      // Update session
      if (response.sessionId) {
        setSession(response.sessionId);
      }

      // Update subject
      if (response.subject) {
        updateSubject(response.subject);
      }

      // Update level
      if (response.assessment) {
        updateLevel({
          value: response.assessment.level,
          category: response.assessment.category,
        });
      }

      // Add AI response
      addMessage({
        messageId: response.messageId,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        subject: response.subject,
        assessment: response.assessment,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <ChatHeader 
        subject={currentSubject?.name} 
        level={currentLevel.category}
        levelValue={currentLevel.value}
      />
      
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-20">
            <h2 className="text-2xl font-bold mb-2">Welcome to AdaptiLearn</h2>
            <p className="mb-6">Ask me anything—I'll explain at your level.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => handleSend('What is quantum entanglement?')}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                What is quantum entanglement?
              </button>
              <button
                onClick={() => handleSend('How do I make sourdough bread?')}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                How do I make sourdough bread?
              </button>
              <button
                onClick={() => handleSend('Explain React hooks')}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Explain React hooks
              </button>
            </div>
          </div>
        )}
        
        {messages.map((message) => (
          <MessageBubble key={message.messageId} message={message} />
        ))}
        
        {isStreaming && (
          <div className="flex gap-2 items-center">
            <div className="typing-dot" style={{ animationDelay: '0ms' }}></div>
            <div className="typing-dot" style={{ animationDelay: '150ms' }}></div>
            <div className="typing-dot" style={{ animationDelay: '300ms' }}></div>
          </div>
        )}
      </div>
      
      <ChatInput 
        value={input}
        onChange={setInput}
        onSend={handleSend}
        disabled={isStreaming}
      />
    </div>
  );
}
