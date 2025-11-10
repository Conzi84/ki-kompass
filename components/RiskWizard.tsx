import React, { useState, useEffect } from 'react';
import { WIZARD_QUESTIONS, type WizardQuestion } from '../constants';
import type { WizardAnswers } from '../types';
import { HelpCircle } from 'lucide-react';

interface RiskWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (answers: WizardAnswers) => void;
}

export const RiskWizard: React.FC<RiskWizardProps> = ({ isOpen, onClose, onSubmit }) => {
  const [toolName, setToolName] = useState('');
  const [answers, setAnswers] = useState<boolean[]>(Array(WIZARD_QUESTIONS.length).fill(false));
  const [activeExplanationIndex, setActiveExplanationIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setToolName('');
      setAnswers(Array(WIZARD_QUESTIONS.length).fill(false));
      setActiveExplanationIndex(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAnswerChange = (index: number, value: boolean) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const toggleExplanation = (index: number) => {
    if (activeExplanationIndex === index) {
      setActiveExplanationIndex(null);
    } else {
      setActiveExplanationIndex(index);
    }
  };

  // Aktive Frage-Objekt für Erklärungs-Panel
  const activeQuestion: WizardQuestion | null = activeExplanationIndex !== null
    ? (typeof WIZARD_QUESTIONS[activeExplanationIndex] === 'string'
        ? { question: WIZARD_QUESTIONS[activeExplanationIndex] as string, explanation: undefined, examples: [], helpText: undefined, category: 'GENERAL' }
        : WIZARD_QUESTIONS[activeExplanationIndex] as WizardQuestion)
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (toolName.trim()) {
      onSubmit({ toolName, questions: answers });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#f8f9fa] dark:bg-[#1c2438] border border-white/20 dark:border-white/10 rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 border-b border-black/10 dark:border-white/10 flex-shrink-0">
            <h2 className="font-ibm-plex-mono text-2xl">Neues KI-Tool bewerten</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Beantworten Sie die folgenden Fragen, um eine Risikoanalyse zu erstellen.</p>
          </div>
          
          {/* 2-Spalten-Layout: Fragen links, Erklärungen rechts */}
          <div className="flex-1 flex overflow-hidden">
            {/* Linke Spalte: Fragen-Liste */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <label htmlFor="toolName" className="block text-sm font-bold mb-2">Name des KI-Tools / Systems</label>
                <input
                  id="toolName"
                  type="text"
                  value={toolName}
                  onChange={e => setToolName(e.target.value)}
                  placeholder="z.B. ChatGPT Business, Midjourney"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/20 border border-black/20 dark:border-white/20 rounded-md focus:ring-2 focus:ring-[#00e0c6] focus:outline-none"
                  required
                />
              </div>
              
              <div className="space-y-4">
                {WIZARD_QUESTIONS.map((question, index) => {
                  const questionObj: WizardQuestion = typeof question === 'string' 
                    ? { question, explanation: undefined, examples: [], helpText: undefined, category: 'GENERAL' }
                    : question;
                  
                  const isActive = activeExplanationIndex === index;

                  return (
                    <div 
                      key={index} 
                      className={`p-4 bg-black/5 dark:bg-white/5 rounded-lg border transition-colors ${
                        isActive 
                          ? 'border-[#00e0c6] dark:border-[#00e0c6] bg-blue-50/50 dark:bg-blue-900/10' 
                          : 'border-black/10 dark:border-white/10'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <p className="font-medium flex-1">{questionObj.question}</p>
                        {questionObj.explanation && (
                          <button
                            type="button"
                            onClick={() => toggleExplanation(index)}
                            className={`text-sm flex-shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#00b8a3]'
                                : 'text-[#00e0c6] hover:text-[#00b8a3]'
                            }`}
                            aria-label="Erklärung anzeigen"
                          >
                            <HelpCircle size={16} />
                          </button>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 mt-3">
                        <button 
                          type="button" 
                          onClick={() => handleAnswerChange(index, true)} 
                          className={`px-4 py-1.5 rounded-md text-sm transition-colors font-medium ${
                            answers[index] === true 
                              ? 'bg-red-500 text-white shadow-md' 
                              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                          }`}
                        >
                          Ja
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleAnswerChange(index, false)} 
                          className={`px-4 py-1.5 rounded-md text-sm transition-colors font-medium ${
                            answers[index] === false 
                              ? 'bg-green-500 text-white shadow-md' 
                              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                          }`}
                        >
                          Nein
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rechte Spalte: Erklärungs-Panel */}
            <div className="w-80 border-l border-black/10 dark:border-white/10 bg-white/30 dark:bg-black/10 flex-shrink-0 overflow-y-auto">
              {activeQuestion && activeQuestion.explanation ? (
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold mb-2 text-blue-900 dark:text-blue-200 flex items-center gap-2">
                      💡 Was bedeutet das?
                    </h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                      {activeQuestion.explanation}
                    </p>
                  </div>
                  
                  {activeQuestion.examples && activeQuestion.examples.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        Beispiele:
                      </p>
                      <ul className="text-xs text-gray-600 dark:text-gray-400 list-disc list-inside space-y-1">
                        {activeQuestion.examples.map((example, i) => (
                          <li key={i}>{example}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {activeQuestion.helpText && (
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded text-xs text-blue-800 dark:text-blue-200">
                      {activeQuestion.helpText}
                    </div>
                  )}
                  
                  {activeQuestion.category && (
                    <div className="pt-2 border-t border-black/10 dark:border-white/10">
                      <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                        Kategorie: {activeQuestion.category}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                  <HelpCircle size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-sm">
                    Klicken Sie auf das <HelpCircle size={14} className="inline mx-1" /> Symbol bei einer Frage, um die Erklärung hier anzuzeigen.
                  </p>
                </div>
              )}
            </div>
          </div>
          
          <div className="p-6 bg-black/5 dark:bg-white/5 border-t border-black/10 dark:border-white/10 flex justify-end space-x-4 flex-shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md text-sm font-bold hover:bg-opacity-80 transition-colors">Abbrechen</button>
            <button type="submit" className="px-4 py-2 bg-[#00e0c6] text-black rounded-md text-sm font-bold hover:bg-opacity-80 transition-colors">Analyse starten</button>
          </div>
        </form>
      </div>
    </div>
  );
};