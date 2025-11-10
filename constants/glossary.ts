export interface GlossaryTerm {
  term: string;
  definition: string;
  category: 'DSGVO' | 'AI_ACT' | 'ISMS' | 'GENERAL';
  link?: string;
  examples?: string[];
}

export const GLOSSARY: Record<string, GlossaryTerm> = {
  'DSGVO': {
    term: 'DSGVO',
    definition: 'Datenschutz-Grundverordnung (EU-Verordnung 2016/679). Regelt den Schutz personenbezogener Daten in der EU.',
    category: 'DSGVO',
    link: 'https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016R0679',
    examples: ['Art. 6 DSGVO: Rechtsgrundlagen', 'Art. 9 DSGVO: Besondere Kategorien']
  },
  'AVV': {
    term: 'AVV',
    definition: 'Auftragsverarbeitungsvertrag nach Art. 28 DSGVO. Vertrag zwischen Verantwortlichem und Auftragsverarbeiter, der die Bedingungen der Datenverarbeitung regelt.',
    category: 'DSGVO',
    examples: ['Pflicht bei Nutzung von Cloud-Diensten', 'Muss vor Beginn der Verarbeitung abgeschlossen werden']
  },
  'DSFA': {
    term: 'DSFA',
    definition: 'Datenschutz-Folgenabschätzung nach Art. 35 DSGVO. Pflicht zur Risikobewertung bei hohem Datenschutzrisiko.',
    category: 'DSGVO',
    examples: ['Erforderlich bei besonderen Kategorien', 'Erforderlich bei systematischer Überwachung']
  },
  'TOMs': {
    term: 'TOMs',
    definition: 'Technisch-organisatorische Maßnahmen nach Art. 32 DSGVO. Maßnahmen zur Gewährleistung der Datensicherheit.',
    category: 'DSGVO',
    examples: ['Verschlüsselung', 'Zugriffskontrollen', 'Backup-Systeme']
  },
  'GPAI': {
    term: 'General Purpose AI',
    definition: 'Basismodell wie GPT-4 oder Claude, das für vielfältige Aufgaben eingesetzt werden kann. Nach EU AI Act Art. 3 Abs. 63.',
    category: 'AI_ACT',
    examples: ['GPT-4', 'Claude', 'Gemini']
  },
  'EWR': {
    term: 'EWR',
    definition: 'Europäischer Wirtschaftsraum. Umfasst EU-Staaten plus Island, Liechtenstein und Norwegen.',
    category: 'GENERAL',
    examples: ['Datenübermittlung innerhalb EWR = EU-intern']
  },
  'Annex III': {
    term: 'Annex III',
    definition: 'Anhang III des EU AI Act. Listet alle Hochrisiko-KI-Systeme auf, die strengeren Anforderungen unterliegen.',
    category: 'AI_ACT',
    examples: ['Nr. 2: Kritische Infrastrukturen', 'Nr. 4: Beschäftigung', 'Nr. 6: Überwachung']
  },
  'Art. 9': {
    term: 'Art. 9 DSGVO',
    definition: 'Artikel 9 DSGVO regelt die Verarbeitung besonderer Kategorien personenbezogener Daten (Gesundheit, Religion, etc.).',
    category: 'DSGVO',
    link: 'https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32016R0679#d1e1880-1-1',
    examples: ['Gesundheitsdaten', 'Biometrische Daten', 'Religiöse Überzeugungen']
  },
  'Art. 28': {
    term: 'Art. 28 DSGVO',
    definition: 'Artikel 28 DSGVO regelt die Auftragsverarbeitung. Erfordert einen schriftlichen Vertrag (AVV) zwischen Verantwortlichem und Auftragsverarbeiter.',
    category: 'DSGVO',
    examples: ['Pflicht bei Cloud-Diensten', 'Muss vor Verarbeitungsbeginn vorliegen']
  },
  'Art. 35': {
    term: 'Art. 35 DSGVO',
    definition: 'Artikel 35 DSGVO regelt die Datenschutz-Folgenabschätzung (DSFA). Pflicht zur Risikobewertung bei hohem Datenschutzrisiko.',
    category: 'DSGVO',
    examples: ['Erforderlich bei besonderen Kategorien', 'Erforderlich bei systematischer Überwachung']
  },
  'Art. 5': {
    term: 'Art. 5 EU AI Act',
    definition: 'Artikel 5 EU AI Act listet verbotene KI-Praktiken auf, die nicht eingesetzt werden dürfen.',
    category: 'AI_ACT',
    examples: ['Biometrische Kategorisierung', 'Soziales Scoring durch Behörden']
  },
  'NIS2': {
    term: 'NIS2',
    definition: 'Richtlinie (EU) 2022/2555 zur Netz- und Informationssicherheit. Regelt Cybersicherheitsanforderungen für wesentliche Einrichtungen.',
    category: 'ISMS',
    examples: ['Meldepflichten bei Sicherheitsvorfällen', 'Risikomanagement-Maßnahmen']
  },
  'SCC': {
    term: 'SCC',
    definition: 'Standardvertragsklauseln (Standard Contractual Clauses) nach Art. 46 DSGVO. Vertragsmuster für sichere Drittstaatenübermittlung.',
    category: 'DSGVO',
    examples: ['Erforderlich bei Datenübermittlung in USA', 'Müssen von EU-Kommission genehmigt sein']
  },
  'Conformity Assessment': {
    term: 'Conformity Assessment',
    definition: 'Konformitätsbewertung nach Art. 43 ff. EU AI Act. Prüfung, ob ein Hochrisiko-KI-System die Anforderungen erfüllt.',
    category: 'AI_ACT',
    examples: ['Pflicht für Hersteller von Hochrisiko-Systemen', 'Muss vor Markteinführung durchgeführt werden']
  }
};

/**
 * Findet alle Glossar-Begriffe in einem Text
 */
export function findGlossaryTerms(text: string): Array<{ term: string; startIndex: number; endIndex: number }> {
  const terms: Array<{ term: string; startIndex: number; endIndex: number }> = [];
  const termKeys = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length); // Längere Begriffe zuerst
  
  for (const term of termKeys) {
    const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      // Prüfe, ob nicht bereits erfasst
      const isOverlapping = terms.some(t => 
        (match!.index >= t.startIndex && match!.index < t.endIndex) ||
        (t.startIndex >= match!.index && t.startIndex < match!.index + match![0].length)
      );
      if (!isOverlapping) {
        terms.push({
          term,
          startIndex: match.index,
          endIndex: match.index + match[0].length
        });
      }
    }
  }
  
  return terms.sort((a, b) => a.startIndex - b.startIndex);
}

