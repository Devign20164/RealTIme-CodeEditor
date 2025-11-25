import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Generate a random user for demo purposes
    const names = [
      'Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson',
      'Emma Brown', 'Frank Miller', 'Grace Taylor', 'Henry Anderson'
    ];
    
    const avatars = [
      'AJ', 'BS', 'CD', 'DW', 'EB', 'FM', 'GT', 'HA'
    ];

    const randomIndex = Math.floor(Math.random() * names.length);
    
    const mockUser = {
      id: uuidv4(),
      name: names[randomIndex],
      avatar: avatars[randomIndex],
      email: `${names[randomIndex].toLowerCase().replace(' ', '.')}@example.com`
    };

    setTimeout(() => {
      setUser(mockUser);
      setLoading(false);
    }, 1000);
  }, []);

  const login = async (credentials) => {
    // Mock login implementation
    setLoading(true);
    setTimeout(() => {
      setUser({
        id: uuidv4(),
        name: credentials.name || 'Anonymous User',
        avatar: credentials.name ? credentials.name.split(' ').map(n => n[0]).join('') : 'AU',
        email: credentials.email
      });
      setLoading(false);
    }, 1000);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};