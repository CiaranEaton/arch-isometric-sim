import { Injectable, computed, signal } from '@angular/core';
import {
  FlowModel,
  FlowPhase,
  FlowPhaseTotals,
  FlowScenario,
  FlowScenarioId,
  FlowStep,
  HOP_KIND_META,
  HOP_PHASES,
  Hop,
  HopKind,
  PHASE_LABEL
} from '../models/flow.models';
import { summarizeFlow } from '../models/flow-scenarios';

export interface FlowPhaseRow {
  key: FlowPhase;
  label: string;
  ms: number;
  color: string;
}

export interface FlowLegendRow {
  kind: HopKind;
  label: string;
  color: string;
}

const PHASE_COLORS: Record<FlowPhase, string> = {
  dns: '#f472b6',
  connection: '#a78bfa',
  auth: '#f59e0b',
  server: '#34d399',
  download: '#e2e8f0'
};

const MIN_HOP_MS = 420;
const MAX_HOP_MS = 1800;
const HOP_TIME_SCALE = 6;
const STEP_START_EPSILON = 0.12;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** How long a hop stays on screen once the "real" milliseconds are scaled for playback. */
export const hopVisualMs = (hop: Hop, speed: number): number =>
  clamp(hop.ms * HOP_TIME_SCALE, MIN_HOP_MS, MAX_HOP_MS) / Math.max(0.1, speed);

/**
 * Playback state for the 3D flow map. It knows nothing about Three.js or the wizard:
 * the canvas feeds it a `FlowModel` and drives `tick(dt)`, the HUD reads its signals.
 */
@Injectable({ providedIn: 'root' })
export class FlowPlayerService {
  readonly speeds = [0.5, 1, 2] as const;

  readonly model = signal<FlowModel | null>(null);
  readonly scenarioId = signal<FlowScenarioId>('first-load');
  readonly playing = signal(false);
  readonly speed = signal(1);

  /** Scenario requested before the canvas has loaded a model (guide → map). */
  private readonly pendingScenario = signal<FlowScenarioId | null>(null);

  /** Index inside the flattened hop list of the active scenario. */
  readonly hopIndex = signal(0);
  /** 0..1 progress inside the current hop. */
  readonly hopProgress = signal(0);

  readonly scenarios = computed<FlowScenario[]>(() => this.model()?.scenarios ?? []);

  readonly scenario = computed<FlowScenario | null>(() => {
    const scenarios = this.scenarios();
    return scenarios.find(item => item.id === this.scenarioId()) ?? scenarios[0] ?? null;
  });

  readonly steps = computed<FlowStep[]>(() => this.scenario()?.steps ?? []);

  readonly hops = computed<Hop[]>(() => this.steps().flatMap(step => step.hops));

  readonly totalMs = computed(() =>
    this.hops().reduce((total, hop) => total + hop.ms, 0)
  );

  readonly phaseTotals = computed<FlowPhaseTotals>(() => summarizeFlow(this.steps()));

  readonly phaseRows = computed<FlowPhaseRow[]>(() => {
    const totals = this.phaseTotals();
    return HOP_PHASES.filter(phase => totals[phase] > 0).map(phase => ({
      key: phase,
      label: PHASE_LABEL[phase],
      ms: totals[phase],
      color: PHASE_COLORS[phase]
    }));
  });

  readonly legend = computed<FlowLegendRow[]>(() => {
    const seen = new Set<HopKind>();
    for (const hop of this.hops()) seen.add(hop.kind);
    return [...seen].map(kind => ({ kind, label: HOP_KIND_META[kind].label, color: HOP_KIND_META[kind].color }));
  });

  readonly hopStarts = computed<number[]>(() => {
    const starts: number[] = [];
    let offset = 0;
    for (const step of this.steps()) {
      starts.push(offset);
      offset += step.hops.length;
    }
    return starts;
  });

  readonly currentStepIndex = computed(() => {
    const starts = this.hopStarts();
    const index = this.hopIndex();
    let found = 0;
    for (let i = 0; i < starts.length; i++) {
      if (index >= starts[i]) found = i;
    }
    return found;
  });

  readonly currentStep = computed<FlowStep | null>(
    () => this.steps()[this.currentStepIndex()] ?? null
  );

  readonly currentHop = computed<Hop | null>(() => this.hops()[this.hopIndex()] ?? null);

  readonly finished = computed(() => {
    const hops = this.hops();
    return hops.length > 0 && this.hopIndex() >= hops.length;
  });

  readonly elapsedMs = computed(() => {
    const hops = this.hops();
    const index = Math.min(this.hopIndex(), hops.length);
    let elapsed = 0;
    for (let i = 0; i < index; i++) elapsed += hops[i].ms;
    if (index < hops.length) elapsed += hops[index].ms * this.hopProgress();
    return Math.round(elapsed);
  });

  readonly progress = computed(() => {
    const total = this.totalMs();
    return total > 0 ? clamp(this.elapsedMs() / total, 0, 1) : 0;
  });

  /** Replace the model and start the most representative scenario. */
  load(model: FlowModel): void {
    this.model.set(model);
    const requested = this.pendingScenario();
    this.pendingScenario.set(null);
    const preferred =
      model.scenarios.find(scenario => scenario.id === requested) ??
      model.scenarios.find(scenario => scenario.id === 'first-load') ??
      model.scenarios[0] ??
      null;
    this.scenarioId.set(preferred?.id ?? 'first-load');
    this.hopIndex.set(0);
    this.hopProgress.set(0);
    this.playing.set(!!preferred && preferred.steps.some(step => step.hops.length > 0));
  }

  selectScenario(id: FlowScenarioId): void {
    if (!this.model()) {
      this.pendingScenario.set(id);
      this.scenarioId.set(id);
      return;
    }
    this.scenarioId.set(id);
    this.restart();
  }

  /** Remembers a scenario for the next `load`, even if a previous model is still cached. */
  requestScenario(id: FlowScenarioId): void {
    this.pendingScenario.set(id);
    this.scenarioId.set(id);
  }

  play(): void {
    if (this.finished()) {
      this.restart();
      return;
    }
    if (!this.hops().length) return;
    this.playing.set(true);
  }

  pause(): void {
    this.playing.set(false);
  }

  toggle(): void {
    if (this.playing()) this.pause();
    else this.play();
  }

  restart(): void {
    this.hopIndex.set(0);
    this.hopProgress.set(0);
    this.playing.set(this.hops().length > 0);
  }

  setSpeed(speed: number): void {
    if (speed <= 0) return;
    this.speed.set(speed);
  }

  jumpToHop(index: number): void {
    const length = this.hops().length;
    this.hopIndex.set(clamp(Math.round(index), 0, length));
    this.hopProgress.set(0);
  }

  jumpToStep(index: number): void {
    const starts = this.hopStarts();
    if (!starts.length) return;
    this.jumpToHop(starts[clamp(Math.round(index), 0, starts.length - 1)]);
  }

  nextStep(): void {
    const starts = this.hopStarts();
    const next = starts.find(start => start > this.hopIndex());
    if (next === undefined) {
      this.hopIndex.set(this.hops().length);
      this.hopProgress.set(0);
      this.playing.set(false);
      return;
    }
    this.jumpToHop(next);
  }

  prevStep(): void {
    const starts = this.hopStarts();
    if (!starts.length) return;
    const current = starts[this.currentStepIndex()];
    const atStart = this.hopIndex() === current && this.hopProgress() < STEP_START_EPSILON;
    const target = atStart ? Math.max(0, this.currentStepIndex() - 1) : this.currentStepIndex();
    this.jumpToHop(starts[target]);
  }

  /**
   * Advance playback by `dtMs` of wall time.
   * Durations are visual (not the real latency) so the animation stays watchable.
   */
  tick(dtMs: number): void {
    if (!this.playing()) return;
    const hops = this.hops();
    if (!hops.length) {
      this.playing.set(false);
      return;
    }

    let remaining = Math.max(0, dtMs);
    let index = this.hopIndex();
    let progress = this.hopProgress();

    while (remaining > 0 && index < hops.length) {
      const duration = hopVisualMs(hops[index], this.speed());
      const untilEnd = (1 - progress) * duration;

      if (remaining < untilEnd) {
        progress += remaining / duration;
        remaining = 0;
      } else {
        remaining -= untilEnd;
        index += 1;
        progress = 0;
      }
    }

    if (index >= hops.length) {
      this.hopIndex.set(hops.length);
      this.hopProgress.set(0);
      this.playing.set(false);
      return;
    }

    this.hopIndex.set(index);
    this.hopProgress.set(progress);
  }
}
