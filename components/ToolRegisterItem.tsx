
import React from 'react';
import type { AITool, RiskLevel } from '../types';
import { Shield, Scale, Network, FileText } from 'lucide-react';

interface ToolRegisterItemProps {
  tool: AITool;
  onSelect: (tool: AITool) => void;
  onViewReport: (tool: AITool) => void;
}

const riskColorMap: Record<RiskLevel, string> = {
  'Niedrig': 'bg-green-500',
  'Limitiert': 'bg-yellow-500',
  'Mittel': 'bg-yellow-500',
  'Hoch': 'bg-orange-500',
  'Inakzeptabel': 'bg-red-600',
  'Unbewertet': 'bg-gray-400',
};

export const ToolRegisterItem: React.FC<ToolRegisterItemProps> = ({ tool, onSelect, onViewReport }) => {
  const dsgvoColor = riskColorMap[tool.analysis.dsgvoRisk.level];
  const aiActColor = riskColorMap[tool.analysis.aiActRisk.level];
  const ismsColor = riskColorMap[tool.analysis.ismsRisk.level];

  const handleReportClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent onSelect from firing
    onViewReport(tool);
  };

  return (
    <div
      onClick={() => onSelect(tool)}
      className="bg-white/30 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-lg p-4 flex items-center justify-between cursor-pointer hover:bg-white/50 dark:hover:bg-black/30 transition-colors shadow-md"
    >
      <div className="flex-1 min-w-0">
        <h3 className="font-ibm-plex-mono text-lg font-bold truncate">{tool.name}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Bewertet am: {new Date(tool.createdAt).toLocaleDateString('de-DE')}
        </p>
      </div>
      <div className="flex items-center gap-3 sm:gap-4 ml-4">
        <div className="hidden sm:flex items-center gap-2" title={`DSGVO: ${tool.analysis.dsgvoRisk.level}`}>
            <Shield size={16} className="text-gray-500 dark:text-gray-400" />
            <div className={`w-3 h-3 rounded-full ${dsgvoColor}`}></div>
        </div>
        <div className="hidden sm:flex items-center gap-2" title={`AI Act: ${tool.analysis.aiActRisk.level}`}>
            <Scale size={16} className="text-gray-500 dark:text-gray-400" />
            <div className={`w-3 h-3 rounded-full ${aiActColor}`}></div>
        </div>
        <div className="hidden sm:flex items-center gap-2" title={`ISMS: ${tool.analysis.ismsRisk.level}`}>
            <Network size={16} className="text-gray-500 dark:text-gray-400" />
            <div className={`w-3 h-3 rounded-full ${ismsColor}`}></div>
        </div>
        <button
          onClick={handleReportClick}
          className="flex items-center gap-2 px-3 py-1.5 bg-black/10 dark:bg-white/10 rounded-md text-sm font-bold hover:bg-opacity-80 transition-colors"
          title="Bericht anzeigen"
        >
          <FileText size={14} />
          <span className="hidden md:inline">Bericht</span>
        </button>
      </div>
    </div>
  );
};
