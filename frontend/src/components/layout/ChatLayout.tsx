import React from 'react';
import { ThemeProvider } from '../../contexts/ThemeContext';

interface ChatLayoutProps {
  children: React.ReactNode;
}

const ChatLayout: React.FC<ChatLayoutProps> = ({ children }) => (
  <ThemeProvider>
    <div className="min-h-screen flex flex-row bg-gray-50 dark:bg-gray-900 w-screen h-screen">
      {children}
    </div>
  </ThemeProvider>
);

export default ChatLayout;
