import React from 'react';
import { Compass, Dna, Sun, Moon } from 'lucide-react';
import type { Theme } from '../types';

interface HeaderProps {
  isLoading: boolean;
  theme: Theme;
  onThemeToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isLoading, theme, onThemeToggle }) => {
  return (
    <header className="relative text-center pt-2">
      <div className="flex items-center justify-center gap-4">
        <Compass className="w-10 h-10 text-[#00e0c6]" style={{ animation: 'spin 20s linear infinite' }} />
        <h1 className="text-3xl sm:text-4xl font-ibm-plex-mono tracking-wider">
          KI & DSGVO Kompass
        </h1>
        {isLoading && <Dna className="w-6 h-6 text-[#00e0c6] animate-spin" />}
      </div>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
        Schnellcheck für KI-Risikoklassen, DSGVO & ISMS-Pflichten.
      </p>
      <button 
        onClick={onThemeToggle}
        className="absolute top-0 right-0 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
        aria-label="Toggle theme"
      >
        {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
      </button>
    </header>
  );
};