import { Injectable, computed, signal } from '@angular/core';
import {
  ArchitectureSelection,
  DEFAULT_ROUTE_ID,
  FitResult,
  OPTION_CATALOG,
  PROJECT_STEP,
  ProjectTypeId,
  ROUTES,
  STEP_DEFS,
  StepOption,
  WizardStep,
  evaluateFit
} from '../models/architecture.models';

export interface ChosenItem {
  step: WizardStep;
  option: StepOption;
}

interface CustomOption {
  id: string;
  name: string;
  category: string;
}

/**
 * Fuente única de verdad: el wizard escribe aquí y el canvas 3D lee de aquí.
 *
 * - Paso 0 = tipo de proyecto (`routeId`). Los pasos siguientes salen de la ruta elegida.
 * - `selection`: categoría → id de opción. Al entrar a un paso sin elección previa se
 *   preselecciona la recomendada (o la primera), así "Continuar" siempre tiene algo válido.
 * - `reached`: paso más lejano alcanzado; el stepper solo permite saltar hasta ahí.
 */
@Injectable({ providedIn: 'root' })
export class ArchitectureStateService {
  readonly routes = ROUTES;

  readonly routeId = signal<ProjectTypeId>(DEFAULT_ROUTE_ID);
  readonly selection = signal<ArchitectureSelection>({});
  readonly customOptions = signal<Record<string, CustomOption>>({});
  readonly step = signal(0);
  readonly reached = signal(0);
  readonly direction = signal<1 | -1>(1);
  readonly isBuilt = signal(false);

  readonly route = computed(() => ROUTES.find(r => r.id === this.routeId()) ?? ROUTES[0]);

  readonly steps = computed<WizardStep[]>(() => {
    const custom = this.customOptions();
    return [
      PROJECT_STEP,
      ...this.route().steps.map(({ category, options }) => {
        const baseOptions = options.map(id => OPTION_CATALOG[id]);
        const customOpt = custom[category];
        const withCustom = customOpt
          ? [...baseOptions, this.makeCustomOption(customOpt)]
          : baseOptions;
        return {
          ...STEP_DEFS[category],
          category,
          options: withCustom
        };
      })
    ];
  });

  private makeCustomOption(c: CustomOption): StepOption {
    return {
      id: c.id,
      name: c.name,
      description: 'Tecnología personalizada',
      tags: ['Personalizada'],
      iconUrl: 'https://cdn.simpleicons.org/adguard/FFFFFF',
      analogy: 'Tu propia elección fuera del catálogo.',
      metrics: { complexity: 'Media', scalability: 'Depende de ti', cost: 'Variable' }
    };
  }

  readonly activeStep = computed(() => this.steps()[this.step()]);
  readonly isLastStep = computed(() => this.step() === this.steps().length - 1);

  /** Opción elegida en el paso activo (en el paso 0, el tipo de proyecto). */
  readonly selectedId = computed(() => {
    const step = this.activeStep();
    return step.category === 'project' ? this.routeId() : (this.selection()[step.category] ?? '');
  });

  readonly selectedOption = computed<StepOption>(() => {
    const options = this.activeStep().options;
    const id = this.selectedId();
    return options.find(o => o.id === id) ?? options[0];
  });

  /* ───────────── Recomendaciones dinámicas ───────────── */

  private readonly context = computed<Record<string, string>>(() => ({
    route: this.routeId(),
    ...this.selection()
  }));

  /** Encaje de cada opción del paso activo, calculado con las `affinities` del catálogo. */
  readonly fits = computed<Record<string, FitResult>>(() => {
    const context = this.context();
    const result: Record<string, FitResult> = {};
    for (const option of this.activeStep().options) {
      result[option.id] = evaluateFit(option, context);
    }
    return result;
  });

  /** Motivo de encaje de cualquier opción (no solo las del paso activo). */
  reasonFor(option: StepOption): string {
    return evaluateFit(option, this.context()).reason;
  }

  /** Solo hay recomendada si una opción supera claramente a las demás (el paso 0 nunca recomienda). */
  readonly recommendedId = computed<string | null>(() => {
    if (this.activeStep().category === 'project') return null;
    const [top, second] = Object.entries(this.fits()).sort((a, b) => b[1].score - a[1].score);
    return top && top[1].score > 0 && top[1].score > (second?.[1].score ?? 0) ? top[0] : null;
  });

  /* ───────────── Resumen ───────────── */

  /** Elecciones confirmadas, en el orden del flujo (sin el paso 0). */
  readonly chosen = computed<ChosenItem[]>(() => {
    const selection = this.selection();
    const custom = this.customOptions();
    return this.steps()
      .slice(1)
      .flatMap(step => {
        const selectedId = selection[step.category];
        if (!selectedId) return [];
        const option = step.options.find(o => o.id === selectedId);
        return option ? [{ step, option }] : [];
      });
  });

  /* ───────────── Acciones ───────────── */

  select(id: string): void {
    const step = this.activeStep();
    if (this.isBuilt() || !step.options.some(o => o.id === id)) return;

    if (step.category === 'project') {
      if (id === this.routeId()) return;
      // Otra ruta = otros pasos y opciones: se descarta lo anterior.
      this.routeId.set(id as ProjectTypeId);
      this.selection.set({});
      this.customOptions.set({});
      this.reached.set(0);
      this.step.set(0);
      this.isBuilt.set(false);
    } else if (id.startsWith('custom_')) {
      // Ya existe la custom option, solo seleccionar
      this.selection.update(s => ({ ...s, [step.category]: id }));
    } else {
      this.selection.update(s => ({ ...s, [step.category]: id }));
    }
  }

  /** Selecciona una tecnología personalizada: pide nombre y la guarda. */
  async selectCustom(category: string): Promise<void> {
    const name = prompt(`Nombre de tu tecnología para ${category}:`);
    if (!name?.trim()) return;
    const id = `custom_${category}_${Date.now()}`;
    const custom = this.customOptions();
    custom[category] = { id, name: name.trim(), category };
    this.customOptions.set({ ...custom });
    this.selection.update(s => ({ ...s, [category]: id }));
  }

  /** Avanza al siguiente paso; en el último, muestra el resultado final. */
  next(): void {
    if (this.isBuilt()) return;
    this.direction.set(1);

    if (this.isLastStep()) {
      this.isBuilt.set(true);
    } else {
      this.enterStep(this.step() + 1);
    }
  }

  back(): void {
    if (this.isBuilt() || this.step() === 0) return;
    this.direction.set(-1);
    this.enterStep(this.step() - 1);
  }

  /** Salto desde el stepper (o desde la vista final): solo hasta el paso más lejano alcanzado. */
  goToStep(index: number): void {
    if (index < 0 || index >= this.steps().length || index > this.reached()) return;
    if (index === this.step() && !this.isBuilt()) return;

    this.direction.set(index > this.step() ? 1 : -1);
    this.isBuilt.set(false);
    this.enterStep(index);
  }

  /** Vuelve al inicio conservando lo elegido. */
  reset(): void {
    this.direction.set(-1);
    this.isBuilt.set(false);
    this.enterStep(0);
  }

  /**
   * Loads a complete, valid stack without walking the wizard.
   * Used by the guide when a chapter opens the map with an example.
   */
  buildPreset(routeId: ProjectTypeId, selection: ArchitectureSelection): void {
    const route = ROUTES.find(item => item.id === routeId) ?? ROUTES[0];
    this.routeId.set(route.id);

    const next: ArchitectureSelection = {};
    for (const step of route.steps) {
      const requested = selection[step.category];
      next[step.category] = requested && step.options.includes(requested) ? requested : step.options[0];
    }

    this.selection.set(next);
    this.direction.set(1);
    this.isBuilt.set(true);
    const last = this.steps().length - 1;
    this.step.set(last);
    this.reached.set(last);
  }

  private enterStep(index: number): void {
    this.step.set(index);
    this.reached.update(r => Math.max(r, index));

    const step = this.steps()[index];
    if (step.category !== 'project' && !this.selection()[step.category]) {
      const fallback = step.options[0]?.id;
      const pick = this.recommendedId() ?? fallback;
      if (pick) this.selection.update(s => ({ ...s, [step.category]: pick }));
    }
  }
}