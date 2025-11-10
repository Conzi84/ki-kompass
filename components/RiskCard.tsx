import React from 'react';
import type { RiskLevel } from '../types';
import { TextWithGlossary } from './GlossaryTooltip';

interface RiskCardProps {
  title: string;
  icon: React.ReactNode;
  riskLevel: RiskLevel;
  summary: string;
  details: { label: string; value: string }[];
  onGlossaryTermClick?: (term: string | null) => void;
}

const riskColorMap: Record<RiskLevel, string> = {
  'Niedrig': 'bg-green-500',
  'Limitiert': 'bg-yellow-500',
  'Mittel': 'bg-yellow-500',
  'Hoch': 'bg-orange-500',
  'Inakzeptabel': 'bg-red-600',
  'Unbewertet': 'bg-gray-400',
};

const riskDotColorMap: Record<RiskLevel, string> = {
  'Niedrig': '[--dot-color:theme(colors.green.500)]',
  'Limitiert': '[--dot-color:theme(colors.yellow.500)]',
  'Mittel': '[--dot-color:theme(colors.yellow.500)]',
  'Hoch': '[--dot-color:theme(colors.orange.500)]',
  'Inakzeptabel': '[--dot-color:theme(colors.red.600)]',
  'Unbewertet': '[--dot-color:theme(colors.gray.400)]',
};

export const RiskCard: React.FC<RiskCardProps> = ({ title, icon, riskLevel, summary, details, onGlossaryTermClick }) => {
  const bgColor = riskColorMap[riskLevel] || 'bg-gray-400';
  const dotColor = riskDotColorMap[riskLevel] || '[--dot-color:theme(colors.gray.400)]';

  return (
    <div className="bg-white/30 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-xl shadow-lg">
      <div className={`p-4 ${dotColor} bg-[radial-gradient(var(--dot-color)_1px,transparent_1px)] [background-size:16px_16px] overflow-hidden rounded-t-xl`}>
          <div className="flex items-center gap-3 bg-white/80 dark:bg-black/80 backdrop-blur-sm p-3 rounded-lg">
            <div className="text-[#00e0c6]">{icon}</div>
            <h3 className="font-ibm-plex-mono text-xl">{title}</h3>
          </div>
      </div>
      <div className="p-6 relative">
        <div className="flex items-center gap-4 mb-4">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold ${bgColor} text-white`}>
            <span className={`relative flex h-3 w-3`}>
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${bgColor} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${bgColor} border-2 border-white/50`}></span>
            </span>
            {riskLevel}
          </div>
          <p className="text-gray-600 dark:text-gray-300 flex-1">
            <TextWithGlossary text={summary} onGlossaryTermClick={onGlossaryTermClick} />
          </p>
        </div>
        
        <div className="border-t border-black/10 dark:border-white/10 pt-4 space-y-4">
          {details.map((detail, index) => (
            <div key={index}>
              <h4 className="font-bold text-sm text-gray-500 dark:text-gray-400">{detail.label}</h4>
              <div className="mt-1 text-base">
                <TextWithGlossary text={detail.value} onGlossaryTermClick={onGlossaryTermClick} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};