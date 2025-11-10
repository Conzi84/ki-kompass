// FIX: Add full content for ToolDetailModal.tsx to implement the detail view modal.
import React from 'react';
import type { AITool } from '../types';
import { X, Download } from 'lucide-react';

interface ToolDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  tool: AITool | null;
}

export const ToolDetailModal: React.FC<ToolDetailModalProps> = ({ isOpen, onClose, tool }) => {
  if (!isOpen || !tool) return null;

  const handleDownload = () => {
    const blob = new Blob([tool.report], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeToolName = tool.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `KI-Kompass-Report_${safeToolName}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#f8f9fa] dark:bg-[#1c2438] border border-white/20 dark:border-white/10 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 sm:p-6 flex items-center justify-between border-b border-black/10 dark:border-white/10">
          <div>
            <h2 className="font-ibm-plex-mono text-xl sm:text-2xl">{tool.name}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Ergebnisbericht</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-1.5 bg-black/10 dark:bg-white/10 rounded-md text-sm font-bold hover:bg-opacity-80 transition-colors"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
              <X size={20} />
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 overflow-y-auto flex-1">
            <pre className="whitespace-pre-wrap bg-white/50 dark:bg-black/20 p-4 rounded-md text-sm font-mono leading-relaxed">
              {tool.report}
            </pre>
        </main>
      </div>
    </div>
  );
};
