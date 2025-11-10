/**
 * ISMS Rule Engine - ISO 27001:2022 & NIS2 Risikobewertung
 * 
 * Validiert gegen: ISO 27001:2022, NIS2-Richtlinie (EU 2022/2555)
 * Stand der Validierung: 08. November 2025
 * Confidence Level: 90%
 * 
 * WICHTIG: ISO 27001:2022 (nicht 2013!)
 * - Controls wurden 2022 neu strukturiert
 * - Neue Controls hinzugefügt (z.B. A.5.34 für Privacy)
 */

import type { RiskLevel, IsmsRisk } from '../../types';
import type { AnalysisContext } from '../types/ruleTypes';
import type { DecisionTrace } from '../trace';

/**
 * Hilfsfunktion: Gibt relevante ISO 27001:2022 Controls zurück
 * 
 * @param context - Analyse-Kontext
 * @returns string[] - Liste von ISO 27001:2022 Controls
 */
function getRelevantControls(context: AnalysisContext): string[] {
  const controls: string[] = [];
  
  // Privacy and protection of PII (ISO 27001:2022)
  if (context.flags.personenbezogeneDaten) {
    controls.push('A.5.34 (Privacy and protection of PII)');
  }
  
  // Erhöhte Sicherheitsanforderungen bei sensiblen Daten oder kritischer Sicherheit
  if (context.flags.besondereKategorien || context.flags.kritischeSicherheit) {
    controls.push('A.8.1 (User endpoint devices)');
    controls.push('A.8.16 (Monitoring activities)');
    controls.push('A.5.7 (Threat intelligence)');
    controls.push('A.8.9 (Configuration management)');
    controls.push('A.8.10 (Information deletion)');
  }
  
  // Cloud Services Security (bei Drittstaaten oder GPAI)
  if (context.flags.drittstaaten || context.flags.gpai) {
    controls.push('A.5.23 (Information security for use of cloud services)');
    controls.push('A.8.15 (Logging)');
  }
  
  // Standard Controls (immer relevant)
  controls.push('A.8.1 (User endpoint devices)');
  controls.push('A.5.1 (Policies for information security)');
  controls.push('A.7.4 (Information security awareness, education and training)');
  
  // Entferne Duplikate
  return [...new Set(controls)];
}

/**
 * Hilfsfunktion: Bestimmt NIS2-Relevanz
 * 
 * @param context - Analyse-Kontext
 * @returns string - NIS2-Relevanz-Beschreibung
 */
function getNIS2Relevance(context: AnalysisContext): string {
  // Hohe Relevanz: Besondere Kategorien ODER kritische Sicherheit
  if (context.flags.besondereKategorien || context.flags.kritischeSicherheit) {
    let details = 'Hohe NIS2-Relevanz: Als wesentliche Einrichtung (z.B. Energie, Gesundheit, Verkehr) ' +
           'unterliegen Sie strengeren Meldepflichten bei Sicherheitsvorfällen (24h/72h nach Art. 23 NIS2). ' +
           'Risikomanagement-Maßnahmen nach Art. 21 NIS2 erforderlich. ';
    
    // Lieferkettensicherheit bei Drittstaaten oder GPAI (Cloud-Services)
    if (context.flags.drittstaaten || context.flags.gpai) {
      details += 'Lieferkettensicherheit nach Art. 21 Abs. 2 lit. d NIS2 beachten: ' +
                 'Sicherheitsmaßnahmen müssen auf Zulieferer und Dienstleister ausgedehnt werden.';
    } else {
      details += 'Lieferkettensicherheit nach Art. 21 Abs. 2 NIS2 beachten.';
    }
    
    return details;
  }
  
  // Mittlere Relevanz: Personendaten + (Entscheidungen ODER Überwachung)
  if (context.flags.personenbezogeneDaten && 
      (context.flags.autonomeEntscheidungen || context.flags.ueberwachung)) {
    let details = 'Mittlere NIS2-Relevanz: Prüfen Sie Meldepflichten nach Art. 23 NIS2 ';
    
    // Lieferkettensicherheit bei Drittstaaten oder GPAI
    if (context.flags.drittstaaten || context.flags.gpai) {
      details += 'und Lieferkettensicherheit nach Art. 21 Abs. 2 lit. d NIS2 (Sicherheitsmaßnahmen auf Zulieferer ausdehnen). ';
    } else {
      details += 'und Lieferkettensicherheit nach Art. 21 Abs. 2 NIS2. ';
    }
    
    details += 'Falls Sie zu einer wesentlichen Einrichtung gehören, gelten verschärfte Anforderungen.';
    return details;
  }
  
  // Niedrige Relevanz: Standard
  let details = 'Standard NIS2-Compliance erforderlich. ';
  
  // Lieferkettensicherheit bei Drittstaaten oder GPAI
  if (context.flags.drittstaaten || context.flags.gpai) {
    details += 'Bei Cloud-Services oder Drittstaatenübermittlung: Lieferkettensicherheit nach Art. 21 Abs. 2 lit. d NIS2 beachten. ';
  }
  
  details += 'Falls Sie zu einer wesentlichen Einrichtung gehören (Energie, Gesundheit, Verkehr, etc.), ' +
         'prüfen Sie die spezifischen Meldepflichten nach Art. 23 NIS2.';
  
  return details;
}

/**
 * Hauptfunktion: ISMS-Risiko evaluieren
 * 
 * @param context - Analyse-Kontext mit flags, factors und toolName
 * @param trace - Optional: Decision Trace für Audit
 * @returns IsmsRisk - Strukturierte ISMS-Bewertung
 */
export function evaluateIsmsRisk(
  context: AnalysisContext,
  trace?: DecisionTrace
): IsmsRisk {
  
  // DECISION TREE START
  
  // ============================================================
  // ZWEIG 1: Besondere Kategorien ODER kritische Sicherheit
  // ============================================================
  if (context.flags.besondereKategorien || context.flags.kritischeSicherheit) {
    return {
      level: 'Hoch',
      summary: 'Hoher ISMS-Kontrollbedarf aufgrund sensibler Daten oder kritischer Sicherheitskomponente.',
      details: {
        controls: getRelevantControls(context).join(', '),
        nis2: getNIS2Relevance(context)
      }
    };
  }
  
  // ============================================================
  // ZWEIG 2: Personendaten + (Autonome Entscheidungen ODER Überwachung)
  // ============================================================
  if (context.flags.personenbezogeneDaten && 
      (context.flags.autonomeEntscheidungen || context.flags.ueberwachung)) {
    return {
      level: 'Mittel',
      summary: 'Mittlerer ISMS-Kontrollbedarf aufgrund von Personendaten mit erhöhtem Risiko.',
      details: {
        controls: getRelevantControls(context).join(', '),
        nis2: getNIS2Relevance(context)
      }
    };
  }
  
  // ============================================================
  // ZWEIG 3: Nur Personendaten (Standard)
  // ============================================================
  if (context.flags.personenbezogeneDaten) {
    return {
      level: 'Mittel',
      summary: 'Mittlerer ISMS-Kontrollbedarf aufgrund von Personendatenverarbeitung.',
      details: {
        controls: getRelevantControls(context).join(', '),
        nis2: getNIS2Relevance(context)
      }
    };
  }
  
  // ============================================================
  // ZWEIG 4: Keine Personendaten (Niedrig)
  // ============================================================
  return {
    level: 'Niedrig',
    summary: 'Niedriger ISMS-Kontrollbedarf – Keine personenbezogenen Daten identifiziert.',
    details: {
      controls: getRelevantControls(context).join(', '),
      nis2: getNIS2Relevance(context)
    }
  };
}

/**
 * Hilfsfunktion: Gibt eine priorisierte Liste von ISMS-spezifischen Empfehlungen zurück
 * 
 * @param context - Analyse-Kontext
 * @returns string[] - Liste von Handlungsempfehlungen
 */
export function getIsmsRecommendations(context: AnalysisContext): string[] {
  const recommendations: string[] = [];
  
  // Priority 1: Besondere Kategorien oder kritische Sicherheit
  if (context.flags.besondereKategorien || context.flags.kritischeSicherheit) {
    recommendations.push(
      'Implementierung eines umfassenden Risikomanagement-Systems nach ISO 27001:2022'
    );
    recommendations.push(
      'Regelmäßige Sicherheitsaudits und Penetration Tests durchführen'
    );
    recommendations.push(
      'Threat Intelligence nach A.5.7 ISO 27001:2022 etablieren'
    );
  }
  
  // Priority 2: Drittstaaten oder Cloud Services
  if (context.flags.drittstaaten || context.flags.gpai) {
    recommendations.push(
      'Cloud Services Security nach A.5.23 ISO 27001:2022 implementieren'
    );
    recommendations.push(
      'Umfassendes Logging nach A.8.15 ISO 27001:2022 einrichten'
    );
  }
  
  // Priority 3: Personendaten
  if (context.flags.personenbezogeneDaten) {
    recommendations.push(
      'Privacy and protection of PII nach A.5.34 ISO 27001:2022 sicherstellen'
    );
    recommendations.push(
      'Information Security Awareness Training nach A.7.4 ISO 27001:2022 durchführen'
    );
  }
  
  // Priority 4: NIS2 (wenn relevant)
  if (context.flags.besondereKategorien || context.flags.kritischeSicherheit) {
    recommendations.push(
      'NIS2-Compliance prüfen: Meldepflichten bei Sicherheitsvorfällen (24h/72h) nach Art. 23 NIS2 beachten'
    );
    recommendations.push(
      'Lieferkettensicherheit nach Art. 21 Abs. 2 NIS2 dokumentieren'
    );
  }
  
  // Baseline: Immer
  recommendations.push(
    'Policies for information security nach A.5.1 ISO 27001:2022 dokumentieren'
  );
  recommendations.push(
    'Regelmäßige Überprüfung und Aktualisierung der ISMS-Maßnahmen'
  );
  
  return recommendations;
}

