import * as THREE from 'three';
import { HOP_KIND_META, Hop } from '../../models/flow.models';
import { makeCurve } from './connectors';

export interface FlowEdge {
  from: string;
  to: string;
}

interface EdgeVisual {
  key: string;
  a: string;
  b: string;
  curve: THREE.CatmullRomCurve3;
  pipeMesh: THREE.Mesh;
  coreMesh: THREE.Mesh;
  arrowMeshes: THREE.Mesh[];
  pipeMat: THREE.MeshBasicMaterial;
  coreMat: THREE.MeshBasicMaterial;
  arrowMat: THREE.MeshBasicMaterial;
  glow: number;
  direction: number; // 1 = a->b, -1 = b->a
}

interface Packet {
  group: THREE.Group;
  coreMat: THREE.MeshBasicMaterial;
  haloMat: THREE.MeshBasicMaterial;
}

const MAX_PACKETS = 24;
const TRAIL_STEP = 0.038;
const ARROW_COUNT = 8; // número de flechas por tubo

const edgeKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

function disposeObject(object: THREE.Object3D): void {
  object.traverse(child => {
    const item = child as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    item.geometry?.dispose();
    const materials = Array.isArray(item.material) ? item.material : item.material ? [item.material] : [];
    materials.forEach(material => material.dispose());
  });
}

function createArrowGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.07, 0.18, 6, 1);
  geo.translate(0, 0, 0.09); // punta en el origen
  geo.rotateX(-Math.PI / 2); // apuntar hacia +Z
  return geo;
}

/**
 * Draws the real network of the selected stack: clear tubes with directional arrows
 * for every role pair used by the flow, plus a bright core, travelling packets
 * and a floating label for the active hop.
 * It has no knowledge of playback: the canvas calls `update` with the current hop + progress.
 */
export class FlowLayer {
  readonly group = new THREE.Group();

  private readonly edgesGroup = new THREE.Group();
  private readonly packetsGroup = new THREE.Group();
  private readonly edges = new Map<string, EdgeVisual>();
  private readonly packets: Packet[] = [];

  private readonly label: HTMLDivElement;
  private labelKey = '';
  private labelWidth = 160;
  private readonly labelPoint = new THREE.Vector3();
  private visible = false;
  private readonly coreGeometry = new THREE.SphereGeometry(0.16, 10, 10);
  private readonly haloGeometry = new THREE.SphereGeometry(0.34, 10, 10);

  constructor(private readonly overlay: HTMLElement) {
    this.label = document.createElement('div');
    this.label.className = 'sb3d-flow-label';
    overlay.appendChild(this.label);

    this.group.add(this.edgesGroup, this.packetsGroup);

    for (let i = 0; i < MAX_PACKETS; i++) {
      const coreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true });
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const group = new THREE.Group();
      group.add(
        new THREE.Mesh(this.coreGeometry, coreMat),
        new THREE.Mesh(this.haloGeometry, haloMat)
      );
      group.visible = false;
      this.packetsGroup.add(group);
      this.packets.push({ group, coreMat, haloMat });
    }
  }

  setTopology(nodes: Map<string, THREE.Vector3>, edges: readonly FlowEdge[]): void {
    this.clearEdges();

    const seen = new Set<string>();
    for (const edge of edges) {
      const a = nodes.get(edge.from);
      const b = nodes.get(edge.to);
      if (!a || !b) continue;

      const key = edgeKey(edge.from, edge.to);
      if (seen.has(key)) continue;
      seen.add(key);

      const sortedA = edge.from < edge.to ? edge.from : edge.to;
      const sortedB = edge.from < edge.to ? edge.to : edge.from;
      const curve = makeCurve(a, b);
      const direction = edge.from === sortedA ? 1 : -1;

      const pipeMat = new THREE.MeshBasicMaterial({
        color: 0x0b1a2e,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const arrowMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const pipeMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.12, 8, false), pipeMat);
      const coreMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.05, 8, false), coreMat);

      const arrowGeo = createArrowGeometry();
      const arrowMeshes: THREE.Mesh[] = [];
      for (let i = 0; i < ARROW_COUNT; i++) {
        const arrow = new THREE.Mesh(arrowGeo, arrowMat);
        arrow.visible = false;
        this.edgesGroup.add(arrow);
        arrowMeshes.push(arrow);
      }

      this.edgesGroup.add(pipeMesh, coreMesh);
      this.edges.set(key, { key, a: sortedA, b: sortedB, curve, pipeMesh, coreMesh, arrowMeshes, pipeMat, coreMat, arrowMat, glow: 0, direction });
    }
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.group.visible = visible;
    if (!visible) {
      this.label.style.opacity = '0';
      this.packets.forEach(packet => (packet.group.visible = false));
      this.edges.forEach(e => e.arrowMeshes.forEach(a => a.visible = false));
    }
  }

  update(hop: Hop | null, progress: number, camera: THREE.Camera, width: number, height: number): void {
    if (!this.visible) return;

    const activeKey = hop ? edgeKey(hop.from, hop.to) : '';
    const active = activeKey ? this.edges.get(activeKey) : undefined;
    const color = hop ? HOP_KIND_META[hop.kind].color : '#64748b';

    for (const edge of this.edges.values()) {
      const on = edge === active;
      edge.glow += ((on ? 1 : 0) - edge.glow) * 0.25;
      if (on) edge.coreMat.color.set(color);
      else edge.coreMat.color.set(0x38bdf8);
      edge.coreMat.opacity = 0.35 + edge.glow * 0.65;
      edge.pipeMat.opacity = 0.22 + edge.glow * 0.35;
      edge.arrowMat.color.set(on ? color : 0x38bdf8);
      edge.arrowMat.opacity = on ? 0.9 : 0.15;
    }

    this.updatePackets(hop, progress, active, color);
    this.updateArrows(active);
    this.updateLabel(hop, progress, active, camera, width, height);
  }

  clear(): void {
    this.clearEdges();
    this.label.remove();
    this.packets.forEach(packet => {
      this.packetsGroup.remove(packet.group);
      packet.coreMat.dispose();
      packet.haloMat.dispose();
    });
    this.packets.length = 0;
    this.coreGeometry.dispose();
    this.haloGeometry.dispose();
  }

  dispose(): void {
    this.clear();
  }

  private updatePackets(
    hop: Hop | null,
    progress: number,
    edge: EdgeVisual | undefined,
    color: string
  ): void {
    let used = 0;

    if (hop && edge && progress > 0.001) {
      const reversed = hop.from !== edge.a;
      const head = reversed ? 1 - progress : progress;
      const direction = reversed ? 1 : -1;
      const count = Math.max(1, Math.min(hop.burst ?? 1, MAX_PACKETS));

      for (let i = 0; i < count && used < MAX_PACKETS; i++) {
        const t = clamp01(head + direction * i * TRAIL_STEP);
        const packet = this.packets[used++];
        edge.curve.getPoint(t, packet.group.position);
        packet.group.visible = true;
        packet.coreMat.color.set(color);
        packet.haloMat.color.set(color);
        const fade = 1 - i / (count + 1);
        packet.coreMat.opacity = 0.6 + 0.4 * fade;
        packet.haloMat.opacity = 0.24 * fade;
      }
    }

    for (let i = used; i < this.packets.length; i++) this.packets[i].group.visible = false;
  }

  private updateArrows(active: EdgeVisual | undefined): void {
    for (const edge of this.edges.values()) {
      const on = edge === active;
      const baseSpeed = 0.0015;
      const speed = on ? baseSpeed * 3 : baseSpeed;
      const time = performance.now() * speed * edge.direction;
      const period = 1 / ARROW_COUNT;

      for (let i = 0; i < ARROW_COUNT; i++) {
        const t = (time + i * period) % 1;
        edge.curve.getPoint(t, edge.arrowMeshes[i].position);
        const tangent = edge.curve.getTangent(t);
        edge.arrowMeshes[i].quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
        edge.arrowMeshes[i].visible = on || (!on && i % 3 === 0); // mostrar 1/3 flechas en reposo
      }
    }
  }

  private updateLabel(
    hop: Hop | null,
    progress: number,
    edge: EdgeVisual | undefined,
    camera: THREE.Camera,
    width: number,
    height: number
  ): void {
    if (!hop || !edge) {
      this.label.style.opacity = '0';
      return;
    }

    const reversed = hop.from !== edge.a;
    const t = clamp01(reversed ? 1 - progress : progress);
    edge.curve.getPoint(t, this.labelPoint);
    this.labelPoint.project(camera);

    if (this.labelPoint.z > 1) {
      this.label.style.opacity = '0';
      return;
    }

    const key = `${hop.kind}|${hop.label}`;
    if (key !== this.labelKey) {
      this.labelKey = key;
      this.label.textContent = `${HOP_KIND_META[hop.kind].label} · ${hop.label}`;
      this.label.style.borderColor = HOP_KIND_META[hop.kind].color;
      this.labelWidth = this.label.offsetWidth || 160;
    }

    const x = (this.labelPoint.x * 0.5 + 0.5) * width;
    const y = (-this.labelPoint.y * 0.5 + 0.5) * height;
    this.label.style.transform = `translate3d(${Math.round(x - this.labelWidth / 2)}px, ${Math.round(y - 46)}px, 0)`;
    this.label.style.opacity = '1';
  }

  private clearEdges(): void {
    this.edgesGroup.children.slice().forEach(child => {
      this.edgesGroup.remove(child);
      disposeObject(child);
    });
    this.edges.clear();
  }
}