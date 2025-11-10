import React, { useState, useEffect } from 'react';
import { Shield, Scale, Network, ListChecks, BotMessageSquare, HelpCircle, ExternalLink } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RiskWizard } from './components/RiskWizard';
import { RiskCard } from './components/RiskCard';
import { ToolRegisterItem } from './components/ToolRegisterItem';
import { ToolDetailModal } from './components/ToolDetailModal';
import { EmailSignIn } from './components/EmailSignIn';
import { analyzeAIToolHybrid as analyzeAITool, generateMarkdownReport } from './services/hybridAnalysisService';
import { TABS, INITIAL_TOOL_STATE } from './constants';
import { GLOSSARY, type GlossaryTerm } from './constants/glossary';
import type { Tab, AITool, WizardAnswers, Theme } from './types';

const App: React.FC = () => {
  // To re-enable the sign-in form, change the initial state below back to `false`.
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [tools, setTools] = useState<AITool[]>([]);
  const [currentTool, setCurrentTool] = useState<AITool | null>(null);
  const [selectedToolForDetail, setSelectedToolForDetail] = useState<AITool | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('KI-Register');
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const savedTheme = window.localStorage.getItem('theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            return savedTheme;
        }
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
    }
    return 'light';
  });

  useEffect(() => {
    // Check for sign-in status first
    if (localStorage.getItem('userHasSignedIn') === 'true') {
      setIsSignedIn(true);
    }

    const root = window.document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        root.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  useEffect(() => {
    if (!isSignedIn) return; // Don't load tools if not signed in
    try {
      const storedTools = localStorage.getItem('ai-tools-register');
      if (storedTools) {
        const parsedTools: AITool[] = JSON.parse(storedTools);
        const sortedTools = parsedTools.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTools(sortedTools);
        if (sortedTools.length > 0) {
            setCurrentTool(sortedTools[0]);
            setActiveTab('DSGVO-Check');
        }
      }
    } catch (e) {
      console.error("Failed to load tools from localStorage", e);
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (!isSignedIn) return;
    try {
      localStorage.setItem('ai-tools-register', JSON.stringify(tools));
    } catch (e) {
      console.error("Failed to save tools to localStorage", e);
    }
  }, [tools, isSignedIn]);

  const handleThemeToggle = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleSignInSuccess = () => {
    localStorage.setItem('userHasSignedIn', 'true');
    setIsSignedIn(true);
  };

  const handleWizardSubmit = async (answers: WizardAnswers) => {
    setIsWizardOpen(false);
    setIsLoading(true);
    setError(null);
    
    setCurrentTool({
        id: `temp-${Date.now()}`,
        name: answers.toolName,
        answers: answers,
        ...INITIAL_TOOL_STATE,
        report: "Analyse wird erstellt...",
        createdAt: new Date().toISOString(),
    });
    setActiveTab('DSGVO-Check');

    try {
      const analysisResult = await analyzeAITool(answers);
      if (!analysisResult) {
        throw new Error("Die KI-Analyse hat kein Ergebnis zurückgeliefert.");
      }
      
      const markdownReport = generateMarkdownReport(answers, analysisResult);

      const newTool: AITool = {
        id: crypto.randomUUID(),
        name: answers.toolName,
        answers: answers,
        analysis: analysisResult,
        report: markdownReport,
        createdAt: new Date().toISOString(),
      };

      setTools(prevTools => [newTool, ...prevTools]);
      setCurrentTool(newTool);
      
    } catch (e: any) {
      setError(e.message || 'Ein unbekannter Fehler ist aufgetreten.');
      setCurrentTool(tools.length > 0 ? tools[0] : null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTool = (tool: AITool) => {
    setCurrentTool(tool);
    setActiveTab('DSGVO-Check');
    setActiveGlossaryTerm(null); // Reset aktiven Glossar-Begriff
  };
  
  const handleOpenDetailModal = (tool: AITool) => {
    setSelectedToolForDetail(tool);
    setIsDetailModalOpen(true);
  };
  
  const renderCurrentToolAnalysis = () => {
    if (isLoading && currentTool?.report === "Analyse wird erstellt...") {
      return (
        <div className="text-center p-8">
            <p>Analysiere {currentTool?.name}... Bitte haben Sie einen Moment Geduld.</p>
        </div>
      );
    }

    if (!currentTool) {
        return (
            <div className="text-center p-8 bg-white/20 dark:bg-black/10 rounded-lg">
                <BotMessageSquare size={48} className="mx-auto text-[#00e0c6]" />
                <h3 className="mt-4 text-xl font-bold">Willkommen beim KI & DSGVO Kompass</h3>
                <p className="mt-2 text-gray-600 dark:text-gray-300">
                    Starten Sie, indem Sie ein neues KI-Tool bewerten, oder wählen Sie ein vorhandenes Tool aus dem Register aus.
                </p>
            </div>
        );
    }

    const { dsgvoRisk, aiActRisk, ismsRisk } = currentTool.analysis;

    switch (activeTab) {
      case 'DSGVO-Check':
        return <RiskCard 
                  title="DSGVO-Risiko" 
                  icon={<Shield size={24} />} 
                  riskLevel={dsgvoRisk.level}
                  summary={dsgvoRisk.summary}
                  details={[
                      { label: "Zweck & Datenarten", value: dsgvoRisk.details.zweck },
                      { label: "Mögliche Rechtsgrundlage", value: dsgvoRisk.details.rechtsgrundlage },
                      { label: "Rolle (Verantwortlicher/AV)", value: dsgvoRisk.details.verantwortlicher }
                  ]}
                  onGlossaryTermClick={setActiveGlossaryTerm}
                />;
      case 'KI-Risikostufe':
        return <RiskCard 
                  title="Risikostufe (EU AI Act)" 
                  icon={<Scale size={24} />} 
                  riskLevel={aiActRisk.level}
                  summary={aiActRisk.summary}
                  details={[
                      { label: "Begründung nach EU AI Act", value: aiActRisk.details }
                  ]}
                  onGlossaryTermClick={setActiveGlossaryTerm}
                />;
      case 'ISMS-Status':
        return <RiskCard 
                  title="ISMS-Kontrollbedarf" 
                  icon={<Network size={24} />} 
                  riskLevel={ismsRisk.level}
                  summary={ismsRisk.summary}
                  details={[
                      { label: "Relevante ISO 27001 Controls", value: ismsRisk.details.controls },
                      { label: "NIS2-Relevanz", value: ismsRisk.details.nis2 }
                  ]}
                  onGlossaryTermClick={setActiveGlossaryTerm}
                />;
      default:
        return null;
    }
  };

  if (!isSignedIn) {
    return (
        <div className="min-h-screen bg-[#f0f2f5] dark:bg-[#161b2e] text-[#1c2438] dark:text-[#f8f9fa] font-sans transition-colors duration-300">
             <div 
                className="absolute top-0 left-0 w-full h-full bg-grid-black/[0.05] dark:bg-grid-white/[0.05] z-0"
                style={{
                maskImage: 'radial-gradient(ellipse at center, transparent 20%, black)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 20%, black)'
                }}
            ></div>
            <main className="relative z-10">
                <EmailSignIn onSignInSuccess={handleSignInSuccess} />
            </main>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f2f5] dark:bg-[#161b2e] text-[#1c2438] dark:text-[#f8f9fa] font-sans transition-colors duration-300">
      <div 
        className="absolute top-0 left-0 w-full h-full bg-grid-black/[0.05] dark:bg-grid-white/[0.05] z-0"
        style={{
          maskImage: 'radial-gradient(ellipse at center, transparent 20%, black)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 20%, black)'
        }}
      ></div>

      <main className="relative z-10 max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <Header isLoading={isLoading} theme={theme} onThemeToggle={handleThemeToggle} />
        
        {error && (
            <div className="my-6 p-4 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded-lg text-center">
                <p><strong>Fehler:</strong> {error}</p>
            </div>
        )}

        <div className="mt-8 text-center">
            <button
                onClick={() => setIsWizardOpen(true)}
                className="bg-[#00e0c6] text-black font-bold py-3 px-6 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-200"
            >
                Neues KI-Tool bewerten
            </button>
        </div>

        <div className="mt-10">
          <div className="border-b border-black/10 dark:border-white/10 mb-6 flex justify-center flex-wrap">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setActiveGlossaryTerm(null); // Reset aktiven Glossar-Begriff beim Tab-Wechsel
                }}
                className={`px-4 py-2 text-sm font-bold transition-colors ${activeTab === tab ? 'text-[#00e0c6] border-b-2 border-[#00e0c6]' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div>
            {activeTab === 'KI-Register' ? (
              <div className="space-y-4">
                {tools.length > 0 ? (
                    tools.map(tool => <ToolRegisterItem 
                      key={tool.id} 
                      tool={tool} 
                      onSelect={handleSelectTool} 
                      onViewReport={handleOpenDetailModal}
                    />)
                ) : (
                    <div className="text-center p-8 bg-white/20 dark:bg-black/10 rounded-lg">
                       <ListChecks size={48} className="mx-auto text-[#00e0c6]" />
                        <h3 className="mt-4 text-xl font-bold">Das KI-Register ist leer</h3>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">
                           Bewerten Sie Ihr erstes KI-Tool, um es hier anzuzeigen.
                        </p>
                    </div>
                )}
              </div>
            ) : (
                <div className="space-y-6">
                    {renderCurrentToolAnalysis()}
                    {currentTool && currentTool.analysis.recommendedActions.length > 0 && (
                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                           {/* Linke Spalte: Empfohlene Maßnahmen */}
                           <div className="bg-white/30 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-xl shadow-lg p-6">
                               <h3 className="font-ibm-plex-mono text-xl mb-4">Empfohlene Maßnahmen</h3>
                               <ul className="list-disc list-inside space-y-2">
                                   {currentTool.analysis.recommendedActions.map((action, index) => (
                                       <li key={index} className="text-sm">{action}</li>
                                   ))}
                               </ul>
                           </div>
                           
                           {/* Rechte Spalte: Glossar-Erklärungen */}
                           <div className="bg-white/30 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-xl shadow-lg p-6">
                               <h3 className="font-ibm-plex-mono text-xl mb-4">Glossar-Erklärung</h3>
                               {activeGlossaryTerm && GLOSSARY[activeGlossaryTerm] ? (
                                   <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                                       <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
                                           <div className="flex items-start justify-between gap-2 mb-2">
                                               <h4 className="font-bold text-base text-[#00e0c6]">{GLOSSARY[activeGlossaryTerm].term}</h4>
                                               <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">
                                                   {GLOSSARY[activeGlossaryTerm].category}
                                               </span>
                                           </div>
                                           <p className="text-gray-700 dark:text-gray-300 mb-3 text-sm">
                                               {GLOSSARY[activeGlossaryTerm].definition}
                                           </p>
                                           {GLOSSARY[activeGlossaryTerm].examples && GLOSSARY[activeGlossaryTerm].examples!.length > 0 && (
                                               <div className="mb-3">
                                                   <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                                                       Beispiele:
                                                   </p>
                                                   <ul className="text-xs text-gray-600 dark:text-gray-400 list-disc list-inside space-y-0.5">
                                                       {GLOSSARY[activeGlossaryTerm].examples!.map((example, idx) => (
                                                           <li key={idx}>{example}</li>
                                                       ))}
                                                   </ul>
                                               </div>
                                           )}
                                           {GLOSSARY[activeGlossaryTerm].link && (
                                               <a
                                                   href={GLOSSARY[activeGlossaryTerm].link}
                                                   target="_blank"
                                                   rel="noopener noreferrer"
                                                   className="inline-flex items-center gap-1 text-xs text-[#00e0c6] hover:text-[#00b8a3] transition-colors"
                                               >
                                                   Gesetzestext anzeigen
                                                   <ExternalLink size={12} />
                                               </a>
                                           )}
                                       </div>
                                   </div>
                               ) : (
                                   <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                                       <HelpCircle size={48} className="mx-auto mb-4 opacity-50" />
                                       <p className="text-sm">
                                           Klicken Sie auf ein <HelpCircle size={14} className="inline mx-1" /> Symbol im Text, um die Erklärung hier anzuzeigen.
                                       </p>
                                   </div>
                               )}
                           </div>
                       </div>
                    )}
                </div>
            )}
          </div>
        </div>

        <Footer />
      </main>

      <RiskWizard 
        isOpen={isWizardOpen} 
        onClose={() => setIsWizardOpen(false)} 
        onSubmit={handleWizardSubmit} 
      />
      <ToolDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        tool={selectedToolForDetail}
      />
    </div>
  );
};

export default App;