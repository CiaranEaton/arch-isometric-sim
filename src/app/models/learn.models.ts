import { ArchitectureSelection, ProjectTypeId } from './architecture.models';

export type LearnChapterStatus = 'ready' | 'soon';

export interface LearnChapter {
  id: string;
  number: string;
  title: string;
  summary: string;
  status: LearnChapterStatus;
}

/** Reading order of the guide. Only the first chapter is available in this cut. */
export const LEARN_CHAPTERS: readonly LearnChapter[] = [
  {
    id: 'fundamentos',
    number: '01',
    title: 'Fundamentos',
    summary: 'Usuarios, tráfico, peticiones y latencia.',
    status: 'ready'
  },
  {
    id: 'escalado',
    number: '02',
    title: 'Escalado',
    summary: 'Vertical, horizontal, balanceo y límites.',
    status: 'soon'
  },
  {
    id: 'almacenamiento',
    number: '03',
    title: 'Almacenamiento',
    summary: 'Relacional, documentos, caché y backups.',
    status: 'soon'
  },
  {
    id: 'comunicacion',
    number: '04',
    title: 'Comunicación',
    summary: 'REST, colas, eventos y tiempo real.',
    status: 'soon'
  },
  {
    id: 'fiabilidad',
    number: '05',
    title: 'Fiabilidad',
    summary: 'Timeouts, reintentos, caos y observabilidad.',
    status: 'soon'
  },
  {
    id: 'arquitectura',
    number: '06',
    title: 'Arquitectura',
    summary: 'Monolito, servicios y límites de dominio.',
    status: 'soon'
  },
  {
    id: 'seguridad',
    number: '07',
    title: 'Seguridad',
    summary: 'Autenticación, permisos y superficie de ataque.',
    status: 'soon'
  },
  {
    id: 'despliegue',
    number: '08',
    title: 'Despliegue',
    summary: 'CI/CD, entornos, contenedores y rollback.',
    status: 'soon'
  },
  {
    id: 'diseno-completo',
    number: '09',
    title: 'Diseño completo',
    summary: 'Un sistema real, decisión por decisión.',
    status: 'soon'
  }
];

/**
 * Example stack used when a chapter opens the map.
 * Every id exists in the route catalog, so the preset is always buildable.
 */
export const DEMO_PRESET: { routeId: ProjectTypeId; selection: ArchitectureSelection } = {
  routeId: 'fullstack-simple',
  selection: {
    frontend: 'react',
    backend: 'express',
    database: 'supabase_postgres',
    auth: 'supabase_auth',
    devops: 'vercel',
    domain: 'cloudflare_dns'
  }
};

export interface TrafficInput {
  dailyUsers: number;
  requestsPerUser: number;
  peakFactor: number;
  avgLatencyMs: number;
  cacheHitRatio: number;
}

export interface TrafficEstimate {
  dailyRequests: number;
  averageRps: number;
  peakRps: number;
  concurrentRequests: number;
  databaseRps: number;
  cacheSavedRps: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Small traffic model used by the calculator.
 * - Average RPS spreads the daily requests over 86.400 seconds.
 * - Peak RPS multiplies the average by a peak factor (traffic is never flat).
 * - In-flight requests use Little's Law: concurrency ≈ RPS × latency.
 * - Cache hit ratio removes that share of reads before they reach the database.
 */
export function estimateTraffic(input: TrafficInput): TrafficEstimate {
  const dailyUsers = Math.max(0, input.dailyUsers || 0);
  const requestsPerUser = Math.max(0, input.requestsPerUser || 0);
  const peakFactor = Math.max(1, input.peakFactor || 1);
  const latencySeconds = Math.max(0, input.avgLatencyMs || 0) / 1000;
  const hitRatio = clamp(input.cacheHitRatio || 0, 0, 1);

  const dailyRequests = dailyUsers * requestsPerUser;
  const averageRps = dailyRequests / 86_400;
  const peakRps = averageRps * peakFactor;

  return {
    dailyRequests,
    averageRps,
    peakRps,
    concurrentRequests: peakRps * latencySeconds,
    databaseRps: peakRps * (1 - hitRatio),
    cacheSavedRps: peakRps * hitRatio
  };
}
