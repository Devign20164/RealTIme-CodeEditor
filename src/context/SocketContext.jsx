import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // In a real implementation, this would connect to your WebSocket server
    // For demo purposes, we'll create a mock socket with similar API
    const mockSocket = {
      emit: (event, data) => {
        console.log('Socket emit:', event, data);
        // Simulate server responses
        setTimeout(() => {
          if (event === 'join-room') {
            mockSocket.trigger('users-list', [
              { id: '1', name: 'Alice Johnson', avatar: 'AJ' },
              { id: '2', name: 'Bob Smith', avatar: 'BS' }
            ]);
          }
        }, 500);
      },
      on: (event, callback) => {
        mockSocket.listeners = mockSocket.listeners || {};
        mockSocket.listeners[event] = callback;
      },
      off: (event) => {
        if (mockSocket.listeners) {
          delete mockSocket.listeners[event];
        }
      },
      trigger: (event, data) => {
        if (mockSocket.listeners && mockSocket.listeners[event]) {
          mockSocket.listeners[event](data);
        }
      }
    };

    setSocket(mockSocket);
    setConnected(true);

    // Simulate connection events
    setTimeout(() => {
      if (mockSocket.listeners && mockSocket.listeners['user-joined']) {
        mockSocket.listeners['user-joined']({
          id: '3',
          name: 'Carol Davis',
          avatar: 'CD'
        });
      }
    }, 2000);

    return () => {
      setSocket(null);
      setConnected(false);
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};