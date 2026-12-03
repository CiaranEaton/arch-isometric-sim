import { ChangeDetectionStrategy, Component, HostListener, computed, inject, signal, viewChild } from '@angular/core';
import { IsometricCanvasComponent } from './components/isometric-canvas/isometric-canvas';
import { ArchitectureWizardComponent } from './components/architecture-wizard/architecture-wizard';
import { LearnViewComponent } from './components/learn-view/learn-view';
import { PieceDetailComponent } from './components/piece-detail/piece-detail';
import { LayerId, layerColor } from './models/architecture.models';
import { FlowScenarioId } from './models/flow.models';
import { DEMO_PRESET } from './models/learn.models';
import { ArchitectureStateService } from './services/architecture-state.service';
import { FlowPlayerService } from './services/flow-player.service';
import { PieceDetailService } from './services/piece-detail.service';

const FLOW_ORDER: LayerId[] = ['workspace', 'frontend', 'auth', 'backend', 'data', 'infra'];

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IsometricCanvasComponent, ArchitectureWizardComponent, LearnViewComponent, PieceDetailComponent],
  template: `
    <main class="relative h-[100dvh] w-full overflow-hidden font-sans text-slate-100">
      <div class="pointer-events-none absolute inset-0" style="background: radial-gradient(ellipse at 70% 0%, #0b4a5e 0%, #06283d 45%, #03131f 100%);"></div>

      @if (mode() === 'learn') {
        <app-learn-view class="absolute inset-0 block" (openMap)="openMap($event)" (build)="goBuild()" />
      } @else {
        <!-- 3D Canvas: recibe punteros para seleccionar piezas -->
        <div class="absolute inset-0 z-0">
          <app-isometric-canvas />
        </div>

        <!-- Viñeta sutil para dar profundidad -->
        <div class="pointer-events-none absolute inset-0 z-[1]" style="background: radial-gradient(ellipse at 55% 45%, transparent 35%, rgba(1, 12, 20, 0.6) 100%);"></div>

        @if (!state.isBuilt()) {
          <button type="button" class="pointer-events-auto absolute left-4 top-16 z-30 rounded-lg border border-white/10 bg-slate-900/85 px-3 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-xl transition hover:border-cyan-400/40 hover:text-cyan-200 lg:left-[500px] lg:top-[84px]"
            [attr.aria-expanded]="!wizardCollapsed()" (click)="wizardCollapsed.update(value => !value)">
            {{ wizardCollapsed() ? 'Mostrar configuración' : 'Ocultar configuración' }}
          </button>

          @if (!wizardCollapsed()) {
            <!-- WIZARD (Configuración) -->
            <div data-avoid class="absolute inset-x-0 bottom-0 z-20 w-full rounded-t-3xl border-t border-white/10 bg-slate-900/90 backdrop-blur-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]
                        lg:inset-x-auto lg:bottom-6 lg:left-6 lg:top-[84px] lg:h-auto lg:w-[480px] lg:rounded-none lg:border-none lg:bg-transparent lg:shadow-none lg:backdrop-blur-none">
              <app-architecture-wizard class="w-full h-full" />
            </div>
          }
        } @else {
          <div class="pointer-events-none absolute right-4 top-16 z-50 flex gap-2 lg:right-6 lg:top-20" aria-label="Controles de cámara">
            <button type="button" class="pointer-events-auto rounded-lg border border-white/10 bg-slate-900/85 px-3 py-2 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-xl transition hover:border-cyan-400/40 hover:text-white"
              [class.!border-cyan-400/50]="canvas()?.cameraFollow()" [class.!text-cyan-200]="canvas()?.cameraFollow()" [attr.aria-pressed]="canvas()?.cameraFollow()" (click)="canvas()?.followCurrentHop()">
              {{ canvas()?.cameraFollow() ? 'Seguir flujo' : 'Cámara libre' }}
            </button>
            <button type="button" class="pointer-events-auto rounded-lg border border-white/10 bg-slate-900/85 px-3 py-2 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-xl transition hover:border-cyan-400/40 hover:text-white"
              (click)="canvas()?.resetCamera()">
              Vista completa
            </button>
          </div>

          <!-- VISTA RESULTADO -->
          <nav data-avoid class="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-auto lg:left-6 lg:top-[100px] lg:w-[280px] lg:items-start">
            <div class="pointer-events-auto w-full max-w-md px-4 pb-2 lg:px-0 lg:pb-6">
              <button type="button" class="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-slate-900/80 px-4 py-2 text-sm font-semibold text-cyan-300 backdrop-blur-md transition-all hover:bg-cyan-900/50" (click)="reconfigure()">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                Reconfigurar
              </button>
            </div>

            <div class="pointer-events-auto w-full rounded-t-3xl border-t border-white/10 bg-slate-900/90 px-4 pt-4 pb-6 backdrop-blur-2xl lg:rounded-none lg:border-none lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div class="relative flex w-full flex-row gap-3 overflow-x-auto lg:flex-col lg:gap-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <div class="hidden lg:block absolute left-[19px] top-4 bottom-4 w-px bg-slate-700/50"></div>
                @for (item of flow(); track item.step.category) {
                  <div class="relative flex shrink-0 items-center gap-3 lg:w-full">
                    <button type="button" class="group relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 bg-slate-900 transition-all focus-visible:outline-none" [style.border-color]="layerColor(item.step.layer)" [style.box-shadow]="detail.selected() === item.step.category ? '0 0 15px ' + layerColor(item.step.layer) + '80' : 'none'" (click)="detail.toggle(item.step.category)">
                      <img [src]="item.option.iconUrl" class="h-5 w-5 object-contain" alt="" />
                    </button>
                    <button type="button" class="hidden lg:flex flex-col items-start text-left transition-all hover:translate-x-1" (click)="detail.toggle(item.step.category)">
                      <span class="text-[10px] font-bold uppercase tracking-widest" [style.color]="layerColor(item.step.layer)">{{ item.step.menuTitle }}</span>
                      <span class="text-sm font-semibold text-slate-200 leading-tight">{{ item.option.name }}</span>
                    </button>
                  </div>
                }
              </div>
            </div>
          </nav>

          <div [attr.data-avoid]="detail.selected() ? '' : null" class="absolute inset-x-0 bottom-0 z-30 flex max-h-[60dvh] pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-auto lg:right-6 lg:top-1/2 lg:-translate-y-1/2 lg:h-fit lg:max-h-[85vh] lg:w-[380px] lg:pb-0 transition-all duration-300 ease-in-out pointer-events-none"
            [class.opacity-0]="!detail.selected()" [class.translate-y-10]="!detail.selected()" [class.lg:translate-y-0]="!detail.selected()" [class.lg:translate-x-10]="!detail.selected()"
            [class.opacity-100]="detail.selected()" [class.translate-y-0]="detail.selected()" [class.lg:translate-x-0]="detail.selected()" [class.!pointer-events-auto]="detail.selected()">
            <app-piece-detail class="flex min-h-0 w-full" />
          </div>

          @if (player.model()) {
            <!-- HUD del flujo: escenario, transporte y tiempos reales -->
            <section data-avoid="bottom" class="pointer-events-none absolute inset-x-0 bottom-[196px] z-20 flex justify-center px-3 lg:bottom-6">
              <div class="pointer-events-auto w-full max-w-[680px] rounded-2xl border border-white/10 bg-slate-900/85 p-3 shadow-[0_14px_44px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
                <div class="flex flex-wrap items-center gap-2">
                  <div class="flex min-w-0 flex-1 flex-wrap gap-1">
                    @for (scenario of player.scenarios(); track scenario.id) {
                      <button type="button" (click)="player.selectScenario(scenario.id)"
                        class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        [class]="player.scenarioId() === scenario.id ? 'bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/40' : 'text-slate-400 hover:text-slate-200'">
                        {{ scenario.title }}
                      </button>
                    }
                  </div>

                  <div class="flex items-center gap-1">
                    <button type="button" (click)="player.prevStep()" title="Paso anterior" aria-label="Paso anterior"
                      class="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5l-9 7 9 7M6 5v14"/></svg>
                    </button>
                    <button type="button" (click)="player.toggle()" [title]="player.playing() ? 'Pausar' : 'Reproducir'" [attr.aria-label]="player.playing() ? 'Pausar' : 'Reproducir'"
                      class="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-400/10 text-cyan-200 transition hover:bg-cyan-400/20">
                      @if (player.playing()) {
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>
                      } @else {
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>
                      }
                    </button>
                    <button type="button" (click)="player.nextStep()" title="Paso siguiente" aria-label="Paso siguiente"
                      class="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l9 7-9 7M18 5v14"/></svg>
                    </button>
                    <button type="button" (click)="player.restart()" title="Repetir" aria-label="Repetir"
                      class="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                    </button>

                    <div class="ml-1 flex overflow-hidden rounded-full border border-white/10">
                      @for (speed of player.speeds; track speed) {
                        <button type="button" (click)="player.setSpeed(speed)"
                          class="px-2 py-1 text-[11px] font-semibold transition-colors"
                          [class]="player.speed() === speed ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-200'">
                          {{ speed }}x
                        </button>
                      }
                    </div>
                  </div>
                </div>

                <div class="mt-2">
                  <div class="flex items-baseline justify-between gap-3">
                    <div class="min-w-0">
                      <p class="truncate text-sm font-semibold text-slate-100">{{ player.currentStep()?.title ?? 'Listo' }}</p>
                      <p class="truncate text-[11px] text-slate-400">{{ player.currentHop()?.label ?? player.currentStep()?.caption }}</p>
                    </div>
                    <span class="shrink-0 font-mono text-[11px] text-cyan-300">{{ player.elapsedMs() }} / {{ player.totalMs() }} ms</span>
                  </div>

                  <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-700/60">
                    <div class="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" [style.width.%]="player.progress() * 100"></div>
                  </div>

                  <div class="mt-2 flex flex-wrap items-center gap-1">
                    @for (step of player.steps(); track step.id; let i = $index) {
                      <button type="button" (click)="player.jumpToStep(i)" [title]="step.title" [attr.aria-label]="step.title"
                        class="flex h-5 min-w-5 items-center justify-center rounded-full border px-1 text-[10px] font-semibold transition-colors"
                        [class]="player.currentStepIndex() === i ? 'border-cyan-400 bg-cyan-400/20 text-cyan-200' : 'border-white/10 bg-white/5 text-slate-500 hover:text-slate-300'">
                        {{ i + 1 }}
                      </button>
                    }
                  </div>

                  <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
                    @for (phase of player.phaseRows(); track phase.key) {
                      <span class="flex items-center gap-1">
                        <i class="inline-block h-1.5 w-1.5 rounded-full" [style.background]="phase.color"></i>
                        {{ phase.label }} {{ phase.ms }} ms
                      </span>
                    }
                    <span class="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
                      @for (item of player.legend(); track item.kind) {
                        <span class="flex items-center gap-1">
                          <i class="inline-block h-0.5 w-3 rounded" [style.background]="item.color"></i>
                          {{ item.label }}
                        </span>
                      }
                    </span>
                  </div>
                </div>
              </div>
            </section>
          }
        }
      }

      <!-- Shell global: Aprender / Construir -->
      <header data-avoid class="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div class="pointer-events-auto flex min-w-0 items-center gap-3">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-emerald-300 text-sm font-black text-slate-950 shadow-[0_8px_24px_rgba(34,211,238,0.35)]">S</div>
          <div class="min-w-0">
            <p class="truncate text-sm font-black tracking-wide text-white">System Design Studio</p>
            <p class="hidden text-[10px] text-slate-400 sm:block">Aprender, decidir y ver la arquitectura</p>
          </div>
        </div>

        <nav class="pointer-events-auto flex shrink-0 rounded-full border border-white/10 bg-slate-950/60 p-1 backdrop-blur-xl" aria-label="Modo de la aplicación">
          <button
            type="button"
            (click)="goLearn()"
            class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
            [class]="mode() === 'learn' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'"
          >
            Aprender
          </button>
          <button
            type="button"
            (click)="goBuild()"
            class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
            [class]="mode() === 'build' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'"
          >
            Construir
          </button>
        </nav>
      </header>
    </main>
  `
})
export class App {
  protected readonly state = inject(ArchitectureStateService);
  protected readonly detail = inject(PieceDetailService);
  protected readonly player = inject(FlowPlayerService);
  protected readonly canvas = viewChild(IsometricCanvasComponent);
  protected readonly layerColor = layerColor;

  protected readonly mode = signal<'learn' | 'build'>('learn');
  protected readonly wizardCollapsed = signal(false);

  protected readonly flow = computed(() =>
    [...this.state.chosen()].sort((a, b) => FLOW_ORDER.indexOf(a.step.layer) - FLOW_ORDER.indexOf(b.step.layer))
  );

  protected goLearn(): void {
    this.detail.close();
    this.mode.set('learn');
  }

  protected goBuild(): void {
    this.mode.set('build');
  }

  /** Opens the map with the chapter's example stack and a concrete scenario. */
  protected openMap(scenario: FlowScenarioId): void {
    this.detail.close();
    this.state.buildPreset(DEMO_PRESET.routeId, DEMO_PRESET.selection);
    this.player.requestScenario(scenario);
    this.mode.set('build');
  }

  protected reconfigure(): void {
    this.detail.close();
    this.state.reset();
  }

  @HostListener('window:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (this.mode() !== 'build' || !this.state.isBuilt() || event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) {
      return;
    }

    switch (event.key) {
      case ' ':
        event.preventDefault();
        this.player.toggle();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.player.prevStep();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.player.nextStep();
        break;
      case 'r':
      case 'R':
        this.player.restart();
        break;
    }
  }
}
