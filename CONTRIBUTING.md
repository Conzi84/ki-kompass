# Contributing to KI & DSGVO Kompass

Vielen Dank für Ihr Interesse an diesem Projekt! Wir freuen uns über Beiträge.

## 🎯 Projektziel

KI & DSGVO Kompass ist ein regelbasiertes Tool zur Erstbewertung von KI-Systemen nach DSGVO, EU AI Act und ISO 27001. Das Projekt verfolgt folgende Prinzipien:

- **DSGVO-konform:** Keine Datenübermittlung an Dritte
- **Regelbasiert:** Deterministische, nachvollziehbare Entscheidungen
- **Transparent:** Vollständige Dokumentation der Entscheidungslogik
- **Open Source:** MIT License

## 🤝 Wie Sie beitragen können

### 1. Fehler melden (Bug Reports)

Wenn Sie einen Fehler finden:

1. Prüfen Sie, ob der Fehler bereits in den Issues gemeldet wurde
2. Erstellen Sie ein neues Issue mit:
   - Klarer Beschreibung des Problems
   - Schritten zur Reproduktion
   - Erwartetem vs. tatsächlichem Verhalten
   - Browser/Umgebung (falls relevant)

### 2. Feature-Vorschläge

Für neue Features:

1. Erstellen Sie ein Issue mit dem Label "enhancement"
2. Beschreiben Sie:
   - Den Use Case
   - Den erwarteten Nutzen
   - Mögliche Implementierungsansätze (optional)

### 3. Code-Beiträge

#### Voraussetzungen

- Node.js (Version 18+)
- npm oder yarn
- Git

#### Workflow

1. **Fork** das Repository
2. **Clone** Ihren Fork:
   ```bash
   git clone https://github.com/IHR-USERNAME/ki-&-dsgvo-kompass.git
   cd ki-&-dsgvo-kompass
   ```
3. **Branch** erstellen:
   ```bash
   git checkout -b feature/mein-feature
   # oder
   git checkout -b fix/mein-bugfix
   ```
4. **Dependencies installieren**:
   ```bash
   npm install
   ```
5. **Entwicklungsserver starten**:
   ```bash
   npm run dev
   ```
6. **Änderungen vornehmen** und testen
7. **Build testen**:
   ```bash
   npm run build
   ```
8. **Commit** mit aussagekräftiger Nachricht:
   ```bash
   git commit -m "feat: Beschreibung des Features"
   # oder
   git commit -m "fix: Beschreibung des Bugfixes"
   ```
9. **Push** zu Ihrem Fork:
   ```bash
   git push origin feature/mein-feature
   ```
10. **Pull Request** erstellen auf GitHub

#### Commit-Messages

Wir verwenden [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Neue Funktion
- `fix:` Bugfix
- `docs:` Dokumentation
- `refactor:` Code-Refactoring
- `test:` Tests
- `chore:` Wartungsarbeiten

Beispiele:
- `feat: Add support for new risk category`
- `fix: Correct EU AI Act risk calculation for Q3+Q4`
- `docs: Update decision logic documentation`

## 📋 Code-Standards

### TypeScript

- **Strikte Typisierung:** Vermeiden Sie `any`, verwenden Sie spezifische Types
- **Interfaces:** Für Objekt-Strukturen
- **Types:** Für Unions, Intersections, etc.
- **JSDoc:** Für öffentliche Funktionen und komplexe Logik

### React

- **Functional Components:** Verwenden Sie Hooks statt Klassen
- **Type Safety:** Props mit TypeScript Interfaces definieren
- **Performance:** `useMemo` und `useCallback` bei Bedarf

### Rule Engines

- **Determinismus:** Regel-Engines müssen deterministisch sein (gleiche Inputs = gleiche Outputs)
- **Dokumentation:** Entscheidungslogik muss in `DECISION_LOGIC.md` dokumentiert werden
- **Tests:** Neue Regel-Pfade müssen in `TEST_VALIDATION.md` validiert werden

### Dateistruktur

```
services/
├── hybridAnalysisService.ts    # Hauptorchestrator
├── ruleEngines/
│   ├── dsgvoRules.ts          # DSGVO Rule Engine
│   ├── aiActRules.ts          # EU AI Act Rule Engine
│   ├── ismsRules.ts           # ISMS Rule Engine
│   └── recommendationRules.ts # Recommendations Engine
└── types/
    └── ruleTypes.ts            # Shared Types & Helpers
```

## 🧪 Testing

### Manuelle Tests

Vor jedem Pull Request:

1. **Build-Test:**
   ```bash
   npm run build
   ```

2. **Preview-Test:**
   ```bash
   npm run preview
   ```

3. **Funktionale Tests:**
   - Alle 7 Wizard-Fragen durchgehen
   - Verschiedene Kombinationen testen
   - Risikobewertungen prüfen
   - Markdown-Report generieren und prüfen

### Test-Matrix

Für Änderungen an Rule Engines:

- Prüfen Sie die Test-Matrix in `TEST_VALIDATION.md`
- Stellen Sie sicher, dass alle relevanten Testfälle (T01-T10) weiterhin funktionieren
- Dokumentieren Sie neue Testfälle bei Bedarf

## 📚 Dokumentation

### Code-Dokumentation

- **JSDoc:** Für alle öffentlichen Funktionen
- **Inline-Kommentare:** Für komplexe Entscheidungslogik
- **README:** Für Setup und Quick Start

### Projekt-Dokumentation

- **documentation.md:** Technische Architektur
- **DECISION_LOGIC.md:** Entscheidungslogik für Auditoren
- **TEST_VALIDATION.md:** Test-Validierungsbericht

Bei Änderungen an der Entscheidungslogik:

1. Aktualisieren Sie `DECISION_LOGIC.md`
2. Aktualisieren Sie `TEST_VALIDATION.md` (falls neue Testfälle)
3. Aktualisieren Sie `documentation.md` (falls Architektur-Änderungen)

## ⚖️ Rechtliche Aspekte

### DSGVO-Konformität

- **Keine externen API-Calls:** Alle Analysen müssen lokal im Browser laufen
- **Keine Datenübermittlung:** Keine Tracking-Tools, keine Analytics ohne Einwilligung
- **Transparenz:** Entscheidungslogik muss vollständig dokumentiert sein

### EU AI Act

- **Aktuelle Rechtslage:** Regel-Engines müssen der aktuellen EU AI Act-Version entsprechen
- **Dokumentation:** Risikoklassifizierungen müssen mit Artikeln des EU AI Act begründet werden

## 🚫 Was nicht beitragen

- **Externe API-Integrationen:** Keine LLM-APIs, keine Cloud-Services
- **Tracking/Analytics:** Keine Google Analytics, keine Cookies ohne Einwilligung
- **Proprietäre Abhängigkeiten:** Nur Open-Source-Dependencies

## 📝 Pull Request Checkliste

Vor dem Einreichen eines Pull Requests:

- [ ] Code kompiliert ohne Fehler (`npm run build`)
- [ ] Alle relevanten Tests durchgeführt
- [ ] Dokumentation aktualisiert (falls nötig)
- [ ] Commit-Messages folgen Conventional Commits
- [ ] Keine Console-Logs oder Debug-Code
- [ ] TypeScript-Typen korrekt definiert
- [ ] Keine Breaking Changes (oder dokumentiert)

## 🎓 Ressourcen

- [DSGVO (GDPR)](https://gdpr.eu/)
- [EU AI Act](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
- [ISO 27001:2022](https://www.iso.org/standard/27001)
- [NIS2 Directive](https://digital-strategy.ec.europa.eu/en/policies/nis-directive)

## 📧 Fragen?

Bei Fragen oder Unsicherheiten:

1. Erstellen Sie ein Issue mit dem Label "question"
2. Beschreiben Sie Ihr Anliegen klar
3. Wir antworten so schnell wie möglich

---

**Vielen Dank für Ihren Beitrag! 🙏**

