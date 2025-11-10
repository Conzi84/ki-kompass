export type Tab = 'KI-Register' | 'DSGVO-Check' | 'KI-Risikostufe' | 'ISMS-Status';

export type RiskLevel = 'Niedrig' | 'Limitiert' | 'Mittel' | 'Hoch' | 'Inakzeptabel' | 'Unbewertet';

export type Theme = 'light' | 'dark';

export interface WizardAnswers {
  toolName: string;
  questions: boolean[];
}

export interface DsgvoRiskDetails {
  zweck: string;
  rechtsgrundlage: string;
  verantwortlicher: string;
}

export interface DsgvoRisk {
  level: RiskLevel;
  summary: string;
  details: DsgvoRiskDetails;
}

export interface AiActRisk {
  level: RiskLevel;
  summary: string;
  details: string;
}

export interface IsmsRiskDetails {
    controls: string;
    nis2: string;
}

export interface IsmsRisk {
  level: RiskLevel;
  summary:string;
  details: IsmsRiskDetails;
}


import type { TraceStep } from './services/trace';

export interface RiskAnalysisResult {
  dsgvoRisk: DsgvoRisk;
  aiActRisk: AiActRisk;
  ismsRisk: IsmsRisk;
  recommendedActions: string[];
  trace?: TraceStep[]; // Optional: Entscheidungs-Trace für Auditoren
}

export interface AITool {
  id: string;
  name: string;
  answers: WizardAnswers;
  analysis: RiskAnalysisResult;
  report: string;
  createdAt: string;
}