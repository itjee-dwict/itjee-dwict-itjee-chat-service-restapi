import React from 'react';
import { useTheme } from '@/hooks/useTheme';

const Footer = () => {
  const { theme } = useTheme();
  return (
    <footer
      className={`w-full py-4 text-center text-xs select-none transition-colors duration-300
        ${theme === 'dark' ? 'bg-gray-900 text-gray-500' : 'bg-gray-50 text-gray-400'}`}
    >
      © 2025 ITJEE Chat Service. All rights reserved.
    </footer>
  );
};

export default Footer;
