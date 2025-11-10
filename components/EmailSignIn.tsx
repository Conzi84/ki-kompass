import React, { useState } from 'react';
import { Compass, Mail } from 'lucide-react';

interface EmailSignInProps {
  onSignInSuccess: () => void;
}

export const EmailSignIn: React.FC<EmailSignInProps> = ({ onSignInSuccess }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Bitte geben Sie eine gültige E-Mail-Adresse ein.');
      return;
    }

    setIsLoading(true);

    // Simulate a network request
    setTimeout(() => {
      setIsLoading(false);
      onSignInSuccess();
    }, 1000);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md mx-auto text-center">
        <div className="bg-white/30 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-xl shadow-2xl p-8">
            <div className="flex items-center justify-center gap-4 mb-4">
                <Compass className="w-10 h-10 text-[#00e0c6]" />
                <h1 className="text-3xl font-ibm-plex-mono tracking-wider">
                KI & DSGVO Kompass
                </h1>
            </div>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Erhalten Sie exklusiven Zugang zur Beta und Updates. Tragen Sie sich jetzt in die Mailingliste ein.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ihre.email@firma.de"
                className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-black/20 border border-black/20 dark:border-white/20 rounded-lg focus:ring-2 focus:ring-[#00e0c6] focus:outline-none transition-colors"
                required
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-red-500 text-sm text-left">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#00e0c6] text-black font-bold py-3 px-6 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Beitreten...' : 'Zugang anfordern'}
            </button>
          </form>
           <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
               Wir respektieren Ihre Privatsphäre. Kein Spam.
            </p>
        </div>
      </div>
    </div>
  );
};
