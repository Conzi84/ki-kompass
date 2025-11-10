/**
 * LEGACY: Gemini Service
 * 
 * Diese Datei enthält nur noch die generateMarkdownReport Funktion.
 * Die analyzeAITool Funktion wurde durch die regelbasierte Engine ersetzt.
 * 
 * Die Gemini-API-Integration wurde entfernt, da die App jetzt
 * eine vollständig regelbasierte Analyse-Engine verwendet.
 */

import type { WizardAnswers, RiskAnalysisResult } from "../types";
import { WIZARD_QUESTIONS } from "../constants";

export const generateMarkdownReport = (answers: WizardAnswers, analysis: RiskAnalysisResult): string => {
  const questionsAndAnswers = WIZARD_QUESTIONS.map((q, i) => {
    const questionText = typeof q === 'string' ? q : q.question;
    return `- ${questionText}: **${answers.questions[i] ? 'Ja' : 'Nein'}**`;
  }).join('\n');
  
  return `
# KI & DSGVO Kompass – Ergebnisbericht

**Tool:** ${answers.toolName}
**Datum der Bewertung:** ${new Date().toLocaleDateString('de-DE')}

---

## Übersicht der Risikobewertung

| Bereich | Risikostufe | Zusammenfassung |
|---|---|---|
| **DSGVO-Risiko** | ${analysis.dsgvoRisk.level} | ${analysis.dsgvoRisk.summary} |
| **Risikostufe (EU AI Act)** | ${analysis.aiActRisk.level} | ${analysis.aiActRisk.summary} |
| **ISMS-Kontrollbedarf** | ${analysis.ismsRisk.level} | ${analysis.ismsRisk.summary} |

---

## Details & Begründungen

### DSGVO-Bewertung
- **Zweck & Datenarten:** ${analysis.dsgvoRisk.details.zweck}
- **Rechtsgrundlage:** ${analysis.dsgvoRisk.details.rechtsgrundlage}
- **Auftragsverarbeiter / Verantwortlicher:** ${analysis.dsgvoRisk.details.verantwortlicher}

### Bewertung nach EU AI Act Art. 6
- ${analysis.aiActRisk.details}

### ISMS-Bezug (ISO 27001 / NIS2)
- **Relevante Controls:** ${analysis.ismsRisk.details.controls}
- **NIS2-Relevanz:** ${analysis.ismsRisk.details.nis2}

---

## Empfohlene Maßnahmen

${analysis.recommendedActions.map(action => `- ${action}`).join('\n')}

---

## Grundlage der Bewertung (Ihre Antworten)

${questionsAndAnswers}
  `.trim();
};