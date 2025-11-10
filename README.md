# 🧭 KI & DSGVO Kompass

> Kostenlose Erstbewertung von KI-Systemen nach DSGVO, EU AI Act & ISO 27001

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## 🎯 Features

- ✅ **API-Key-frei:** Keine externen API-Calls mehr - alle Daten bleiben im Browser
- ⚡ **Schnell:** Analyse in < 10ms (regelbasiert, keine Netzwerk-Latenz)
- 🇩🇪 **DSGVO-konform:** Keine Datenübermittlung an Dritte
- 🏭 **NIS2-ready:** Spezielle Hinweise für kritische Infrastrukturen
- 📊 **Transparent:** Regelbasierte Entscheidungen - jede Bewertung ist nachvollziehbar
- 🆓 **Open Source:** MIT License (empfohlen)

## 🚀 Quick Start

### Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   npm run dev
   ```

3. Open your browser:
   ```
   http://localhost:5173
   ```

**Hinweis:** Keine API-Keys mehr erforderlich! Die App verwendet eine regelbasierte Analyse-Engine.

## 📋 Use Cases

- **KMUs** bei der KI-Tool-Bewertung
- **Kommunale Einrichtungen** (Energieversorger, Stadtwerke)
- **Datenschutzbeauftragte** für Ersteinschätzungen
- **Rechtsabteilungen** zur Risiko-Dokumentation

## 🏗️ Technologie

- **React 19** + TypeScript
- **Tailwind CSS** (via CDN)
- **Regelbasierte Analyse-Engine** (kein LLM)
- **localStorage** für Persistenz

## 📚 Dokumentation

- [Milestone Plan](MILESTONE_PLAN_Option_B%20(1).md) - Vollständiger Implementierungsplan
- [Project Documentation](documentation.md) - Technische Dokumentation
- [Decision Logic](DECISION_LOGIC.md) - Entscheidungslogik für Auditoren
- [Test Validation](TEST_VALIDATION.md) - Test-Validierungsbericht

## 🎯 Wie es funktioniert

1. **Wizard:** Beantworten Sie 7 Fragen zu Ihrem KI-Tool
2. **Analyse:** Regelbasierte Engine bewertet DSGVO, EU AI Act & ISO 27001
3. **Ergebnis:** Detaillierte Risikobewertung mit Handlungsempfehlungen
4. **Report:** Markdown-Report zum Download

## 🔄 Migration von Gemini API

Die App wurde im November 2025 von einer Gemini-API-basierten Lösung auf eine **regelbasierte Analyse-Engine** migriert:

**Vorteile:**
- ✅ Keine API-Keys erforderlich
- ✅ Keine Kosten für API-Calls
- ✅ Keine Datenübermittlung an Dritte (DSGVO-konform)
- ✅ Deterministische Ergebnisse (reproduzierbar)
- ✅ Schnellere Performance (< 10ms statt ~2-5s)
- ✅ Vollständige Nachvollziehbarkeit

**Legacy:** `geminiService.ts` bleibt als Fallback erhalten.

## 📦 Build & Deployment

### Build für Produktion

```bash
npm run build
```

### Preview lokal

```bash
npm run preview
```

### Deployment

Die App kann auf folgenden Plattformen deployed werden:
- **Vercel**
- **Netlify**
- **GitHub Pages**

Als statische Site (HTML, CSS, JS) - keine Backend-Infrastruktur erforderlich!

## ⚖️ Lizenz

MIT License - siehe [LICENSE.md](LICENSE.md)

## ⚠️ Disclaimer

Dieses Tool bietet eine **regelbasierte Ersteinschätzung** und ersetzt keine professionelle Rechts- oder Datenschutzberatung. Für verbindliche Auskünfte konsultieren Sie bitte einen Datenschutzbeauftragten oder Rechtsanwalt.

## 🤝 Contributing

Beiträge sind willkommen! Siehe [CONTRIBUTING.md](CONTRIBUTING.md) für Details.

---

**Made with ❤️ for German compliance**
