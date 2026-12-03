import { ChangeDetectionStrategy, Component, HostListener, computed, inject } from '@angular/core';
import { LAYERS, layerColor } from '../../models/architecture.models';
import { FlowNode } from '../../models/flow.models';
import { ArchitectureStateService } from '../../services/architecture-state.service';
import { FlowPlayerService } from '../../services/flow-player.service';
import { PieceDetailService } from '../../services/piece-detail.service';

const FLOW_ROLE_BY_CATEGORY: Record<string, FlowNode['role']> = {
  client: 'user',
  domain: 'dns',
  devops: 'hosting',
  frontend: 'frontend',
  mobile: 'frontend',
  auth: 'auth',
  backend: 'backend',
  database: 'database'
};

const FLOW_ROLE_LABEL: Record<FlowNode['role'], string> = {
  user: 'Cliente',
  dns: 'DNS',
  hosting: 'Hosting',
  edge: 'Cómputo en edge',
  cdn: 'CDN',
  frontend: 'Frontend',
  auth: 'Autenticación',
  gateway: 'Gateway',
  backend: 'Backend',
  database: 'Base de datos',
  cache: 'Caché',
  load_balancer: 'Balanceador',
  sessions: 'Estado de sesiones',
  objects: 'Objetos'
};

@Component({
  selector: 'app-piece-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (view(); as v) {
      <aside
        class="flex max-h-full flex-col gap-4 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl transition-all duration-300 lg:w-[380px]"
        aria-labelledby="piece-detail-title"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div class="min-w-0">
            <span 
              class="inline-flex items-center rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider mb-2"
              [style.backgroundColor]="v.color + '20'"
              [style.color]="v.color"
              [style.border]="'1px solid ' + v.color + '40'"
            >
              {{ v.layerLabel }}
            </span>
            <h2 id="piece-detail-title" class="text-xl font-bold text-white leading-tight">{{ v.option.name }}</h2>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
            aria-label="Cerrar detalle"
            (click)="detail.close()"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        @if (flowTrace(); as trace) {
          <section class="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3">
            <h3 class="text-xs font-semibold uppercase tracking-wide text-cyan-300">En el flujo · {{ trace.roleLabel }}</h3>
            <p class="mt-1 text-xs text-slate-400">{{ trace.node.label }}</p>
            @if (trace.entries.length) {
              <ol class="mt-3 flex flex-col gap-2">
                @for (entry of trace.entries; track entry.index) {
                  <li>
                    <button type="button" class="w-full rounded-lg border border-white/5 bg-slate-950/40 p-2 text-left transition hover:border-cyan-400/30"
                      (click)="replayHop(entry.index)">
                      <span class="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        {{ entry.direction }} {{ entry.peer }} · {{ entry.stepTitle }}
                      </span>
                      <span class="mt-1 block text-xs font-medium text-cyan-100">{{ entry.label }}</span>
                      <span class="mt-0.5 block text-[11px] leading-relaxed text-slate-400">{{ entry.note }}</span>
                    </button>
                  </li>
                }
              </ol>
            } @else {
              <p class="mt-2 text-xs text-slate-400">Este nodo no participa en el escenario seleccionado.</p>
            }
          </section>
        }

        <!-- Descripción -->
        <p class="text-sm leading-relaxed text-slate-300">{{ v.option.description }}</p>

        <!-- Analogía -->
        @if (v.option.analogy) {
          <section class="rounded-xl border border-white/10 bg-white/5 p-3">
            <h3 class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">En simple</h3>
            <p class="text-sm leading-relaxed text-slate-300">{{ v.option.analogy }}</p>
          </section>
        }

        <!-- Tags -->
        <ul class="flex flex-wrap gap-1.5" aria-label="Características">
          @for (tag of v.option.tags; track tag) {
            <li class="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300">{{ tag }}</li>
          }
        </ul>

        <!-- Métricas (NUEVO) -->
        @if (v.option.metrics; as metrics) {
          <div class="grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-black/20 p-3">
            <div class="flex flex-col gap-1">
              <span class="text-[10px] uppercase text-slate-500 font-semibold">Complejidad</span>
              <span class="text-xs font-medium" [class.text-amber-400]="metrics.complexity === 'Alta'" [class.text-emerald-400]="metrics.complexity === 'Baja'" [class.text-cyan-400]="metrics.complexity === 'Media'">{{ metrics.complexity }}</span>
            </div>
            <div class="flex flex-col gap-1 border-x border-white/5 px-2">
              <span class="text-[10px] uppercase text-slate-500 font-semibold">Escalabilidad</span>
              <span class="text-xs font-medium text-slate-300">{{ metrics.scalability }}</span>
            </div>
            <div class="flex flex-col gap-1 pl-1">
              <span class="text-[10px] uppercase text-slate-500 font-semibold">Costo</span>
              <span class="text-xs font-medium text-slate-300">{{ metrics.cost }}</span>
            </div>
          </div>
        }

        <!-- Por qué encaja -->
        @if (v.reason) {
          <section class="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
            <h3 class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-cyan-400">
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Por qué encaja
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed text-slate-300">{{ v.reason }}</p>
          </section>
        }

        <!-- Mejores Prácticas (NUEVO) -->
        @if (v.option.bestPractices?.length) {
          <section>
            <h3 class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-400 mb-2">
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Pro-Tips
            </h3>
            <ul class="flex flex-col gap-2">
              @for (tip of v.option.bestPractices; track tip) {
                <li class="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                  <span class="text-emerald-500 mt-0.5">▹</span>
                  <span>{{ tip }}</span>
                </li>
              }
            </ul>
          </section>
        }

        <!-- Alternativas -->
        @if (v.alternatives.length) {
          <section class="mt-auto pt-2">
            <h3 class="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Otras opciones</h3>
            <div class="flex flex-wrap gap-1.5">
              @for (name of v.alternatives; track name) {
                <span class="rounded-md border border-white/5 bg-white/5 px-2 py-1 text-[10px] text-slate-400">{{ name }}</span>
              }
            </div>
          </section>
        }
      </aside>
    } @else if (flowTrace(); as trace) {
      <aside class="flex max-h-full flex-col gap-4 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/80 p-5 text-slate-100 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl lg:w-[380px]"
        aria-labelledby="flow-node-title">
        <div class="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-300">{{ trace.roleLabel }}</span>
            <h2 id="flow-node-title" class="mt-1 text-xl font-bold">{{ trace.node.label }}</h2>
          </div>
          <button type="button" class="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Cerrar detalle" (click)="detail.close()">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        @if (trace.entries.length) {
          <ol class="flex flex-col gap-2">
            @for (entry of trace.entries; track entry.index) {
              <li>
                <button type="button" class="w-full rounded-lg border border-white/5 bg-slate-950/40 p-3 text-left transition hover:border-cyan-400/30"
                  (click)="replayHop(entry.index)">
                  <span class="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {{ entry.direction }} {{ entry.peer }} · {{ entry.stepTitle }}
                  </span>
                  <span class="mt-1 block text-xs font-medium text-cyan-100">{{ entry.label }}</span>
                  <span class="mt-0.5 block text-[11px] leading-relaxed text-slate-400">{{ entry.note }}</span>
                </button>
              </li>
            }
          </ol>
        } @else {
          <p class="text-sm leading-relaxed text-slate-300">Este nodo no participa en el escenario seleccionado.</p>
        }
      </aside>
    }
  `
})
export class PieceDetailComponent {
  private readonly state = inject(ArchitectureStateService);
  private readonly player = inject(FlowPlayerService);
  protected readonly detail = inject(PieceDetailService);

  protected readonly flowTrace = computed(() => {
    const category = this.detail.selected();
    const role = category ? FLOW_ROLE_BY_CATEGORY[category] : undefined;
    const model = this.player.model();
    if (!role || !model) return null;

    const node = model.nodes.find(item => item.role === role);
    if (!node) return null;

    const entries: {
      index: number;
      direction: string;
      peer: string;
      stepTitle: string;
      label: string;
      note: string;
    }[] = [];
    let index = 0;
    for (const step of this.player.steps()) {
      for (const hop of step.hops) {
        if (hop.from === role || hop.to === role) {
          const peerRole = hop.from === role ? hop.to : hop.from;
          const peer = model.nodes.find(item => item.key === peerRole)?.label ?? peerRole;
          entries.push({
            index,
            direction: hop.from === role ? 'Envía a' : 'Recibe de',
            peer,
            stepTitle: step.title,
            label: hop.label,
            note: hop.note
          });
        }
        index++;
      }
    }

    return { node, roleLabel: FLOW_ROLE_LABEL[role], entries };
  });

  protected readonly view = computed(() => {
    const category = this.detail.selected();
    const item = category ? this.state.chosen().find(c => c.step.category === category) : undefined;
    if (!item) return null;

    return {
      option: item.option,
      color: layerColor(item.step.layer),
      layerLabel: item.step.layer === 'workspace' ? 'Estructura' : (LAYERS.find(l => l.id === item.step.layer)?.label ?? ''),
      reason: this.state.reasonFor(item.option),
      alternatives: item.step.options.filter(o => o.id !== item.option.id).map(o => o.name)
    };
  });

  @HostListener('window:keydown.escape')
  protected onEscape(): void {
    this.detail.close();
  }

  protected replayHop(index: number): void {
    this.player.jumpToHop(index);
    this.player.play();
  }
}