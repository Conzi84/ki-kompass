/**
 * Rule Types for Hybrid Analysis Engine
 * 
 * Diese Types definieren die Schnittstellen zwischen:
 * - Wizard-Antworten (boolean[])
 * - Rule Engines (dsgvo, aiAct, isms)
 * - Recommendations Generator
 */

/**
 * Fragen-Flags: boolean[] zu benannten Feldern
 * 
 * Mapping aus constants.ts WIZARD_QUESTIONS:
 * - Index 0: Personenbezogene Daten allgemein
 * - Index 1: Besondere Kategorien (Art. 9 DSGVO)
 * - Index 2: Autonome Entscheidungen mit Auswirkung
 * - Index 3: Überwachung am Arbeitsplatz/öffentlich
 * - Index 4: Kritische Sicherheitskomponente
 * - Index 5: Drittstaatenübermittlung (außerhalb EU/EWR)
 * - Index 6: General Purpose AI (GPAI/Basismodell)
 */
export interface QuestionFlags {
  personenbezogeneDaten: boolean;      // Index 0
  besondereKategorien: boolean;        // Index 1
  autonomeEntscheidungen: boolean;     // Index 2
  ueberwachung: boolean;               // Index 3
  kritischeSicherheit: boolean;        // Index 4
  drittstaaten: boolean;               // Index 5
  gpai: boolean;                       // Index 6
}

/**
 * Abgeleitete Risikofaktoren
 * 
 * Diese werden aus QuestionFlags berechnet und
 * repräsentieren komplexe Kombinationen für die Decision Trees.
 */
export interface RiskFactors {
  // Basis-Faktoren (1:1 Mapping zu Flags)
  hasPersonalData: boolean;
  hasSpecialCategories: boolean;
  hasAutomatedDecisions: boolean;
  hasSurveillance: boolean;
  isSafetyCritical: boolean;
  hasThirdCountryTransfer: boolean;
  isGPAI: boolean;
  
  // Kombinationen (für komplexe Decision Tree Pfade)
  
  /**
   * Hohes Privacy-Risiko:
   * - Besondere Kategorien (Art. 9 DSGVO) ODER
   * - Personendaten + Drittstaatenübermittlung
   */
  isHighPrivacyRisk: boolean;
  
  /**
   * Hohes AI-Risiko:
   * - Kritische Sicherheitskomponente ODER
   * - Autonome Entscheidungen ODER
   * - Überwachung
   */
  isHighAIRisk: boolean;
  
  /**
   * DSFA (Datenschutz-Folgenabschätzung) erforderlich:
   * - Besondere Kategorien ODER
   * - Personendaten + Autonome Entscheidungen ODER
   * - Personendaten + Überwachung
   */
  requiresDSFA: boolean;
  
  /**
   * TIA (Transfer Impact Assessment) erforderlich:
   * - Personendaten + Drittstaatenübermittlung
   */
  requiresTIA: boolean;
}

/**
 * Analyse-Kontext
 * 
 * Wird durch alle Rule Engines durchgereicht.
 * Enthält alle notwendigen Informationen für die Bewertung.
 */
export interface AnalysisContext {
  toolName: string;
  flags: QuestionFlags;
  factors: RiskFactors;
}

/**
 * Helper: Konvertiert boolean[] zu QuestionFlags
 * 
 * @param questions - Array aus RiskWizard (7 boolean Werte)
 * @returns QuestionFlags mit benannten Feldern
 */
export function parseAnswersToFlags(questions: boolean[]): QuestionFlags {
  // Validierung: Es müssen exakt 7 Antworten sein
  if (questions.length !== 7) {
    console.warn(`Expected 7 questions, got ${questions.length}. Padding with false.`);
    // Padding mit false falls zu wenig Antworten
    while (questions.length < 7) {
      questions.push(false);
    }
  }

  return {
    personenbezogeneDaten: questions[0] ?? false,
    besondereKategorien: questions[1] ?? false,
    autonomeEntscheidungen: questions[2] ?? false,
    ueberwachung: questions[3] ?? false,
    kritischeSicherheit: questions[4] ?? false,
    drittstaaten: questions[5] ?? false,
    gpai: questions[6] ?? false,
  };
}

/**
 * Helper: Berechnet RiskFactors aus QuestionFlags
 * 
 * @param flags - Geparste Fragen-Flags
 * @returns RiskFactors mit abgeleiteten Kombinationen
 */
export function calculateRiskFactors(flags: QuestionFlags): RiskFactors {
  return {
    // Basis (1:1)
    hasPersonalData: flags.personenbezogeneDaten,
    hasSpecialCategories: flags.besondereKategorien,
    hasAutomatedDecisions: flags.autonomeEntscheidungen,
    hasSurveillance: flags.ueberwachung,
    isSafetyCritical: flags.kritischeSicherheit,
    hasThirdCountryTransfer: flags.drittstaaten,
    isGPAI: flags.gpai,
    
    // Kombinationen
    isHighPrivacyRisk: 
      flags.besondereKategorien || 
      (flags.personenbezogeneDaten && flags.drittstaaten),
    
    isHighAIRisk: 
      flags.kritischeSicherheit || 
      flags.autonomeEntscheidungen || 
      flags.ueberwachung,
    
    requiresDSFA: 
      flags.besondereKategorien || 
      (flags.personenbezogeneDaten && flags.autonomeEntscheidungen) ||
      (flags.personenbezogeneDaten && flags.ueberwachung),
    
    requiresTIA: 
      flags.personenbezogeneDaten && flags.drittstaaten,
  };
}

/**
 * Type Guard: Prüft ob QuestionFlags valide ist
 */
export function isValidQuestionFlags(obj: any): obj is QuestionFlags {
  return (
    typeof obj === 'object' &&
    typeof obj.personenbezogeneDaten === 'boolean' &&
    typeof obj.besondereKategorien === 'boolean' &&
    typeof obj.autonomeEntscheidungen === 'boolean' &&
    typeof obj.ueberwachung === 'boolean' &&
    typeof obj.kritischeSicherheit === 'boolean' &&
    typeof obj.drittstaaten === 'boolean' &&
    typeof obj.gpai === 'boolean'
  );
}

/**
 * Type Guard: Prüft ob AnalysisContext valide ist
 */
export function isValidAnalysisContext(obj: any): obj is AnalysisContext {
  return (
    typeof obj === 'object' &&
    typeof obj.toolName === 'string' &&
    isValidQuestionFlags(obj.flags) &&
    typeof obj.factors === 'object'
  );
}
