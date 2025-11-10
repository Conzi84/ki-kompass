/**
 * Recommendations Engine - Priorisierte Handlungsempfehlungen
 * 
 * Kombiniert Empfehlungen aus allen Rule Engines (DSGVO, AI Act, ISMS)
 * und priorisiert sie nach Dringlichkeit.
 * 
 * Stand: 08. November 2025
 */

import type { DsgvoRisk, AiActRisk, IsmsRisk } from '../../types';
import type { AnalysisContext } from '../types/ruleTypes';
import { getDsgvoRecommendations } from './dsgvoRules';
import { getAiActRecommendations } from './aiActRules';
import { getIsmsRecommendations } from './ismsRules';

/**
 * Hauptfunktion: Generiert priorisierte Handlungsempfehlungen
 * 
 * @param context - Analyse-Kontext
 * @param dsgvoRisk - DSGVO-Bewertung
 * @param aiActRisk - AI Act-Bewertung
 * @param ismsRisk - ISMS-Bewertung
 * @returns string[] - Priorisierte Liste von Empfehlungen (3-7 Stück)
 */
export function generateRecommendations(
  context: AnalysisContext,
  dsgvoRisk: DsgvoRisk,
  aiActRisk: AiActRisk,
  ismsRisk: IsmsRisk
): string[] {
  const recommendations: string[] = [];
  
  // ============================================================
  // PRIORITY 1: Sofortige rechtliche Prüfung (höchste Dringlichkeit)
  // ============================================================
  if (dsgvoRisk.level === 'Hoch' || 
      aiActRisk.level === 'Hoch' || 
      aiActRisk.level === 'Inakzeptabel' ||
      ismsRisk.level === 'Hoch') {
    recommendations.push(
      'Sofortige rechtliche Prüfung durch Datenschutzbeauftragten/Rechtsabteilung erforderlich'
    );
  }
  
  // ============================================================
  // PRIORITY 2: DSFA (Datenschutz-Folgenabschätzung)
  // ============================================================
  if (context.flags.besondereKategorien) {
    recommendations.push(
      'Datenschutz-Folgenabschätzung (DSFA) nach Art. 35 DSGVO zwingend durchführen und dokumentieren'
    );
    recommendations.push(
      'Prüfung der Rechtsgrundlage nach Art. 9 Abs. 2 DSGVO – Insbesondere **ausdrückliche Einwilligung** (keine konkludente Einwilligung möglich)'
    );
  }
  
  // ============================================================
  // PRIORITY 3: Drittstaatenübermittlung (Schrems II)
  // ============================================================
  if (context.flags.drittstaaten) {
    recommendations.push(
      'Transfer Impact Assessment (TIA) durchführen – Schrems II-Anforderungen beachten (EuGH C-311/18)'
    );
    recommendations.push(
      'Abschluss Standardvertragsklauseln (SCC) nach Art. 46 Abs. 2 lit. c DSGVO oder Prüfung Angemessenheitsbeschluss nach Art. 45 DSGVO'
    );
  }
  
  // ============================================================
  // PRIORITY 4: AI Act Conformity Assessment
  // ============================================================
  if (aiActRisk.level === 'Hoch') {
    recommendations.push(
      'Conformity Assessment nach Art. 43 ff. EU AI Act durchführen (für Hersteller) oder prüfen (für Nutzer)'
    );
    recommendations.push(
      'Risikomanagement-System nach Art. 9 EU AI Act implementieren und dokumentieren'
    );
    recommendations.push(
      'Post-Market Monitoring Plan nach Art. 61 EU AI Act implementieren (kontinuierliche Überwachung nach Markteinführung)'
    );
  }
  
  // ============================================================
  // PRIORITY 5: Automatisierte Entscheidungen
  // ============================================================
  if (context.flags.autonomeEntscheidungen) {
    recommendations.push(
      'Recht auf menschliches Eingreifen nach Art. 22 Abs. 3 DSGVO und Art. 14 Abs. 4 EU AI Act sicherstellen'
    );
    recommendations.push(
      'Informationspflichten nach Art. 13 Abs. 2 lit. f DSGVO und Art. 13 Abs. 3 EU AI Act erfüllen'
    );
  }
  
  // ============================================================
  // PRIORITY 6: Überwachung
  // ============================================================
  if (context.flags.ueberwachung) {
    recommendations.push(
      'Interessenabwägung nach Art. 6 Abs. 1 lit. f DSGVO dokumentieren (Notwendigkeit und Verhältnismäßigkeit)'
    );
    recommendations.push(
      'Transparenz für betroffene Personen nach Art. 13/14 DSGVO gewährleisten (Information über Überwachung)'
    );
  }
  
  // ============================================================
  // PRIORITY 7: ISMS / NIS2
  // ============================================================
  if (ismsRisk.level === 'Hoch') {
    recommendations.push(
      'Als wesentliche Einrichtung (z.B. Energie, Gesundheit, Verkehr): Meldepflichten bei Sicherheitsvorfällen beachten (24h/72h nach Art. 23 NIS2)'
    );
    recommendations.push(
      'Lieferkettensicherheit nach Art. 21 Abs. 2 NIS2 dokumentieren'
    );
  }
  
  // ============================================================
  // PRIORITY 8: GPAI
  // ============================================================
  if (context.flags.gpai) {
    recommendations.push(
      'Technische Dokumentation des GPAI-Modells vom Anbieter anfordern (Art. 51 EU AI Act)'
    );
  }
  
  // ============================================================
  // PRIORITY 9: Spezifische Empfehlungen aus Rule Engines
  // ============================================================
  // DSGVO-spezifische Empfehlungen (ohne Duplikate)
  const dsgvoRecs = getDsgvoRecommendations(context);
  for (const rec of dsgvoRecs) {
    if (!recommendations.includes(rec)) {
      recommendations.push(rec);
    }
  }
  
  // AI Act-spezifische Empfehlungen (ohne Duplikate)
  const aiActRecs = getAiActRecommendations(context);
  for (const rec of aiActRecs) {
    if (!recommendations.includes(rec)) {
      recommendations.push(rec);
    }
  }
  
  // ISMS-spezifische Empfehlungen (ohne Duplikate)
  const ismsRecs = getIsmsRecommendations(context);
  for (const rec of ismsRecs) {
    if (!recommendations.includes(rec)) {
      recommendations.push(rec);
    }
  }
  
  // ============================================================
  // BASELINE: Immer vorhandene Empfehlungen
  // ============================================================
  const baselineRecs = [
    'Regelmäßige Überprüfung der Compliance bei Updates des Tools',
    'Schulung der Mitarbeiter im sicheren und fairen Umgang mit dem KI-Tool'
  ];
  
  for (const rec of baselineRecs) {
    if (!recommendations.includes(rec)) {
      recommendations.push(rec);
    }
  }
  
  // ============================================================
  // Finale: Auf 3-7 Empfehlungen begrenzen (Priorität behalten)
  // ============================================================
  // Die ersten Empfehlungen haben höchste Priorität
  // Falls mehr als 7, behalte die ersten 7
  if (recommendations.length > 7) {
    return recommendations.slice(0, 7);
  }
  
  // Falls weniger als 3, füge Baseline-Empfehlungen hinzu
  if (recommendations.length < 3) {
    recommendations.push(...baselineRecs);
    return recommendations.slice(0, 7);
  }
  
  return recommendations;
}

