import { Message } from '../../types';
import ReactMarkdown from 'react-markdown';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`message-bubble ${isUser ? 'message-user' : 'message-ai'}`}>
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <ReactMarkdown className="prose prose-sm max-w-none">
            {message.content}
          </ReactMarkdown>
        )}
        
        {message.subject && !isUser && (
          <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
            {message.subject.name} • {message.assessment?.category}
          </div>
        )}
      </div>
    </div>
  );
}
