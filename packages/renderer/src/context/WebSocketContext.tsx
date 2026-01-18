import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface Message {
  id: string;
  sender: string;
  senderID: string;
  content: string;
  timestamp: number;
}

interface WebSocketContextType {
  messages: Message[];
  sendMessage: (content: string, recipientID: string) => void;
  connected: boolean;
  currentUserID: string;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

const WS_URL = 'ws://localhost:8080';

export function WebSocketProvider({ children, userID, userName }: { children: React.ReactNode; userID: string; userName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [connected, setConnected] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    if (!userID) return;

    const socket = new WebSocket(WS_URL);

    socket.onopen = () => {
      setConnected(true);
      socket.send(JSON.stringify({ type: 'auth', userID, userName }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data.payload]);
      }
    };

    socket.onerror = () => setConnected(false);
    socket.onclose = () => setConnected(false);

    setWs(socket);

    return () => socket.close();
  }, [userID, userName]);

  const sendMessage = useCallback((content: string, recipientID: string) => {
    if (ws && connected) {
      ws.send(
        JSON.stringify({
          type: 'message',
          payload: { content, recipientID, senderID: userID, sender: userName },
        })
      );
    }
  }, [ws, connected, userID, userName]);

  return (
    <WebSocketContext.Provider value={{ messages, sendMessage, connected, currentUserID: userID }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}