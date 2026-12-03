import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone,
  OnDestroy, ViewEncapsulation, computed, effect, inject, signal, viewChild
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArchitectureSelection, LAYERS, LayerId, OPTION_CATALOG, ProjectTypeId, WizardStep, layerColor
} from '../../models/architecture.models';
import { FlowModel } from '../../models/flow.models';
import { buildFlowModel } from '../../models/flow-scenarios';
import { ArchitectureStateService } from '../../services/architecture-state.service';
import { FlowPlayerService } from '../../services/flow-player.service';
import { PieceDetailService } from '../../services/piece-detail.service';
import { ConnectorLayer, LinkPlan, Protocol } from './connectors';
import { FlowEdge, FlowLayer } from './flow-layer';
import { PieceModel, buildPiece, modelKindFor } from './piece-models';

const FRUSTUM = 12;
const OFFSET_ISO = new THREE.Vector3(15, 15, 15); 
const NODE_BASE_Y = 0.95;
const PLATFORM_MARGIN = 2.8;
const PILL_H = 28;
const INSET_CHECK_EVERY = 15;
const COLUMN_ORDER: LayerId[] = ['client', 'edge', 'frontend', 'auth', 'backend', 'data'];

const LAYER_LABEL: Record<string, string> = {
  ...Object.fromEntries(LAYERS.map(l => [l.id, l.label])), workspace: 'Estructura'
};
const PIECE_Y = 0.1;
const HUD_REFRESH_MS = 100;

/** Flow role → wizard step category used as the scene slot. */
const SLOT_BY_FLOW_ROLE: Record<string, string> = {
  user: 'client',
  dns: 'domain',
  hosting: 'devops',
  edge: 'edge',
  cdn: 'cdn',
  frontend: 'frontend',
  auth: 'auth',
  backend: 'backend',
  database: 'database',
  cache: 'cache',
  load_balancer: 'load_balancer',
  sessions: 'session_storage',
  objects: 'object_storage'
};

interface ViewState { step: number; built: boolean; routeId: ProjectTypeId; steps: WizardStep[]; selection: ArchitectureSelection; selectedId: string; }
interface SlotDef { key: string; layer: LayerId; x: number; z: number; }
interface PillRefs { el: HTMLDivElement; icon: HTMLImageElement; name: HTMLElement; layer: HTMLElement; width: number; key: string; }
interface NodeEntry { optionId: string; group: THREE.Group; body: THREE.Group; spawn: number; phase: number; opacity: number; targetOpacity: number; glow: number; baseGlow: number; }
interface Slot { key: string; layer: LayerId; position: THREE.Vector3; pad: THREE.Mesh; padMat: THREE.MeshBasicMaterial; pill: PillRefs; node: NodeEntry | null; }
interface Insets { left: number; top: number; right: number; bottom: number; }

const easeOutBack = (x: number): number => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

@Component({
  selector: 'app-isometric-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      app-isometric-canvas { display: block; position: relative; width: 100%; height: 100%; }
      .sb3d-labels { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
      .sb3d-pill {
        position: absolute; left: 0; top: 0; display: flex; align-items: center; gap: 0.45rem;
        height: 28px; padding: 0 0.55rem 0 0.4rem; white-space: nowrap; opacity: 0;
        color: #e2e8f0; font-family: 'Inter', system-ui, sans-serif;
        background: rgba(15, 23, 42, 0.85); border: 1px solid color-mix(in srgb, var(--layer) 70%, transparent);
        border-radius: 999px; box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 16px color-mix(in srgb, var(--layer) 28%, transparent);
        will-change: transform, opacity; transition: opacity 0.2s;
      }
      .sb3d-pill-icon { width: 14px; height: 14px; object-fit: contain; }
      .sb3d-pill-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; max-width: 140px; }
      .sb3d-pill-text strong { overflow: hidden; font-size: 10px; font-weight: 650; line-height: 1.1; text-overflow: ellipsis; }
      .sb3d-pill-text small { font-size: 9px; line-height: 1.1; color: var(--layer); }
      .sb3d-pill.is-ghost { background: rgba(15, 23, 42, 0.4); border-style: dashed; box-shadow: none; color: #64748b; }
      .sb3d-pill.is-preview { box-shadow: 0 0 0 1px var(--layer), 0 0 20px color-mix(in srgb, var(--layer) 40%, transparent); }
      .sb3d-tip { position: absolute; left: 0; top: 0; opacity: 0; padding: 4px 10px; white-space: nowrap; font-size: 12px; color: #e2e8f0; background: rgba(15, 23, 42, 0.95); border: 1px solid; border-radius: 8px; transition: opacity 0.12s; }
      .sb3d-legend { position: absolute; right: calc(var(--ins-right, 0px) + 16px); bottom: calc(var(--ins-bottom, 0px) + 10px); display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px 12px; max-width: 60%; font-size: 11px; color: #cbd5e1; }
      .sb3d-legend span { display: flex; align-items: center; gap: 6px; }
      .sb3d-legend i { display: inline-block; width: 14px; height: 4px; border-radius: 2px; }
    `
  ],
  template: `
    <div #host class="absolute inset-0"></div>
    <div #labelsHost class="sb3d-labels" aria-hidden="true"></div>
  `
})
export class IsometricCanvasComponent implements AfterViewInit, OnDestroy {
  private readonly state = inject(ArchitectureStateService);
  private readonly detail = inject(PieceDetailService);
  private readonly player = inject(FlowPlayerService);
  private readonly ngZone = inject(NgZone);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private readonly labelsHost = viewChild.required<ElementRef<HTMLElement>>('labelsHost');
  readonly cameraFollow = signal(true);

  private readonly viewState = computed<ViewState>(() => ({
    step: this.state.step(), built: this.state.isBuilt(), routeId: this.state.routeId(),
    steps: this.state.steps(), selection: this.state.selection(), selectedId: this.state.selectedId()
  }));

  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private rafId: number | null = null;
  private resizeObserver?: ResizeObserver;
  private ready = false;
  private width = 1;
  private height = 1;

  private readonly platformGroup = new THREE.Group();
  private readonly padsGroup = new THREE.Group();
  private readonly nodesGroup = new THREE.Group();
  private readonly bubbleGroup = new THREE.Group();
  private readonly bubbles: { mesh: THREE.Mesh; speed: number; baseY: number; phase: number }[] = [];

  private connectors!: ConnectorLayer;
  private flowLayer!: FlowLayer;
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();

  private slots: Slot[] = [];
  private layoutRoute = '';
  private readonly fitBox = new THREE.Box3();
  private platformSpawn = 1;

  private built = false;
  private activeKey: string | null = null;
  private hoverSlot: Slot | null = null;
  private readonly downPos = new THREE.Vector2();

  private flowKey = '';
  private flowVisible = false;
  private flowDim = false;
  private readonly flowRoles = new Set<string>();
  private lastFrame = 0;
  private hudAccum = 0;

  private autoFit = true;
  private autoAngle = true;
  private readonly shift = new THREE.Vector2(0, 0);
  private readonly tmp = new THREE.Vector3();
  private readonly tmpCenter = new THREE.Vector3();
  private readonly tmpOffset = new THREE.Vector3();
  
  private focusTarget: THREE.Vector3 | null = null;
  private focusZoom = 1.5;
  private lastFollowKey = '';
  private lastSelected: string | null = null;

  private measuredInsets: Insets = { left: 0, top: 0, right: 0, bottom: 0 };
  private insetTick = 0;

  constructor() {
    effect(() => {
      const s = this.viewState();
      if (!this.ready) return;
      this.applyState(s);
    });

    effect(() => {
      const selected = this.detail.selected();
      if (!this.ready || !this.built) return;
      
      if (selected !== this.lastSelected) {
        this.lastSelected = selected;
        if (selected) {
          this.cameraFollow.set(false);
          const slot = this.slots.find(s => s.key === selected);
          if (slot) {
            this.focusTarget = slot.position.clone();
            this.focusZoom = 1.5;
            this.autoFit = false;
          }
        } else {
          this.focusTarget = null;
          this.autoFit = true;
        }
      }
    });
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initThree();
      this.connectors = new ConnectorLayer(this.labelsHost().nativeElement);
      this.scene.add(this.connectors.group);
      this.flowLayer = new FlowLayer(this.labelsHost().nativeElement);
      this.flowLayer.setVisible(false);
      this.scene.add(this.flowLayer.group);
      
      const dom = this.renderer.domElement;
      dom.addEventListener('pointermove', this.onPointerMove);
      dom.addEventListener('pointerleave', this.onPointerLeave);
      dom.addEventListener('pointerdown', this.onPointerDown);
      dom.addEventListener('pointerup', this.onPointerUp);

      this.measureInsets();
      this.applyInsetVars();
      this.ready = true;
      this.applyState(this.viewState());

      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.host().nativeElement);
      this.animate();
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointermove', this.onPointerMove);
      dom.removeEventListener('pointerleave', this.onPointerLeave);
      dom.removeEventListener('pointerdown', this.onPointerDown);
      dom.removeEventListener('pointerup', this.onPointerUp);
    }
    this.slots.forEach(slot => this.destroySlot(slot));
    this.slots = [];
    this.disposeObject(this.platformGroup);
    this.connectors?.dispose();
    this.flowLayer?.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }
  }

  private initThree(): void {
    const el = this.host().nativeElement;
    this.width = el.clientWidth || window.innerWidth;
    this.height = el.clientHeight || window.innerHeight;
    const aspect = this.width / this.height;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x020617, 0.02); 

    this.camera = new THREE.OrthographicCamera(-FRUSTUM * aspect, FRUSTUM * aspect, FRUSTUM, -FRUSTUM, 0.1, 1000);
    this.camera.zoom = 0.7;
    this.camera.position.copy(OFFSET_ISO);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0); 
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.width, this.height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';
    el.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minZoom = 0.6; 
    this.controls.maxZoom = 3;   
    this.controls.enablePan = false; 
    this.controls.minPolarAngle = 0.25;
    this.controls.maxPolarAngle = Math.PI / 2.15;
    this.controls.enabled = false;
    this.controls.target.set(0, 0, 0);
    this.controls.addEventListener('start', () => {
      this.cameraFollow.set(false);
      this.autoFit = false;
      this.autoAngle = false;
      this.focusTarget = null;
    });
    this.camera.lookAt(this.controls.target);
    this.controls.update();

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(20, 30, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 100 });
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x22d3ee, 0.5);
    fill.position.set(-20, 10, -20);
    this.scene.add(fill);

    this.scene.add(this.platformGroup, this.padsGroup, this.nodesGroup, this.bubbleGroup);
    this.createBubbles();
  }

  private measureInsets(): boolean {
    const canvas = this.host().nativeElement.getBoundingClientRect();
    const next: Insets = { left: 0, top: 0, right: 0, bottom: 0 };

    document.querySelectorAll<HTMLElement>('[data-avoid]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;

      const mode = el.dataset['avoid'];
      if (mode === 'bottom') {
        next.bottom = Math.max(next.bottom, canvas.bottom - r.top);
      } else if (mode === 'top') {
        next.top = Math.max(next.top, r.bottom - canvas.top);
      } else if (mode === 'left') {
        next.left = Math.max(next.left, r.right - canvas.left);
      } else if (mode === 'right') {
        next.right = Math.max(next.right, canvas.right - r.left);
      } else if (r.width > canvas.width * 0.7) {
        if (r.top - canvas.top < canvas.height / 2) next.top = Math.max(next.top, r.bottom - canvas.top);
        else next.bottom = Math.max(next.bottom, canvas.bottom - r.top);
      } else if (r.left - canvas.left + r.width / 2 < canvas.width / 2) {
        next.left = Math.max(next.left, r.right - canvas.left);
      } else {
        next.right = Math.max(next.right, canvas.right - r.left);
      }
    });

    const m = this.measuredInsets;
    const changed = Math.abs(next.left - m.left) > 2 || Math.abs(next.top - m.top) > 2 || Math.abs(next.right - m.right) > 2 || Math.abs(next.bottom - m.bottom) > 2;
    if (changed) this.measuredInsets = next;
    return changed;
  }

  private applyInsetVars(): void {
    const style = this.labelsHost().nativeElement.style;
    style.setProperty('--ins-right', `${this.measuredInsets.right}px`);
    style.setProperty('--ins-bottom', `${this.measuredInsets.bottom}px`);
  }

  private insets(): Insets {
    const m = this.measuredInsets;
    return { left: m.left + 20, top: m.top + 44, right: m.right + 20, bottom: m.bottom + 20 };
  }

  private computeSlotDefs(steps: WizardStep[]): SlotDef[] {
    const body = steps.slice(1);
    const defs: SlotDef[] = [{ key: 'client', layer: 'client', x: -12, z: 2.5 }];
    const stacked = new Map<LayerId, number>();

    body.forEach(step => {
      if (step.layer === 'infra' || step.layer === 'workspace') return;
      const n = stacked.get(step.layer) ?? 0;
      stacked.set(step.layer, n + 1);

      const xByLayer: Record<LayerId, number> = {
        client: -10,
        edge: -6.6,
        frontend: -3.2,
        auth: 0.2,
        backend: 3.6,
        data: 7,
        infra: 0,
        workspace: -10
      };
      const zByLayer: Record<LayerId, number> = {
        client: 2,
        edge: 1.7 - n * 2.5,
        frontend: -n * 2.2,
        auth: -1.6 - n * 2.2,
        backend: n * 0.3,
        data: 3.2 - n * 2.7,
        infra: 6,
        workspace: -4
      };
      defs.push({ key: step.category, layer: step.layer, x: xByLayer[step.layer], z: zByLayer[step.layer] });
    });

    const infra = body.filter(s => s.layer === 'infra');
    infra.forEach((step, i) =>
      defs.push({
        key: step.category,
        layer: 'infra',
        x: -7.2 + i * 2.8,
        z: 6.2 + (i % 2) * 0.55
      })
    );

    body.filter(s => s.layer === 'workspace').forEach(step => defs.push({ key: step.category, layer: 'workspace', x: -10, z: -4 }));

    return defs;
  }

  private rebuildLayout(routeId: string, steps: WizardStep[]): void {
    this.slots.forEach(slot => this.destroySlot(slot));
    this.slots = [];
    this.hoverSlot = null;

    const defs = this.computeSlotDefs(steps);
    const box = new THREE.Box3();

    for (const def of defs) {
      const position = new THREE.Vector3(def.x, 0, def.z);
      const color = LAYERS.find(l => l.id === def.layer)?.color ?? 0x34d399;

      const padGeometry = new THREE.RingGeometry(0.85, 1.08, 64);
      const padMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const pad = new THREE.Mesh(padGeometry, padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(def.x, 0.02, def.z);
      this.padsGroup.add(pad);

      this.slots.push({ key: def.key, layer: def.layer, position, pad, padMat, pill: this.createPill(def.layer), node: null });
      box.expandByPoint(position);
    }

    box.min.set(box.min.x - PLATFORM_MARGIN, 0, box.min.z - PLATFORM_MARGIN);
    box.max.set(box.max.x + PLATFORM_MARGIN, PIECE_Y + 4.5 + 2.4, box.max.z + PLATFORM_MARGIN);
    this.fitBox.copy(box);

    this.buildPlatform();
    this.layoutRoute = routeId;
  }

  private buildPlatform(): void {
    this.platformGroup.children.slice().forEach(child => {
      this.platformGroup.remove(child);
      this.disposeObject(child);
    });

    const size = this.fitBox.getSize(new THREE.Vector3());
    const center = this.fitBox.getCenter(new THREE.Vector3());

    // Invisible shadow catcher: grounds the pieces without the heavy industrial slab.
    const geometry = new THREE.PlaneGeometry(size.x + 4, size.z + 4);
    const mat = new THREE.ShadowMaterial({ color: 0x001018, opacity: 0.28 });
    const plane = new THREE.Mesh(geometry, mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.001;
    plane.receiveShadow = true;

    this.platformGroup.add(plane);
    this.platformGroup.position.set(center.x, 0, center.z);
    this.platformSpawn = 0;
  }

  private applyState(s: ViewState): void {
    const enteringBuilt = s.built && !this.built;
    this.built = s.built;
    if (enteringBuilt) this.cameraFollow.set(true);
    this.controls.enabled = s.built;
    if (!this.focusTarget) {
      this.autoFit = true;
      this.autoAngle = true;
    }

    if (s.routeId !== this.layoutRoute) this.rebuildLayout(s.routeId, s.steps);

    for (const slot of this.slots) {
      let optionId: string | null = null;
      let mode: 'preview' | 'confirmed' = 'confirmed';

      if (slot.key === 'client') {
        optionId = 'client';
      } else {
        const index = s.steps.findIndex(step => step.category === slot.key);
        if (s.built || index < s.step) {
          optionId = s.selection[slot.key] ?? null;
        } else if (index === s.step) {
          optionId = s.selectedId || null;
          mode = 'preview';
        }
      }
      this.setSlotPiece(slot, optionId, mode);
    }

    this.activeKey = s.built ? null : (s.steps[s.step]?.category ?? null);

    if (s.built) {
      this.syncFlow(s);
    } else {
      this.flowKey = '';
      this.flowVisible = false;
      this.flowDim = false;
      this.flowRoles.clear();
      this.player.pause();
      this.flowLayer.setVisible(false);
      this.connectors.set(this.planLinks(this.chainSlots()));
    }
  }

  private syncFlow(s: ViewState): void {
    const key = `${s.routeId}|${JSON.stringify(s.selection)}`;
    if (key !== this.flowKey) {
      this.flowKey = key;
      const model = buildFlowModel({
        routeId: s.routeId,
        selection: s.selection,
        categories: s.steps.slice(1).map(step => step.category)
      });
      this.player.load(model);
      this.lastFollowKey = '';
      this.flowLayer.setTopology(this.flowNodes(model), this.flowEdges(model));
    }
    this.flowVisible = true;
    this.connectors.set([]);
    this.flowLayer.setVisible(true);
  }

  private flowNodes(model: FlowModel): Map<string, THREE.Vector3> {
    const nodes = new Map<string, THREE.Vector3>();
    for (const node of model.nodes) {
      const position = this.rolePosition(node.key);
      if (position) nodes.set(node.key, position);
    }
    return nodes;
  }

  private flowEdges(model: FlowModel): FlowEdge[] {
    const edges: FlowEdge[] = [];
    for (const scenario of model.scenarios) {
      for (const step of scenario.steps) {
        for (const hop of step.hops) edges.push({ from: hop.from, to: hop.to });
      }
    }
    return edges;
  }

  private rolePosition(role: string): THREE.Vector3 | null {
    if (role === 'gateway') {
      const frontend = this.slots.find(slot => slot.key === 'frontend' || slot.key === 'mobile');
      const backend = this.slots.find(slot => slot.key === 'backend');
      if (!frontend || !backend) return null;
      return frontend.position.clone().add(backend.position).multiplyScalar(0.5);
    }

    const slotKey = SLOT_BY_FLOW_ROLE[role];
    let slot = slotKey ? this.slots.find(item => item.key === slotKey) : undefined;
    // Mobile routes use the `mobile` category as their client slot; the flow still calls it `frontend`.
    if (!slot && role === 'frontend') slot = this.slots.find(item => item.key === 'mobile');
    return slot ? slot.position.clone() : null;
  }

  private slotFlowRole(slotKey: string): string | null {
    if (slotKey === 'mobile') return 'frontend';
    return Object.keys(SLOT_BY_FLOW_ROLE).find(role => SLOT_BY_FLOW_ROLE[role] === slotKey) ?? null;
  }

  private setSlotPiece(slot: Slot, optionId: string | null, mode: 'preview' | 'confirmed'): void {
    if (!optionId) {
      this.removeNode(slot);
      this.refreshPill(slot, null, mode);
      return;
    }

    if (!slot.node || slot.node.optionId !== optionId) {
      this.removeNode(slot);
      slot.node = this.createNode(slot, optionId);
    }
    slot.node.targetOpacity = mode === 'preview' ? 0.8 : 1;
    slot.node.baseGlow = mode === 'preview' ? 2.6 : 1;
    this.refreshPill(slot, optionId, mode);
  }

  private chainSlots(): Slot[] {
    return COLUMN_ORDER.map(layer => this.slots.find(slot => slot.layer === layer)).filter(
      (slot): slot is Slot => !!slot && !!slot.node
    );
  }

  private planLinks(chain: Slot[]): LinkPlan[] {
    const end = (slot: Slot): LinkPlan['from'] => {
      const id = slot.node!.optionId;
      return { position: slot.position, name: slot.layer === 'client' ? 'Usuario' : (OPTION_CATALOG[id]?.name ?? id), optionId: id };
    };

    return chain.slice(1).map((to, i) => {
      const protocol: Protocol = to.layer === 'data' ? 'sql' : to.layer === 'auth' ? 'token' : 'http';
      return { from: end(chain[i]), to: end(to), protocol };
    });
  }

  private updateRay(e: PointerEvent): { x: number; y: number } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.ndc.set((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return { x, y };
  }

  private pickSlot(): Slot | null {
    const bySlot = new Map<THREE.Object3D, Slot>();
    for (const slot of this.slots) {
      if (slot.node && slot.key !== 'client') bySlot.set(slot.node.group, slot);
    }
    const hit = this.raycaster.intersectObjects([...bySlot.keys()], true)[0];
    let object: THREE.Object3D | null = hit?.object ?? null;
    while (object && !bySlot.has(object)) object = object.parent;
    return object ? (bySlot.get(object) ?? null) : null;
  }

  private onPointerMove = (e: PointerEvent): void => {
    const { x, y } = this.updateRay(e);
    const overLink = this.connectors.hover(this.raycaster, x, y);
    this.hoverSlot = !overLink && this.built ? this.pickSlot() : null;
    this.renderer.domElement.style.cursor = overLink ? 'help' : this.hoverSlot ? 'pointer' : '';
  };

  private onPointerLeave = (): void => {
    this.connectors.leave();
    this.hoverSlot = null;
    this.renderer.domElement.style.cursor = '';
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.downPos.set(e.clientX, e.clientY);
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.built || Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) return;
    this.updateRay(e);
    const slot = this.pickSlot();
    this.ngZone.run(() => (slot ? this.detail.toggle(slot.key) : this.detail.close()));
  };

  private createNode(slot: Slot, optionId: string): NodeEntry {
    const option = OPTION_CATALOG[optionId];
    const color = LAYERS.find(l => l.id === slot.layer)?.color ?? 0x34d399;
    const piece: PieceModel = buildPiece(modelKindFor(slot.key, optionId), color, option?.iconUrl);
    piece.group.scale.setScalar(0.64);

    piece.group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        const oldMat = child.material;
        child.material = new THREE.MeshStandardMaterial({
          color: oldMat.color,
          emissive: oldMat.color,
          emissiveIntensity: 0.12,
          metalness: 0.04,
          roughness: 0.62,
          transparent: true,
          opacity: 0.95
        });
        oldMat.dispose();
      }
    });

    piece.group.rotation.y = Math.PI / 4;
    const group = new THREE.Group();
    group.add(piece.group);
    group.position.set(slot.position.x, PIECE_Y + 4.5, slot.position.z); 
    group.scale.setScalar(0.0001);
    this.nodesGroup.add(group);

    return {
      optionId, group, body: piece.group,
      spawn: 0, phase: Math.random() * Math.PI * 2, opacity: 0, targetOpacity: 1, glow: 1, baseGlow: 1
    };
  }

  private removeNode(slot: Slot): void {
    if (!slot.node) return;
    this.nodesGroup.remove(slot.node.group);
    this.disposeObject(slot.node.group);
    slot.node = null;
  }

  private destroySlot(slot: Slot): void {
    this.removeNode(slot);
    this.padsGroup.remove(slot.pad);
    this.disposeObject(slot.pad);
    slot.pill.el.remove();
  }

  private createPill(layer: LayerId): PillRefs {
    const el = document.createElement('div');
    el.className = 'sb3d-pill';
    el.style.setProperty('--layer', layerColor(layer));

    const icon = document.createElement('img');
    icon.className = 'sb3d-pill-icon'; icon.alt = ''; icon.width = 18; icon.height = 18;
    icon.addEventListener('error', () => (icon.style.display = 'none'));

    const text = document.createElement('span');
    text.className = 'sb3d-pill-text';
    const name = document.createElement('strong');
    const small = document.createElement('small');
    text.append(name, small);
    el.append(icon, text);
    this.labelsHost().nativeElement.appendChild(el);
    return { el, icon, name, layer: small, width: 120, key: '' };
  }

  private refreshPill(slot: Slot, optionId: string | null, mode: 'preview' | 'confirmed'): void {
    const pill = slot.pill;
    const key = `${optionId ?? ''}|${mode}`;
    if (pill.key === key) return;
    pill.key = key;

    const layerName = LAYER_LABEL[slot.layer] ?? '';
    const ghost = !optionId;
    pill.el.classList.toggle('is-ghost', ghost);
    pill.el.classList.toggle('is-preview', !ghost && mode === 'preview');
    pill.layer.hidden = ghost;

    if (ghost) {
      pill.name.textContent = layerName; pill.icon.style.display = 'none';
    } else if (slot.key === 'client') {
      pill.name.textContent = 'Usuario'; pill.layer.textContent = 'Cliente'; pill.icon.style.display = 'none';
    } else {
      const option = OPTION_CATALOG[optionId];
      pill.name.textContent = option?.name ?? optionId;
      pill.layer.textContent = layerName;
      if (option?.iconUrl) { pill.icon.style.display = ''; pill.icon.src = option.iconUrl; }
      else { pill.icon.style.display = 'none'; }
    }
    pill.width = Math.ceil(pill.el.getBoundingClientRect().width);
  }

  private updatePills(): void {
    const ins = this.insets();
    const items: { slot: Slot; x: number; y: number; w: number }[] = [];

    for (const slot of this.slots) {
      this.tmp.copy(slot.position).setY(PIECE_Y + 3.7).project(this.camera);
      
      if (this.tmp.z > 1) {
        slot.pill.el.style.opacity = '0';
        continue;
      }

      const x = (this.tmp.x * 0.5 + 0.5) * this.width;
      const y = (-this.tmp.y * 0.5 + 0.5) * this.height;
      const inside = x > ins.left - 30 && x < this.width - ins.right + 30 && y > ins.top - 30 && y < this.height - ins.bottom + 30;

      if (inside) items.push({ slot, x, y, w: slot.pill.width });
      else slot.pill.el.style.opacity = '0';
    }

    items.sort((a, b) => a.y - b.y);
    const placed: typeof items = [];
    for (const item of items) {
      for (const other of placed) {
        const overlapX = Math.abs(item.x - other.x) < (item.w + other.w) / 2 + 6;
        const overlapY = Math.abs(item.y - other.y) < PILL_H + 4;
        if (overlapX && overlapY) item.y = other.y + PILL_H + 4;
      }
      placed.push(item);
    }

    for (const item of items) {
      const x = clamp(item.x, ins.left + item.w / 2, this.width - ins.right - item.w / 2);
      const y = clamp(item.y, ins.top + PILL_H / 2, this.height - ins.bottom - PILL_H / 2);
      const el = item.slot.pill.el;
      el.style.transform = `translate3d(${Math.round(x - item.w / 2)}px, ${Math.round(y - PILL_H / 2)}px, 0)`;
      const node = item.slot.node;
      el.style.opacity = node ? String(Math.min(1, node.opacity * 1.25)) : '0.85';
    }
  }

  private onResize(): void {
    const el = this.host().nativeElement;
    const w = el.clientWidth; const h = el.clientHeight;
    if (!w || !h) return;

    this.width = w; this.height = h;
    const aspect = w / h;
    this.camera.left = -FRUSTUM * aspect; this.camera.right = FRUSTUM * aspect;
    this.camera.top = FRUSTUM; this.camera.bottom = -FRUSTUM;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);

    this.measureInsets();
    this.applyInsetVars();
    this.autoFit = true; this.autoAngle = true;
  }

  private createBubbles(): void {
    const geo = new THREE.SphereGeometry(1, 12, 10);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      const r = 8 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      mesh.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        2 + Math.random() * 12,
        r * Math.sin(phi) * Math.sin(theta)
      );
      mesh.scale.setScalar(0.3 + Math.random() * 1.2);
      this.bubbles.push({
        mesh,
        speed: 0.0008 + Math.random() * 0.002,
        baseY: mesh.position.y,
        phase: Math.random() * Math.PI * 2
      });
      this.bubbleGroup.add(mesh);
    }
    this.scene.add(this.bubbleGroup);
  }

  private updateBubbles(t: number): void {
    for (const b of this.bubbles) {
      b.mesh.position.y += b.speed;
      if (b.mesh.position.y > b.baseY + 16) {
        b.mesh.position.y = b.baseY;
        b.mesh.position.x = (Math.random() - 0.5) * 28;
        b.mesh.position.z = (Math.random() - 0.5) * 28;
      }
      b.mesh.position.x += Math.sin(t * 0.0005 + b.phase) * 0.0008;
      b.mesh.position.z += Math.cos(t * 0.0005 + b.phase) * 0.0008;
    }
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const dt = this.lastFrame ? Math.min(now - this.lastFrame, 120) : 16;
    this.lastFrame = now;

    this.updateFlow(dt);

    this.updateCamera();
    this.updateSlots(now);
    this.updatePlatform();
    this.connectors.update();

    this.renderer.render(this.scene, this.camera);
    this.updatePills();
  };

  private updateFlow(dt: number): void {
    if (!this.flowVisible) return;

    this.player.tick(dt);
    const followKey = `${this.player.scenarioId()}|${this.player.hopIndex()}`;
    if (this.cameraFollow() && followKey !== this.lastFollowKey) {
      this.lastFollowKey = followKey;
      const activeHop = this.player.currentHop();
      if (activeHop) this.focusHop(activeHop.from, activeHop.to);
    }

    const hop = this.player.currentHop();
    this.flowDim = !!hop;
    this.flowRoles.clear();
    if (hop) {
      this.flowRoles.add(hop.from);
      this.flowRoles.add(hop.to);
    }

    this.flowLayer.update(hop, this.player.hopProgress(), this.camera, this.width, this.height);

    this.hudAccum += dt;
    if (this.hudAccum >= HUD_REFRESH_MS) {
      this.hudAccum = 0;
      this.ngZone.run(() => {});
    }
  }

  private updateCamera(): void {
    if (++this.insetTick % INSET_CHECK_EVERY === 0 && this.measureInsets()) {
      this.applyInsetVars();
      if (!this.focusTarget) this.autoFit = true;
    }

    const k = 0.08;
    const ins = this.insets();
    const freeW = Math.max(this.width - ins.left - ins.right, 120);
    const freeH = Math.max(this.height - ins.top - ins.bottom, 120);

    if (this.focusTarget) {
      this.tmp.copy(this.focusTarget).sub(this.controls.target).multiplyScalar(k);
      this.controls.target.add(this.tmp);
      
      this.camera.zoom += (this.focusZoom - this.camera.zoom) * k;
      
      this.shift.x += (ins.left + freeW / 2 - this.width / 2 - this.shift.x) * k;
      this.shift.y += (ins.top + freeH / 2 - this.height / 2 - this.shift.y) * k;
      
      if (this.controls.target.distanceTo(this.focusTarget) < 0.1 && Math.abs(this.camera.zoom - this.focusZoom) < 0.01) {
        this.focusTarget = null;
        this.autoFit = false;
      }
    } 
    else if (this.autoFit) {
      if (this.slots.length === 0 && this.fitBox.isEmpty()) {
        this.fitBox.min.set(-5, 0, -5);
        this.fitBox.max.set(5, 4, 5);
      }

      if (this.autoAngle) {
        this.tmpOffset.copy(this.camera.position).sub(this.controls.target).lerp(OFFSET_ISO, k);
        this.camera.position.copy(this.controls.target).add(this.tmpOffset);
      }
      this.controls.update();
      this.camera.updateMatrixWorld();

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const x of [this.fitBox.min.x, this.fitBox.max.x]) {
        for (const y of [this.fitBox.min.y, this.fitBox.max.y]) {
          for (const z of [this.fitBox.min.z, this.fitBox.max.z]) {
            this.tmp.set(x, y, z).applyMatrix4(this.camera.matrixWorldInverse);
            minX = Math.min(minX, this.tmp.x); maxX = Math.max(maxX, this.tmp.x);
            minY = Math.min(minY, this.tmp.y); maxY = Math.max(maxY, this.tmp.y);
          }
        }
      }

      const aspect = this.width / this.height;
      const zoomW = (2 * FRUSTUM * aspect * (freeW / this.width)) / (maxX - minX);
      const zoomH = (2 * FRUSTUM * (freeH / this.height)) / (maxY - minY);
      const zoom = clamp(Math.min(zoomW, zoomH), 0.6, 3); 

      this.fitBox.getCenter(this.tmpCenter);
      this.tmp.copy(this.tmpCenter).sub(this.controls.target).multiplyScalar(k);
      this.controls.target.add(this.tmp);
      this.camera.position.add(this.tmp);

      this.camera.zoom += (zoom - this.camera.zoom) * k;
      this.shift.x += (ins.left + freeW / 2 - this.width / 2 - this.shift.x) * k;
      this.shift.y += (ins.top + freeH / 2 - this.height / 2 - this.shift.y) * k;
    }

    this.controls.update();
    this.camera.setViewOffset(this.width, this.height, -this.shift.x, -this.shift.y, this.width, this.height);
  }

  followCurrentHop(): void {
    this.cameraFollow.set(true);
    this.autoFit = false;
    this.autoAngle = false;
    this.lastFollowKey = `${this.player.scenarioId()}|${this.player.hopIndex()}`;
    const hop = this.player.currentHop();
    if (hop) this.focusHop(hop.from, hop.to);
  }

  resetCamera(): void {
    this.cameraFollow.set(false);
    this.focusTarget = null;
    this.autoFit = true;
    this.autoAngle = true;
    this.shift.set(0, 0);
  }

  private focusHop(from: string, to: string): void {
    const start = this.rolePosition(from);
    const end = this.rolePosition(to);
    if (!start || !end) return;

    const distance = start.distanceTo(end);
    this.focusTarget = start.add(end).multiplyScalar(0.5);
    this.focusZoom = clamp(11 / (distance + 4), 0.72, 1.8);
    this.autoFit = false;
  }

  private updateSlots(t: number): void {
    const selected = this.detail.selected();

    for (const slot of this.slots) {
      const role = this.slotFlowRole(slot.key);
      const flowActive = this.flowVisible && this.flowDim && !!role && this.flowRoles.has(role);
      const padTarget = flowActive || slot.key === this.activeKey || slot.key === selected ? 0.7 : 0.22;
      slot.padMat.opacity += (padTarget - slot.padMat.opacity) * 0.12;

      const node = slot.node;
      if (!node) continue;

      node.spawn = Math.min(1, node.spawn + 0.035);
      node.group.scale.setScalar(Math.max(easeOutBack(node.spawn), 0.0001));
      node.group.position.y = PIECE_Y + (1 - node.spawn) ** 2 * 4.5 + Math.sin(t * 0.002 + node.phase) * 0.06 * node.spawn;
      node.body.rotation.y = Math.PI / 4 + Math.sin(t * 0.0008 + node.phase) * 0.2;

      const boost = this.built && slot.key === selected ? 2.2 : this.hoverSlot === slot ? 1.7 : 1;
      let targetOpacity = node.targetOpacity;
      let targetGlow = node.baseGlow * boost;

      if (this.flowVisible && this.flowDim) {
        targetOpacity = flowActive ? 1 : 0.42;
        targetGlow = flowActive ? 2.4 : 0.5;
      }

      node.opacity += (targetOpacity - node.opacity) * 0.12;
      node.glow += (targetGlow - node.glow) * 0.12;
      
      node.group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
           const mat = child.material;
           if (Array.isArray(mat)) {
             mat.forEach(m => {
                m.opacity = node.opacity;
                if (m instanceof THREE.MeshPhysicalMaterial || m instanceof THREE.MeshStandardMaterial) {
                  m.emissiveIntensity = 0.2 * node.glow;
                }
             });
           } else if (mat) {
             mat.opacity = node.opacity;
             if (mat instanceof THREE.MeshPhysicalMaterial || mat instanceof THREE.MeshStandardMaterial) {
               mat.emissiveIntensity = 0.2 * node.glow;
             }
           }
        }
      });
    }
  }

  private updatePlatform(): void {
    this.platformSpawn = Math.min(1, this.platformSpawn + 0.035);
    this.platformGroup.scale.setScalar(0.92 + 0.08 * Math.min(easeOutBack(this.platformSpawn), 1));
  }

  private disposeObject(object: THREE.Object3D): void {
    object.traverse(child => {
      const item = child as THREE.Object3D & { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[]; };
      item.geometry?.dispose();
      const materials = Array.isArray(item.material) ? item.material : item.material ? [item.material] : [];
      materials.forEach(mat => mat.dispose());
    });
  }
}