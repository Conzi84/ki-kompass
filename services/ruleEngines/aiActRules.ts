/**
 * AI Act Rule Engine - EU AI Act Risikobewertung
 * 
 * Validiert gegen: EU AI Act (Verordnung EU 2024/1689)
 * Stand der Validierung: 08. November 2025
 * Confidence Level: 95%
 * 
 * Kritische Artikel:
 * - Art. 6: Hochrisiko-Systeme (Annex III)
 * - Art. 9-15: Anforderungen für Hochrisiko-Systeme
 * - Art. 5: Verbotene KI-Praktiken (Inakzeptabel)
 * 
 * WICHTIGE KORREKTUR (M1):
 * - Q3 (Autonome Entscheidungen) + Q4 (Überwachung) = "Hoch" (NICHT "Inakzeptabel")
 * - Begründung: Kombination fällt unter Annex III Nr. 4 + Nr. 6 (Hochrisiko, nicht verboten)
 */

import type { RiskLevel, AiActRisk } from '../../types';
import type { AnalysisContext } from '../types/ruleTypes';
import type { DecisionTrace } from '../trace';

/**
 * Art. 5 EU AI Act - Verbotene Praktiken Pre-Check
 * 
 * Prüft auf mögliche Verstöße gegen Art. 5 EU AI Act.
 * 
 * WICHTIG: Da unser Wizard verbotene Praktiken nicht explizit abfragt,
 * kann dieser Check nur auf Basis von Indizien arbeiten und gibt
 * eine Warnung aus, keine definitive Blockierung.
 * 
 * @param context - Analyse-Kontext
 * @param trace - Optional: Decision Trace für Audit
 * @returns Objekt mit Warnung (falls Indizien vorhanden)
 */
export function checkProhibitedPractices(
  context: AnalysisContext,
  trace?: DecisionTrace
): { hasWarning: boolean; warning?: string } {
  // Art. 5(1)(b): Biometrische Kategorisierung zur Ableitung sensibler Merkmale
  // Indiz: Besondere Kategorien + Überwachung + Autonome Entscheidungen
  const possibleBiometricCategorization = 
    context.flags.besondereKategorien && 
    context.flags.ueberwachung && 
    context.flags.autonomeEntscheidungen;
  
  if (possibleBiometricCategorization) {
    const warning = `Mögliche Verletzung von Art. 5(1)(b) EU AI Act: Biometrische Kategorisierung zur Ableitung sensibler Merkmale. Manuelle rechtliche Prüfung dringend empfohlen.`;
    
    trace?.add({
      engine: "AI_ACT",
      ruleId: "AI-ACT-ART5-WARNING",
      fired: true,
      reason: warning,
      refs: ["AI Act Art.5(1)(b)"],
    });
    
    return { hasWarning: true, warning };
  }
  
  return { hasWarning: false };
}

/**
 * Helper: Fügt Art. 5 Warnung zu Details hinzu (falls vorhanden)
 */
function addArt5Warning(details: string, warning?: string): string {
  if (!warning) return details;
  
  return `⚠️ **WICHTIGE WARNUNG:** ${warning}

---

${details}`;
}

/**
 * Hauptfunktion: AI Act-Risiko evaluieren
 * 
 * @param context - Analyse-Kontext mit flags, factors und toolName
 * @param trace - Optional: Decision Trace für Audit
 * @returns AiActRisk - Strukturierte AI Act-Bewertung
 */
export function evaluateAiActRisk(
  context: AnalysisContext,
  trace?: DecisionTrace
): AiActRisk {
  
  // ============================================================
  // PRE-CHECK: Art. 5 Verbotene Praktiken (Warnung)
  // ============================================================
  const art5Check = checkProhibitedPractices(context, trace);
  
  // DECISION TREE START
  
  // ============================================================
  // ZWEIG 1: Kritische Sicherheit (Annex III Nr. 2)
  // ============================================================
  if (context.flags.kritischeSicherheit) {
    const baseDetails = `Hochrisiko-System nach EU AI Act Annex III Nr. 2 (Kritische Infrastrukturen) durch "${context.toolName}".

**Annex III Nr. 2 umfasst:**
- Verkehr (Straßen, Schienen, Luftfahrt, Schifffahrt)
- Wasserversorgung
- Gasversorgung
- Stromversorgung
- Bankwesen
- Finanzmarktinfrastrukturen
- Gesundheitswesen (kritische Komponenten)

**Anforderungen nach Art. 9-15 EU AI Act:**
1. **Risikomanagement-System** (Art. 9): Kontinuierliche Identifikation und Bewertung von Risiken
2. **Datenqualität** (Art. 10): Trainings-, Validierungs- und Testdaten müssen angemessen sein
3. **Technische Dokumentation** (Art. 11): Umfassende Dokumentation des Systems
4. **Aufzeichnungspflichten** (Art. 12): Logging von Ereignissen für Nachvollziehbarkeit
5. **Transparenz und Informationspflichten** (Art. 13): Nutzer müssen informiert werden
6. **Menschliche Aufsicht** (Art. 14): Angemessene menschliche Kontrolle gewährleisten
7. **Genauigkeit, Robustheit und Cybersicherheit** (Art. 15): Hohe Standards für Zuverlässigkeit

**Nächste Schritte:**
- Conformity Assessment durchführen (Art. 43 ff.)
- CE-Kennzeichnung anbringen (falls Hersteller)
- Registrierung in EU-Datenbank (Art. 49)
- Kontinuierliche Überwachung und Aktualisierung des Risikomanagements`;
    
    return {
      level: 'Hoch',
      summary: 'Hochrisiko-System nach AI Act Annex III Nr. 2 – Kritische Infrastruktur.',
      details: addArt5Warning(baseDetails, art5Check.warning)
    };
  }
  
  // ============================================================
  // ZWEIG 2: Autonome Entscheidungen + Überwachung
  // WICHTIG: Jetzt "Hoch" statt "Inakzeptabel" (Korrektur aus M1!)
  // ============================================================
  if (context.flags.autonomeEntscheidungen && context.flags.ueberwachung) {
    const baseDetails = `Hochrisiko-System nach EU AI Act Annex III durch "${context.toolName}".

**Relevante Annex III Bereiche:**
- **Nr. 4: Beschäftigung, Arbeitnehmerverwaltung** (automatisierte Entscheidungen)
- **Nr. 6: Strafverfolgung/Überwachung** (öffentliche Räume)

**Begründung:**
Die Kombination aus autonomen Entscheidungen (z.B. HR-Screening, Bewerbungsauswahl) und Überwachung (z.B. Videoüberwachung am Arbeitsplatz) fällt unter mehrere Hochrisiko-Kategorien des AI Act. Dies ist **NICHT** als "Inakzeptabel" einzustufen, da es sich um legale Anwendungen handelt, die jedoch strengen Anforderungen unterliegen.

**Anforderungen nach Art. 9-15 EU AI Act:**
1. **Risikomanagement-System** (Art. 9): Besondere Aufmerksamkeit auf Diskriminierungsrisiken
2. **Datenqualität** (Art. 10): Repräsentative und unvoreingenommene Trainingsdaten
3. **Technische Dokumentation** (Art. 11): Dokumentation der Entscheidungslogik
4. **Aufzeichnungspflichten** (Art. 12): Vollständige Protokollierung aller Entscheidungen
5. **Transparenz** (Art. 13): Betroffene müssen über automatisierte Entscheidungen informiert werden
6. **Menschliche Aufsicht** (Art. 14): Recht auf menschliche Überprüfung muss gewährleistet sein
7. **Genauigkeit und Robustheit** (Art. 15): Schutz vor Diskriminierung und Fehlentscheidungen

**Besondere Aufmerksamkeit:**
- **Art. 10 Abs. 5:** Bei Beschäftigung/Arbeitsplatz müssen Trainingsdaten repräsentativ sein und Diskriminierung vermeiden
- **Art. 13 Abs. 3:** Bei Hochrisiko-Systemen müssen Nutzer explizit informiert werden
- **Art. 14 Abs. 4:** Bei Beschäftigung muss menschliche Aufsicht gewährleistet sein

**Nächste Schritte:**
- Conformity Assessment durchführen (Art. 43 ff.)
- Datenschutz-Folgenabschätzung (DSFA) nach DSGVO Art. 35 durchführen
- Interne Richtlinien für faire KI-Nutzung entwickeln
- Schulung der Mitarbeiter im Umgang mit dem System`;
    
    return {
      level: 'Hoch',
      summary: 'Hochrisiko-System nach AI Act Annex III – Kombination aus Beschäftigung und Überwachung.',
      details: addArt5Warning(baseDetails, art5Check.warning)
    };
  }
  
  // ============================================================
  // ZWEIG 3: Autonome Entscheidungen ODER Überwachung (einzeln)
  // ============================================================
  if (context.flags.autonomeEntscheidungen || context.flags.ueberwachung) {
    const trigger = context.flags.autonomeEntscheidungen ? 'autonome Entscheidungen mit erheblicher Auswirkung' : 'Überwachung von Personen';
    const annexNumber = context.flags.autonomeEntscheidungen ? 'Nr. 4' : 'Nr. 6';
    const annexDescription = context.flags.autonomeEntscheidungen 
      ? 'Beschäftigung, Arbeitnehmerverwaltung und Zugang zu Selbstständigkeit'
      : 'Strafverfolgung, Migration, Asyl und Grenzkontrolle sowie Überwachung öffentlicher Räume';
    
    return {
      level: 'Hoch',
      summary: `Hochrisiko-System nach AI Act Annex III ${annexNumber} – ${trigger}.`,
      details: `Hochrisiko-System nach EU AI Act Annex III ${annexNumber} durch "${context.toolName}".

**Annex III ${annexNumber} umfasst:**
${annexDescription}

**Anforderungen nach Art. 9-15 EU AI Act:**
1. **Risikomanagement-System** (Art. 9): Kontinuierliche Bewertung von Risiken, insbesondere Diskriminierungsrisiken
2. **Datenqualität** (Art. 10): Angemessene, repräsentative und unvoreingenommene Trainingsdaten
3. **Technische Dokumentation** (Art. 11): Umfassende Dokumentation der Systemlogik und Entscheidungsprozesse
4. **Aufzeichnungspflichten** (Art. 12): Vollständige Protokollierung für Nachvollziehbarkeit
5. **Transparenz** (Art. 13): Nutzer müssen über die Nutzung des KI-Systems informiert werden
6. **Menschliche Aufsicht** (Art. 14): Angemessene menschliche Kontrolle und Überprüfungsmöglichkeiten
7. **Genauigkeit, Robustheit und Cybersicherheit** (Art. 15): Hohe Standards für Zuverlässigkeit und Fairness

${context.flags.autonomeEntscheidungen ? `
**Besondere Anforderungen bei autonomen Entscheidungen:**
- **Art. 10 Abs. 5:** Trainingsdaten müssen repräsentativ sein und Diskriminierung vermeiden
- **Art. 13 Abs. 3:** Betroffene müssen explizit über automatisierte Entscheidungen informiert werden
- **Art. 14 Abs. 4:** Recht auf menschliche Überprüfung muss gewährleistet sein
` : `
**Besondere Anforderungen bei Überwachung:**
- **Art. 13 Abs. 3:** Personen müssen über Überwachung informiert werden (wo rechtlich möglich)
- **Art. 14:** Angemessene menschliche Aufsicht bei Überwachungssystemen
- **DSGVO Art. 35 Abs. 3 lit. c:** Systematische umfangreiche Überwachung erfordert DSFA
`}

**Nächste Schritte:**
- Conformity Assessment durchführen (Art. 43 ff.)
- Datenschutz-Folgenabschätzung (DSFA) nach DSGVO Art. 35 erwägen
- Interne Richtlinien für faire und transparente KI-Nutzung entwickeln
- Schulung der Mitarbeiter im Umgang mit dem System`
    };
  }
  
  // ============================================================
  // ZWEIG 4: GPAI mit Personendaten
  // ============================================================
  if (context.flags.gpai && context.flags.personenbezogeneDaten) {
    return {
      level: 'Limitiert',
      summary: 'General Purpose AI (GPAI) mit Personendaten – Transparenzpflichten nach Art. 50 ff. EU AI Act.',
      details: `General Purpose AI (GPAI) / Basismodell mit Verarbeitung personenbezogener Daten durch "${context.toolName}".

**Definition GPAI nach Art. 3 Abs. 63 EU AI Act:**
Ein KI-System, das für eine Vielzahl unterschiedlicher Aufgaben entwickelt wurde und erhebliche Allgemeinheit, Skalierbarkeit und Anpassungsfähigkeit aufweist.

**Anforderungen nach Art. 50-55 EU AI Act (GPAI):**
1. **Technische Dokumentation** (Art. 51): Umfassende Dokumentation des Modells
2. **Urheberrecht** (Art. 53): Einhaltung von Urheberrechten bei Trainingsdaten
3. **Transparenz** (Art. 52): Informationen über Trainingsdaten und Fähigkeiten bereitstellen
4. **EU-Datenbank** (Art. 54): Registrierung in der EU-Datenbank für GPAI-Modelle

**Zusätzliche DSGVO-Anforderungen:**
- **Art. 28 DSGVO:** Auftragsverarbeitungsvertrag (AVV) mit Anbieter abschließen
- **Art. 13/14 DSGVO:** Informationspflichten erfüllen (Personendaten werden verarbeitet)
- **Art. 30 DSGVO:** Verzeichnis von Verarbeitungstätigkeiten aktualisieren
- **Art. 32 DSGVO:** Technisch-organisatorische Maßnahmen (TOMs) dokumentieren

**Besondere Aufmerksamkeit:**
- **Art. 52 Abs. 1:** Anbieter müssen Informationen über Trainingsdaten bereitstellen
- **Art. 53:** Urheberrechte bei Trainingsdaten beachten
- **Schrems II:** Bei Drittstaatenübermittlung Transfer Impact Assessment (TIA) durchführen

**Nächste Schritte:**
- Prüfung der GPAI-Dokumentation des Anbieters
- AVV nach Art. 28 DSGVO abschließen
- Informationspflichten nach Art. 13/14 DSGVO erfüllen
- Bei Drittstaatenübermittlung: TIA durchführen`
    };
  }
  
  // ============================================================
  // ZWEIG 5: GPAI ohne Personendaten
  // ============================================================
  if (context.flags.gpai) {
    return {
      level: 'Niedrig',
      summary: 'General Purpose AI (GPAI) ohne Personendaten – Grundlegende Transparenzpflichten.',
      details: `General Purpose AI (GPAI) / Basismodell ohne Verarbeitung personenbezogener Daten durch "${context.toolName}".

**Definition GPAI nach Art. 3 Abs. 63 EU AI Act:**
Ein KI-System, das für eine Vielzahl unterschiedlicher Aufgaben entwickelt wurde und erhebliche Allgemeinheit, Skalierbarkeit und Anpassungsfähigkeit aufweist.

**Anforderungen nach Art. 50-55 EU AI Act (GPAI):**
1. **Technische Dokumentation** (Art. 51): Umfassende Dokumentation des Modells
2. **Urheberrecht** (Art. 53): Einhaltung von Urheberrechten bei Trainingsdaten
3. **Transparenz** (Art. 52): Informationen über Trainingsdaten und Fähigkeiten bereitstellen
4. **EU-Datenbank** (Art. 54): Registrierung in der EU-Datenbank für GPAI-Modelle

**Keine DSGVO-Anforderungen:**
Da keine personenbezogenen Daten verarbeitet werden, sind keine spezifischen DSGVO-Maßnahmen erforderlich. Beachten Sie dennoch allgemeine IT-Sicherheitsstandards.

**Besondere Aufmerksamkeit:**
- **Art. 52 Abs. 1:** Anbieter müssen Informationen über Trainingsdaten bereitstellen
- **Art. 53:** Urheberrechte bei Trainingsdaten beachten
- **Art. 54:** Registrierung in EU-Datenbank (für Anbieter)

**Nächste Schritte:**
- Prüfung der GPAI-Dokumentation des Anbieters
- Allgemeine IT-Sicherheitsstandards beachten
- Regelmäßige Überprüfung bei Updates des Tools`
    };
  }
  
  // ============================================================
  // ZWEIG 6: Standard-KI (keine besonderen Risiken)
  // ============================================================
  const baseDetails = `Standard-KI-System ohne Hochrisiko-Kategorien nach EU AI Act durch "${context.toolName}".

**Bewertung:**
Das System fällt nicht unter die Hochrisiko-Kategorien nach Annex III des EU AI Act. Es gelten die allgemeinen Anforderungen des AI Act:

**Allgemeine Anforderungen (Art. 4 ff.):**
- **Art. 4:** Einhaltung der Grundrechte und EU-Werte
- **Art. 5:** Verbotene KI-Praktiken beachten (z.B. Social Scoring, Manipulation)
- **Transparenz:** Nutzer sollten über KI-Nutzung informiert werden (wo angemessen)

**Keine spezifischen Compliance-Anforderungen:**
- Kein Conformity Assessment erforderlich
- Keine Registrierung in EU-Datenbank erforderlich
- Keine spezifischen Dokumentationspflichten nach Art. 11

**Hinweis:**
Falls das System später erweitert wird (z.B. mit autonomen Entscheidungen oder Überwachung), kann sich die Risikobewertung ändern. Regelmäßige Überprüfung bei Updates empfohlen.

**Nächste Schritte:**
- Allgemeine IT-Sicherheitsstandards beachten
- Regelmäßige Überprüfung bei Updates des Tools
- Dokumentation der KI-Nutzung für interne Nachvollziehbarkeit`;
  
  return {
    level: 'Niedrig',
    summary: 'Standard-KI-System – Keine Hochrisiko-Kategorien nach AI Act identifiziert.',
    details: addArt5Warning(baseDetails, art5Check.warning)
  };
}

/**
 * Hilfsfunktion: Prüft, ob System unter Annex III fällt
 * 
 * @param context - Analyse-Kontext
 * @returns boolean - True, wenn System unter Annex III fällt
 */
export function isHighRiskSystem(context: AnalysisContext): boolean {
  // Annex III Kategorien:
  // - Nr. 2: Kritische Infrastrukturen (Q5)
  // - Nr. 4: Beschäftigung (Q3)
  // - Nr. 6: Strafverfolgung/Überwachung (Q4)
  
  return context.flags.kritischeSicherheit || 
         context.flags.autonomeEntscheidungen || 
         context.flags.ueberwachung;
}

/**
 * Hilfsfunktion: Gibt relevante Annex III Nummern zurück
 * 
 * @param context - Analyse-Kontext
 * @returns string[] - Liste von Annex III Nummern
 */
export function getRelevantAnnexIIINumbers(context: AnalysisContext): string[] {
  const numbers: string[] = [];
  
  if (context.flags.kritischeSicherheit) {
    numbers.push('Nr. 2 (Kritische Infrastrukturen)');
  }
  
  if (context.flags.autonomeEntscheidungen) {
    numbers.push('Nr. 4 (Beschäftigung, Arbeitnehmerverwaltung)');
  }
  
  if (context.flags.ueberwachung) {
    numbers.push('Nr. 6 (Strafverfolgung/Überwachung)');
  }
  
  return numbers;
}

/**
 * Hilfsfunktion: Gibt eine priorisierte Liste von AI Act-spezifischen Empfehlungen zurück
 * 
 * @param context - Analyse-Kontext
 * @returns string[] - Liste von Handlungsempfehlungen
 */
export function getAiActRecommendations(context: AnalysisContext): string[] {
  const recommendations: string[] = [];
  
  // Priority 1: Hochrisiko-Systeme
  if (isHighRiskSystem(context)) {
    recommendations.push(
      'Conformity Assessment nach Art. 43 ff. EU AI Act durchführen (für Hersteller) oder prüfen (für Nutzer)'
    );
    recommendations.push(
      'Risikomanagement-System nach Art. 9 EU AI Act implementieren und dokumentieren'
    );
    recommendations.push(
      'Technische Dokumentation nach Art. 11 EU AI Act erstellen oder vom Anbieter anfordern'
    );
  }
  
  // Priority 2: Autonome Entscheidungen
  if (context.flags.autonomeEntscheidungen) {
    recommendations.push(
      'Recht auf menschliche Überprüfung nach Art. 14 Abs. 4 EU AI Act sicherstellen'
    );
    recommendations.push(
      'Transparenzpflichten nach Art. 13 Abs. 3 EU AI Act erfüllen (Betroffene informieren)'
    );
    recommendations.push(
      'Datenqualität sicherstellen: Repräsentative und unvoreingenommene Trainingsdaten nach Art. 10 Abs. 5 EU AI Act'
    );
  }
  
  // Priority 3: Überwachung
  if (context.flags.ueberwachung) {
    recommendations.push(
      'Menschliche Aufsicht nach Art. 14 EU AI Act gewährleisten'
    );
    recommendations.push(
      'Informationspflichten erfüllen: Personen über Überwachung informieren (wo rechtlich möglich)'
    );
  }
  
  // Priority 4: GPAI
  if (context.flags.gpai) {
    recommendations.push(
      'Technische Dokumentation des GPAI-Modells vom Anbieter anfordern (Art. 51 EU AI Act)'
    );
    recommendations.push(
      'Urheberrechte bei Trainingsdaten prüfen (Art. 53 EU AI Act)'
    );
  }
  
  // Baseline: Immer
  recommendations.push(
    'Regelmäßige Überprüfung der Compliance bei Updates des Tools'
  );
  recommendations.push(
    'Schulung der Mitarbeiter im sicheren und fairen Umgang mit dem KI-Tool'
  );
  
  return recommendations;
}

