
import type { Tab, RiskAnalysisResult } from './types';

export const TABS: Tab[] = ['KI-Register', 'DSGVO-Check', 'KI-Risikostufe', 'ISMS-Status'];

// NEU: Erweiterte Frage-Struktur
export interface WizardQuestion {
  question: string;
  explanation?: string;
  examples: string[];
  helpText?: string;
  category: 'DSGVO' | 'AI_ACT' | 'ISMS' | 'GENERAL';
}

export const WIZARD_QUESTIONS: (string | WizardQuestion)[] = [
  {
    question: "Verarbeitet das Tool personenbezogene Daten (Namen, E-Mails etc.)?",
    explanation: "Personenbezogene Daten sind alle Informationen, die sich auf eine identifizierte oder identifizierbare Person beziehen. Dies umfasst direkte Identifikatoren (Name, E-Mail) und indirekte Identifikatoren (IP-Adresse, Cookie-ID).",
    examples: [
      "Namen, E-Mail-Adressen, Telefonnummern",
      "IP-Adressen (wenn personenbezogen)",
      "Standortdaten (wenn einer Person zuordenbar)",
      "Nutzungsdaten (wenn personenbezogen)",
      "Cookie-IDs, Device-IDs"
    ],
    helpText: "Falls das Tool keine Daten verarbeitet, die einer Person zugeordnet werden können, wählen Sie 'Nein'. Anonymisierte oder aggregierte Daten gelten nicht als personenbezogen.",
    category: 'DSGVO'
  },
  {
    question: "Werden besondere Kategorien personenbezogener Daten (Gesundheit, Religion etc.) verarbeitet?",
    explanation: "Besondere Kategorien sind besonders sensible Daten, die nach Art. 9 DSGVO strenger geschützt sind. Diese erfordern eine ausdrückliche Einwilligung oder andere spezielle Rechtsgrundlagen.",
    examples: [
      "Gesundheitsdaten (Krankheiten, Medikamente, Behandlungen)",
      "Biometrische Daten (Fingerabdrücke, Gesichtserkennung, Iris-Scan)",
      "Genetische Daten (DNA-Analysen)",
      "Daten über rassische oder ethnische Herkunft",
      "Politische Meinungen",
      "Religiöse oder weltanschauliche Überzeugungen",
      "Gewerkschaftszugehörigkeit",
      "Daten zum Sexualleben oder der sexuellen Orientierung"
    ],
    helpText: "Diese Daten erfordern höhere Schutzmaßnahmen und eine ausdrückliche Einwilligung. Falls Sie unsicher sind, wählen Sie 'Ja' – es ist besser, vorsichtig zu sein.",
    category: 'DSGVO'
  },
  {
    question: "Trifft das Tool autonome Entscheidungen mit erheblicher Auswirkung auf Personen (z.B. Kreditvergabe, Job-Bewerbungen)?",
    explanation: "Autonome Entscheidungen sind automatische Bewertungen, die ohne menschliche Überprüfung getroffen werden und erhebliche Auswirkungen auf Personen haben. Nach Art. 22 DSGVO haben Betroffene ein Recht auf menschliches Eingreifen.",
    examples: [
      "Automatische Kreditvergabe (Ja/Nein-Entscheidung)",
      "Bewerbungsauswahl (automatische Job-Zusage oder Absage)",
      "Versicherungsprämien-Berechnung (automatische Ablehnung)",
      "Bonitätsprüfung (automatische Ablehnung)",
      "Automatische Einstufung in Risikokategorien"
    ],
    helpText: "💡 Tipp: Wenn ein Mensch die Entscheidung noch überprüft, bevor sie wirksam wird, ist es meist keine 'autonome' Entscheidung. Entscheidend ist, ob die Entscheidung automatisch wirksam wird.",
    category: 'DSGVO'
  },
  {
    question: "Wird das Tool zur Überwachung von Personen am Arbeitsplatz oder in öffentlich zugänglichen Bereichen eingesetzt?",
    explanation: "Systematische umfangreiche Überwachung erfordert besondere Aufmerksamkeit nach DSGVO Art. 35 Abs. 3 lit. c. Dies umfasst Videoüberwachung, Verhaltensanalyse und Tracking.",
    examples: [
      "Videoüberwachung am Arbeitsplatz",
      "Verhaltensanalyse von Mitarbeitern",
      "Tracking von Bewegungen in öffentlichen Räumen",
      "Gesichtserkennung in Einkaufszentren",
      "Automatische Erkennung von verdächtigem Verhalten"
    ],
    helpText: "Überwachung erfordert Transparenzpflichten nach Art. 13/14 DSGVO. Betroffene müssen über die Überwachung informiert werden.",
    category: 'DSGVO'
  },
  {
    question: "Ist das Tool eine kritische Sicherheitskomponente in einem Produkt (z.B. Medizintechnik, Fahrzeugsteuerung)?",
    explanation: "Kritische Sicherheitskomponenten sind Systeme, deren Ausfall oder Fehlfunktion erhebliche Schäden verursachen kann. Nach EU AI Act Annex III Nr. 2 sind dies Hochrisiko-Systeme.",
    examples: [
      "Medizintechnik (Diagnosegeräte, OP-Roboter)",
      "Fahrzeugsteuerung (autonomes Fahren, Bremsassistenten)",
      "Energieversorgung (Netzsteuerung)",
      "Bankwesen (Zahlungssysteme)",
      "Luftfahrt (Flugsteuerung)"
    ],
    helpText: "Diese Systeme unterliegen strengsten Anforderungen nach EU AI Act und erfordern ein Conformity Assessment.",
    category: 'AI_ACT'
  },
  {
    question: "Werden die Daten außerhalb der EU/des EWR verarbeitet?",
    explanation: "Drittstaatenübermittlung erfordert besondere Schutzmaßnahmen nach Art. 44 ff. DSGVO. Dies umfasst Länder außerhalb der EU und des Europäischen Wirtschaftsraums (EWR).",
    examples: [
      "Cloud-Server in den USA",
      "Datenverarbeitung in Indien",
      "Server in Asien",
      "Datenzentren außerhalb EU/EWR"
    ],
    helpText: "Drittstaatenübermittlung erfordert Standardvertragsklauseln (SCC) oder einen Angemessenheitsbeschluss. Beachten Sie auch das Schrems II-Urteil.",
    category: 'DSGVO'
  },
  {
    question: "Handelt es sich um ein Basismodell (General Purpose AI) wie z.B. GPT-4, das für vielfältige Zwecke eingesetzt werden kann?",
    explanation: "General Purpose AI (GPAI) sind Basismodelle, die für eine Vielzahl unterschiedlicher Aufgaben entwickelt wurden. Nach EU AI Act Art. 3 Abs. 63 unterliegen sie besonderen Transparenzpflichten.",
    examples: [
      "GPT-4, GPT-3.5 (OpenAI)",
      "Claude (Anthropic)",
      "Gemini (Google)",
      "LLaMA (Meta)",
      "Andere große Sprachmodelle"
    ],
    helpText: "GPAI erfordern technische Dokumentation und Transparenzpflichten nach Art. 50-55 EU AI Act.",
    category: 'AI_ACT'
  }
];

// Rückwärtskompatibilität: Alte String-Array für bestehenden Code
export const WIZARD_QUESTIONS_SIMPLE: string[] = WIZARD_QUESTIONS.map(q => 
  typeof q === 'string' ? q : q.question
);

export const INITIAL_TOOL_STATE: { analysis: RiskAnalysisResult } = {
    analysis: {
        dsgvoRisk: { level: 'Unbewertet', summary: 'Noch keine Bewertung vorhanden.', details: { zweck: '-', rechtsgrundlage: '-', verantwortlicher: '-' } },
        aiActRisk: { level: 'Unbewertet', summary: 'Noch keine Bewertung vorhanden.', details: '-' },
        ismsRisk: { level: 'Unbewertet', summary: 'Noch keine Bewertung vorhanden.', details: { controls: '-', nis2: '-' } },
        recommendedActions: []
    }
};
