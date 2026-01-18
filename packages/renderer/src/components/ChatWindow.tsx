import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import '../styles/ChatWindow.css';

interface ChatWindowProps {
  friendID: string;
  friendName: string;
}

function ChatWindow({ friendID, friendName }: ChatWindowProps) {
  const { messages, sendMessage, connected } = useWebSocket();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredMessages = messages.filter(
    (msg) => (msg.senderID === friendID) || (msg.sender === friendName)
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [filteredMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && connected) {
      sendMessage(inputValue, friendID);
      setInputValue('');
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h2>💬 {friendName}</h2>
        <div className={`status-indicator ${connected ? 'connected' : 'disconnected'}`} />
      </div>

      <div className="messages-container">
        {filteredMessages.length === 0 ? (
          <div className="empty-state">
            <p>✨ Start a conversation! ✨</p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${msg.senderID === friendID ? 'received' : 'sent'}`}
            >
              <div className="message-content">
                <p>{msg.content}</p>
              </div>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message... 💭"
          disabled={!connected}
          className="chat-input"
        />
        <button type="submit" disabled={!connected || !inputValue.trim()} className="send-button">
          ✈️
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;