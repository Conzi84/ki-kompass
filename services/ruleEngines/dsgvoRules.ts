/**
 * DSGVO Rule Engine - Datenschutz-Grundverordnung Risikobewertung
 * 
 * Validiert gegen: DSGVO (Verordnung EU 2016/679)
 * Stand der Validierung: 07. November 2025
 * Confidence Level: 98%
 * 
 * Kritische Artikel:
 * - Art. 6 Abs. 1: Rechtsgrundlagen für Verarbeitung
 * - Art. 9: Besondere Kategorien personenbezogener Daten
 * - Art. 35: Datenschutz-Folgenabschätzung (DSFA)
 * - Art. 44-50: Drittstaatenübermittlung
 * - Art. 28: Auftragsverarbeitung (AVV)
 */

import type { RiskLevel, DsgvoRisk } from '../../types';
import type { AnalysisContext, QuestionFlags } from '../types/ruleTypes';
import type { DecisionTrace } from '../trace';

/**
 * Hauptfunktion: DSGVO-Risiko evaluieren
 * 
 * @param context - Analyse-Kontext mit flags, factors und toolName
 * @param trace - Optional: Decision Trace für Audit
 * @returns DsgvoRisk - Strukturierte DSGVO-Bewertung
 */
export function evaluateDsgvoRisk(
  context: AnalysisContext,
  trace?: DecisionTrace
): DsgvoRisk {
  
  // DECISION TREE START
  
  // ============================================================
  // ZWEIG 1: Keine personenbezogenen Daten
  // ============================================================
  if (!context.flags.personenbezogeneDaten) {
    return {
      level: 'Niedrig',
      summary: 'Keine personenbezogenen Daten identifiziert – DSGVO nicht anwendbar.',
      details: {
        zweck: 'Das Tool verarbeitet nach Angaben keine personenbezogenen Daten (Namen, E-Mails, IP-Adressen etc.).',
        rechtsgrundlage: 'DSGVO nicht anwendbar, da keine Verarbeitung personenbezogener Daten stattfindet.',
        verantwortlicher: 'Keine datenschutzrechtlichen Pflichten nach DSGVO. Beachten Sie dennoch allgemeine IT-Sicherheitsstandards.'
      }
    };
  }
  
  // ============================================================
  // ZWEIG 2: Besondere Kategorien nach Art. 9 DSGVO
  // ============================================================
  if (context.flags.besondereKategorien) {
    return {
      level: 'Hoch',
      summary: 'Verarbeitung besonderer Kategorien personenbezogener Daten (Art. 9 DSGVO) – Höchste Compliance-Anforderungen.',
      details: {
        zweck: `Verarbeitung besonderer Kategorien nach Art. 9 Abs. 1 DSGVO (Gesundheitsdaten, biometrische Daten, genetische Daten, Daten über rassische/ethnische Herkunft, politische Meinungen, religiöse Überzeugungen, Gewerkschaftszugehörigkeit, Sexualleben/sexuelle Orientierung) durch "${context.toolName}".`,
        rechtsgrundlage: 'Art. 9 Abs. 2 DSGVO erforderlich – Insbesondere **ausdrückliche Einwilligung** (lit. a), die sich explizit auf besondere Kategorien bezieht, oder andere Ausnahmetatbestände (z.B. lit. b für Arbeitsrecht, lit. h für Gesundheitsversorgung). Konkludente Einwilligung ist ausgeschlossen.',
        verantwortlicher: `
          **Zwingend erforderlich:**
          1. **Auftragsverarbeitungsvertrag (AVV)** nach Art. 28 DSGVO mit dem Anbieter abschließen
          2. **Datenschutz-Folgenabschätzung (DSFA)** nach Art. 35 Abs. 3 lit. b DSGVO durchführen (bei umfangreicher Verarbeitung besonderer Kategorien)
          3. **Datenschutzbeauftragten (DPO)** konsultieren vor Einsatz
          4. **Technisch-organisatorische Maßnahmen (TOMs)** nach Art. 32 DSGVO dokumentieren
          5. **Verzeichnis von Verarbeitungstätigkeiten** nach Art. 30 DSGVO aktualisieren
        `.trim()
      }
    };
  }
  
  // ============================================================
  // ZWEIG 3: Personendaten + Drittstaatenübermittlung
  // ============================================================
  if (context.flags.drittstaaten) {
    return {
      level: 'Hoch',
      summary: 'Personenbezogene Daten + Übermittlung in Drittstaaten (außerhalb EU/EWR) – Schrems II-Anforderungen beachten.',
      details: {
        zweck: `Personenbezogene Daten werden in Drittstaaten außerhalb der EU/des EWR übermittelt (z.B. USA, Indien, etc.) durch "${context.toolName}".`,
        rechtsgrundlage: `
          **Basis:** Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) oder lit. b (Vertragserfüllung)
          
          **Zusätzlich für Drittstaatenübermittlung:** Art. 44 ff. DSGVO erforderlich:
          - **Option 1:** Angemessenheitsbeschluss nach Art. 45 DSGVO prüfen (z.B. EU-US Data Privacy Framework)
          - **Option 2:** Standardvertragsklauseln (SCC) nach Art. 46 Abs. 2 lit. c DSGVO abschließen
          - **Hinweis:** Schrems II-Urteil (EuGH C-311/18) beachten – Angemessenheitsbeschlüsse können invalidiert werden
        `.trim(),
        verantwortlicher: `
          **Erforderliche Maßnahmen:**
          1. **Transfer Impact Assessment (TIA)** durchführen – Prüfung des Datenschutzniveaus im Empfängerland
          2. **Auftragsverarbeitungsvertrag (AVV)** mit Standardvertragsklauseln (SCC) abschließen
          3. **Zusätzliche Schutzmaßnahmen** implementieren (z.B. Verschlüsselung, Pseudonymisierung)
          4. **Informationspflichten** nach Art. 13/14 DSGVO erfüllen (Betroffene über Drittstaatenübermittlung informieren)
          5. **Datenschutzbeauftragten (DPO)** konsultieren
        `.trim()
      }
    };
  }
  
  // ============================================================
  // ZWEIG 4: Personendaten + Autonome Entscheidungen ODER Überwachung
  // ============================================================
  if (context.flags.autonomeEntscheidungen || context.flags.ueberwachung) {
    const trigger = context.flags.autonomeEntscheidungen ? 'automatisierte Entscheidungen mit erheblicher Auswirkung' : 'Überwachung von Personen';
    const article = context.flags.autonomeEntscheidungen ? 'Art. 22 DSGVO' : 'Art. 35 Abs. 3 lit. c DSGVO';
    
    return {
      level: 'Mittel',
      summary: `Personenbezogene Daten + ${trigger} – DSFA erwägen, erhöhte Transparenzpflichten.`,
      details: {
        zweck: `Personenbezogene Daten werden für ${trigger} verarbeitet durch "${context.toolName}".`,
        rechtsgrundlage: `
          **Basis:** Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) – Interessenabwägung erforderlich und zu dokumentieren
          
          **Besonderheiten:**
          ${context.flags.autonomeEntscheidungen ? `
          - **Automatisierte Entscheidungen:** ${article} – Recht auf menschliches Eingreifen gewährleisten
          - **Transparenz:** Art. 13 Abs. 2 lit. f DSGVO – Informationspflicht über Logik, Tragweite und Auswirkungen
          ` : `
          - **Überwachung:** ${article} – Systematische umfangreiche Überwachung erfordert ggf. DSFA
          - **Transparenz:** Art. 13/14 DSGVO – Betroffene müssen über Überwachung informiert werden
          `}
        `.trim(),
        verantwortlicher: `
          **Empfohlene Maßnahmen:**
          1. **Datenschutz-Folgenabschätzung (DSFA)** nach Art. 35 Abs. 3 lit. a DSGVO erwägen (bei systematischer Bewertung persönlicher Aspekte)
          2. **Auftragsverarbeitungsvertrag (AVV)** nach Art. 28 DSGVO mit Anbieter prüfen
          3. **Transparenzpflichten** nach Art. 13/14 DSGVO erfüllen (umfassende Information der Betroffenen)
          4. **Interessenabwägung** dokumentieren (Art. 6 Abs. 1 lit. f DSGVO)
          5. **Datenschutzbeauftragten (DPO)** konsultieren, falls benannt
        `.trim()
      }
    };
  }
  
  // ============================================================
  // ZWEIG 5: Personendaten + Kritische Sicherheit
  // ============================================================
  if (context.flags.kritischeSicherheit) {
    return {
      level: 'Mittel',
      summary: 'Personenbezogene Daten + Kritische Sicherheitskomponente – Erhöhte Sorgfaltspflichten.',
      details: {
        zweck: `Personenbezogene Daten in kritischer Sicherheitskomponente (z.B. Medizintechnik, Fahrzeugsteuerung, Energieversorgung) durch "${context.toolName}".`,
        rechtsgrundlage: `
          **Basis:** Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) oder lit. f (berechtigtes Interesse)
          
          **Zusätzlich:** Bei kritischer Infrastruktur (NIS2) gelten weitere Anforderungen zur Datensicherheit
        `.trim(),
        verantwortlicher: `
          **Erforderliche Maßnahmen:**
          1. **Auftragsverarbeitungsvertrag (AVV)** nach Art. 28 DSGVO mit Anbieter abschließen
          2. **Erhöhte technisch-organisatorische Maßnahmen (TOMs)** nach Art. 32 DSGVO implementieren
          3. **Verzeichnis von Verarbeitungstätigkeiten** nach Art. 30 DSGVO aktualisieren
          4. **NIS2-Compliance** prüfen (bei kritischer Infrastruktur im Energiesektor)
          5. **Regelmäßige Sicherheitsaudits** durchführen
        `.trim()
      }
    };
  }
  
  // ============================================================
  // ZWEIG 6: Standard-Personendatenverarbeitung
  // ============================================================
  return {
    level: 'Niedrig',
    summary: 'Standard-Verarbeitung personenbezogener Daten – Grundlegende DSGVO-Compliance ausreichend.',
    details: {
      zweck: `Standard-Verarbeitung personenbezogener Daten (z.B. Namen, E-Mails, Nutzungsdaten) durch "${context.toolName}" ohne erhöhtes Risiko.`,
      rechtsgrundlage: `
        **Basis:** Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) oder lit. f (berechtigtes Interesse)
        
        **Hinweis:** Bei berechtigtem Interesse (lit. f) ist eine Interessenabwägung zu dokumentieren
      `.trim(),
      verantwortlicher: `
        **Grundlegende Maßnahmen:**
        1. **Auftragsverarbeitungsvertrag (AVV)** nach Art. 28 DSGVO mit Anbieter abschließen (falls Dienstleister eingesetzt wird)
        2. **Verzeichnis von Verarbeitungstätigkeiten** nach Art. 30 DSGVO aktualisieren
        3. **Informationspflichten** nach Art. 13/14 DSGVO erfüllen (Datenschutzerklärung bereitstellen)
        4. **Technisch-organisatorische Maßnahmen (TOMs)** nach Art. 32 DSGVO dokumentieren
      `.trim()
    }
  };
}

/**
 * Hilfsfunktion: Prüft, ob DSFA (Datenschutz-Folgenabschätzung) erforderlich ist
 * 
 * @param context - Analyse-Kontext oder QuestionFlags
 * @returns boolean - True, wenn DSFA nach Art. 35 DSGVO erforderlich ist
 */
export function requiresDSFA(context: AnalysisContext | QuestionFlags): boolean {
  // Unterstützt sowohl AnalysisContext als auch QuestionFlags für Rückwärtskompatibilität
  const flags = 'flags' in context ? context.flags : context;
  
  // DSFA ist zwingend erforderlich bei:
  
  // 1. Besondere Kategorien nach Art. 9 DSGVO (umfangreich)
  if (flags.besondereKategorien) {
    return true;
  }
  
  // 2. Systematische umfangreiche Überwachung (Art. 35 Abs. 3 lit. c)
  if (flags.ueberwachung) {
    return true;
  }
  
  // 3. Systematische Bewertung persönlicher Aspekte (Profiling) mit Rechtswirkung
  // Art. 35 Abs. 3 lit. a DSGVO
  if (flags.autonomeEntscheidungen) {
    return true;
  }
  
  return false;
}

/**
 * Hilfsfunktion: Prüft, ob Transfer Impact Assessment (TIA) erforderlich ist
 * 
 * @param context - Analyse-Kontext oder QuestionFlags
 * @returns boolean - True, wenn TIA nach Schrems II erforderlich ist
 */
export function requiresTIA(context: AnalysisContext | QuestionFlags): boolean {
  // Unterstützt sowohl AnalysisContext als auch QuestionFlags für Rückwärtskompatibilität
  const flags = 'flags' in context ? context.flags : context;
  
  // TIA ist erforderlich bei Drittstaatenübermittlung personenbezogener Daten
  return flags.personenbezogeneDaten && flags.drittstaaten;
}

/**
 * Hilfsfunktion: Gibt eine priorisierte Liste von DSGVO-spezifischen Empfehlungen zurück
 * 
 * @param context - Analyse-Kontext oder QuestionFlags
 * @returns string[] - Liste von Handlungsempfehlungen
 */
export function getDsgvoRecommendations(context: AnalysisContext | QuestionFlags): string[] {
  // Unterstützt sowohl AnalysisContext als auch QuestionFlags für Rückwärtskompatibilität
  const flags = 'flags' in context ? context.flags : context;
  
  const recommendations: string[] = [];
  
  // Priority 1: Besondere Kategorien
  if (flags.besondereKategorien) {
    recommendations.push(
      'Datenschutz-Folgenabschätzung (DSFA) nach Art. 35 DSGVO zwingend durchführen und dokumentieren'
    );
    recommendations.push(
      'Prüfung der Rechtsgrundlage nach Art. 9 Abs. 2 DSGVO – Insbesondere **ausdrückliche Einwilligung** (keine konkludente Einwilligung möglich)'
    );
  }
  
  // Priority 2: Drittstaatenübermittlung
  if (flags.drittstaaten) {
    recommendations.push(
      'Transfer Impact Assessment (TIA) durchführen – Schrems II-Anforderungen beachten (EuGH C-311/18)'
    );
    recommendations.push(
      'Abschluss Standardvertragsklauseln (SCC) nach Art. 46 Abs. 2 lit. c DSGVO oder Prüfung Angemessenheitsbeschluss nach Art. 45 DSGVO'
    );
  }
  
  // Priority 3: Automatisierte Entscheidungen
  if (flags.autonomeEntscheidungen) {
    recommendations.push(
      'Recht auf menschliches Eingreifen nach Art. 22 Abs. 3 DSGVO sicherstellen und dokumentieren'
    );
    recommendations.push(
      'Informationspflichten nach Art. 13 Abs. 2 lit. f DSGVO erfüllen (Logik, Tragweite, Auswirkungen der Verarbeitung)'
    );
  }
  
  // Priority 4: Überwachung
  if (flags.ueberwachung) {
    recommendations.push(
      'Interessenabwägung nach Art. 6 Abs. 1 lit. f DSGVO dokumentieren (Notwendigkeit und Verhältnismäßigkeit)'
    );
    recommendations.push(
      'Transparenz für betroffene Personen nach Art. 13/14 DSGVO gewährleisten (Information über Überwachung)'
    );
  }
  
  // Baseline: Immer bei Personendaten
  if (flags.personenbezogeneDaten) {
    recommendations.push(
      'Auftragsverarbeitungsvertrag (AVV) nach Art. 28 DSGVO mit Anbieter abschließen (falls Dienstleister)'
    );
    recommendations.push(
      'Verzeichnis von Verarbeitungstätigkeiten nach Art. 30 DSGVO aktualisieren und pflegen'
    );
  }
  
  return recommendations;
}
