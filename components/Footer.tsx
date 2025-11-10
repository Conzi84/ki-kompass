import React from 'react';
import { Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 py-4 text-center text-xs text-gray-500 dark:text-gray-400 max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
            <Info size={16} className="flex-shrink-0" />
            <p>
                Haftungsausschluss: Die hier dargestellten Ergebnisse sind eine regelbasierte Ersteinschätzung und ersetzen keine professionelle Rechts- oder Sicherheitsberatung.
            </p>
        </div>
    </footer>
  );
};
