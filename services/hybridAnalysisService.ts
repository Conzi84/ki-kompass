/**
 * Hybrid Analysis Service - Regelbasierte KI-Tool-Analyse
 * 
 * Hauptorchestrator für die regelbasierte Risikobewertung.
 * Ersetzt die Gemini-API-basierte Lösung durch deterministische Rule Engines.
 * 
 * Stand: 08. November 2025
 */

import type { WizardAnswers, RiskAnalysisResult } from '../types';
import { 
  parseAnswersToFlags, 
  calculateRiskFactors,
  type AnalysisContext 
} from './types/ruleTypes';
import { evaluateDsgvoRisk } from './ruleEngines/dsgvoRules';
import { evaluateAiActRisk } from './ruleEngines/aiActRules';
import { evaluateIsmsRisk } from './ruleEngines/ismsRules';
import { generateRecommendations } from './ruleEngines/recommendationRules';
import { generateMarkdownReport } from './geminiService';
import { DecisionTrace } from './trace';

/**
 * HAUPTFUNKTION: Analysiert KI-Tool regelbasiert
 * 
 * @param answers - Antworten aus dem Wizard
 * @param enableTrace - Optional: Aktiviert Decision Trace für Audit (Standard: false)
 * @returns RiskAnalysisResult - Vollständige Risikobewertung
 */
export async function analyzeAIToolHybrid(
  answers: WizardAnswers,
  enableTrace: boolean = false
): Promise<RiskAnalysisResult> {
  // Schritt 1: Trace initialisieren (optional, standardmäßig deaktiviert für Performance)
  const trace = new DecisionTrace(enableTrace);
  
  // Schritt 2: Fragen parsen (Helper-Funktion aus ruleTypes.ts)
  const flags = parseAnswersToFlags(answers.questions);
  
  // Schritt 3: Risikofaktoren berechnen (Helper-Funktion aus ruleTypes.ts)
  const factors = calculateRiskFactors(flags);
  
  // Schritt 4: Analyse-Kontext erstellen
  const context: AnalysisContext = {
    toolName: answers.toolName,
    flags,
    factors
  };
  
  // Schritt 5: Regel-Engines aufrufen (mit Trace)
  const dsgvoRisk = evaluateDsgvoRisk(context, trace);
  const aiActRisk = evaluateAiActRisk(context, trace);
  const ismsRisk = evaluateIsmsRisk(context, trace);
  
  // Schritt 6: Empfehlungen generieren
  const recommendedActions = generateRecommendations(
    context, 
    dsgvoRisk, 
    aiActRisk, 
    ismsRisk
  );
  
  // Schritt 7: Ergebnis zurückgeben (mit optionalem Trace)
  return {
    dsgvoRisk,
    aiActRisk,
    ismsRisk,
    recommendedActions,
    trace: enableTrace ? trace.toJSON() : undefined
  };
}

/**
 * Markdown-Report-Generator
 * 
 * Exportiert die Funktion aus geminiService.ts für Kompatibilität
 */
export { generateMarkdownReport };

