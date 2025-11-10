/**
 * Decision Trace System - Nachvollziehbare Entscheidungslogik
 * 
 * Ermöglicht vollständige Dokumentation aller Regel-Entscheidungen
 * für Auditoren und rechtliche Prüfung.
 * 
 * Stand: 08. November 2025
 */

export type TraceStep = {
  engine: "DSGVO" | "AI_ACT" | "ISMS" | "SYSTEM";
  ruleId: string;
  fired: boolean;
  reason?: string;
  refs?: string[];
  timestamp?: number;
};

/**
 * Decision Trace Klasse
 * 
 * Erfasst alle Entscheidungen der Rule Engines für vollständige Nachvollziehbarkeit.
 * Optional aktivierbar für Performance-Optimierung.
 */
export class DecisionTrace {
  private steps: TraceStep[] = [];
  private enabled: boolean;

  /**
   * @param enabled - Wenn false, werden keine Traces gespeichert (Performance)
   */
  constructor(enabled: boolean = false) {
    this.enabled = enabled;
  }

  /**
   * Fügt einen Trace-Schritt hinzu
   */
  add(step: TraceStep): void {
    if (!this.enabled) return; // Performance-Optimierung

    this.steps.push({
      ...step,
      timestamp: Date.now()
    });
  }

  /**
   * Gibt alle Trace-Schritte als JSON zurück
   */
  toJSON(): TraceStep[] {
    return this.enabled ? [...this.steps] : [];
  }

  /**
   * Gibt nur die ausgelösten Regeln zurück
   */
  getFiredRules(): TraceStep[] {
    return this.enabled ? this.steps.filter(step => step.fired) : [];
  }

  /**
   * Gibt Regeln nach Engine gefiltert zurück
   */
  getRulesByEngine(engine: TraceStep["engine"]): TraceStep[] {
    return this.enabled ? this.steps.filter(step => step.engine === engine) : [];
  }

  /**
   * Gibt die Anzahl der gespeicherten Schritte zurück
   */
  getStepCount(): number {
    return this.steps.length;
  }

  /**
   * Aktiviert/Deaktiviert das Tracing
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Prüft, ob Tracing aktiviert ist
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}

