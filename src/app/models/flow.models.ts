/**
 * Declarative description of what travels through the selected stack.
 * Hops point to node keys (not layer ids), so the flow does not depend on layout.
 */

export type HopKind =
  | 'dns'
  | 'handshake'
  | 'request'
  | 'response'
  | 'auth'
  | 'query'
  | 'download';

/** Bucket used by the HUD to accumulate time. */
export type FlowPhase = 'dns' | 'connection' | 'auth' | 'server' | 'download';

export type FlowNodeRole =
  | 'user'
  | 'dns'
  | 'hosting'
  | 'edge'
  | 'cdn'
  | 'frontend'
  | 'auth'
  | 'gateway'
  | 'backend'
  | 'database'
  | 'cache'
  | 'load_balancer'
  | 'sessions'
  | 'objects';

export type FlowScenarioId = 'first-load' | 'login' | 'signup' | 'data' | 'full';

export interface Hop {
  from: string;
  to: string;
  kind: HopKind;
  /** What travels: "GET /", "Bearer JWT", "SELECT … FROM products", "HTML · 120 KB". */
  label: string;
  /** Estimated latency in milliseconds. */
  ms: number;
  /** One short sentence about what happens. */
  note: string;
  phase: FlowPhase;
  /** Number of simultaneous packets (asset bursts). */
  burst?: number;
}

export interface FlowNode {
  key: string;
  role: FlowNodeRole;
  optionId?: string;
  label: string;
  /** Provider group used to draw a shared frame (e.g. "supabase", "vercel"). */
  zone?: string;
  /** Node that serves this piece (the frontend lives in the hosting zone). */
  servedBy?: string;
}

export interface FlowChip {
  node: string;
  text: string;
}

export interface FlowStep {
  id: string;
  title: string;
  caption: string;
  hops: Hop[];
  chips?: FlowChip[];
}

export interface FlowScenario {
  id: FlowScenarioId;
  title: string;
  steps: FlowStep[];
}

export interface FlowModel {
  nodes: FlowNode[];
  scenarios: FlowScenario[];
}

export interface FlowPhaseTotals {
  dns: number;
  connection: number;
  auth: number;
  server: number;
  download: number;
  total: number;
}

export interface HopKindMeta {
  color: string;
  label: string;
}

export const HOP_PHASES: readonly FlowPhase[] = ['dns', 'connection', 'auth', 'server', 'download'];

export const HOP_KIND_META: Record<HopKind, HopKindMeta> = {
  dns: { color: '#f472b6', label: 'DNS' },
  handshake: { color: '#a78bfa', label: 'Conexión' },
  request: { color: '#fb923c', label: 'Petición' },
  response: { color: '#22c55e', label: 'Respuesta' },
  auth: { color: '#f59e0b', label: 'Auth / JWT' },
  query: { color: '#84cc16', label: 'Consulta' },
  download: { color: '#38bdf8', label: 'Descarga' }
};

export const PHASE_LABEL: Record<FlowPhase, string> = {
  dns: 'DNS',
  connection: 'Conexión',
  auth: 'Auth',
  server: 'Servidor + BD',
  download: 'Descarga'
};
