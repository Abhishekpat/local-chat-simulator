
import React from 'react';
import { Message } from '../types';

interface MessageItemProps {
  message: Message;
  isMe: boolean;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, isMe }) => {
  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex flex-col mb-4 ${isMe ? 'items-end' : 'items-start'}`}>
      <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center space-x-2 mb-1 px-1">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
            {isMe ? 'You' : message.sender}
          </span>
          <span className="text-[10px] text-gray-400 font-medium">{formattedTime}</span>
        </div>
        
        <div 
          className={`px-4 py-3 rounded-2xl shadow-sm break-words ${
            isMe 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
          }`}
        >
          <p className="text-sm sm:text-base whitespace-pre-wrap">{message.text}</p>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
