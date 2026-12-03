import { FlowInput, buildFlowModel, summarizeFlow } from './flow-scenarios';
import { FlowModel, FlowScenarioId, FlowStep } from './flow.models';

const scenarioOf = (model: FlowModel, id: FlowScenarioId): FlowStep[] => {
  const found = model.scenarios.find(scenario => scenario.id === id);
  expect(found).toBeDefined();
  return found!.steps;
};

const hopsOf = (steps: readonly FlowStep[]) => steps.flatMap(step => step.hops);

const fullStackSimple: FlowInput = {
  routeId: 'fullstack-simple',
  categories: ['frontend', 'backend', 'database', 'auth', 'devops', 'domain'],
  selection: {
    frontend: 'react',
    backend: 'express',
    database: 'supabase_postgres',
    auth: 'supabase_auth',
    devops: 'vercel',
    domain: 'cloudflare_dns'
  }
};

describe('buildFlowModel', () => {
  it('builds the acceptance stack nodes with provider zones', () => {
    const model = buildFlowModel(fullStackSimple);
    const byKey = new Map(model.nodes.map(node => [node.key, node]));

    expect(model.nodes.map(node => node.key)).toEqual([
      'user',
      'dns',
      'hosting',
      'frontend',
      'auth',
      'backend',
      'database'
    ]);
    expect(byKey.get('frontend')?.zone).toBe('vercel');
    expect(byKey.get('frontend')?.servedBy).toBe('hosting');
    expect(byKey.get('auth')?.zone).toBe('supabase');
    expect(byKey.get('database')?.zone).toBe('supabase');
  });

  it('orders first load as DNS, HTML and assets', () => {
    const steps = scenarioOf(buildFlowModel(fullStackSimple), 'first-load');
    const hops = hopsOf(steps);

    expect(steps.map(step => step.title)).toEqual([
      'Consulta DNS',
      'Resolución DNS',
      'Conexión segura',
      'Entrega del HTML',
      'Petición de assets',
      'Descarga de assets'
    ]);
    expect(hops.map(hop => `${hop.from}->${hop.to}:${hop.kind}`)).toEqual([
      'user->dns:dns',
      'dns->hosting:dns',
      'user->hosting:handshake',
      'hosting->frontend:response',
      'frontend->user:response',
      'user->frontend:request',
      'frontend->user:download'
    ]);
    expect(hops.find(hop => hop.from === 'dns')?.label).toBe('A · 76.76.21.21');
    expect(hops.find(hop => hop.label === 'HTML · 120 KB')).toBeDefined();
    expect(hops.find(hop => hop.label === 'JS/CSS · 40 archivos')?.burst).toBe(6);
    expect(hops.find(hop => hop.label === 'GET /assets/*')?.burst).toBe(6);
  });

  it('derives the first-load phase totals and the ready chip', () => {
    const steps = scenarioOf(buildFlowModel(fullStackSimple), 'first-load');
    const last = steps[steps.length - 1];
    const chips = last.chips ?? [];

    expect(summarizeFlow(steps)).toEqual({
      dns: 24,
      connection: 35,
      auth: 0,
      server: 50,
      download: 80,
      total: 189
    });
    expect(chips[chips.length - 1].text).toBe('página lista · 189 ms');
  });

  it('logs in through the external auth provider', () => {
    const steps = scenarioOf(buildFlowModel(fullStackSimple), 'login');
    const hops = hopsOf(steps);

    expect(hops).toHaveLength(2);
    expect(hops[0]).toMatchObject({
      from: 'frontend',
      to: 'auth',
      kind: 'request',
      label: 'POST /auth/v1/token · password',
      phase: 'auth'
    });
    expect(hops[1]).toMatchObject({
      from: 'auth',
      to: 'frontend',
      kind: 'auth',
      label: 'JWT · exp 1 h'
    });
    expect(steps[1].chips?.[0]).toEqual({ node: 'auth', text: 'token válido · 1 h' });
  });

  it('sends the JWT to the backend, verifies it and queries Postgres', () => {
    const steps = scenarioOf(buildFlowModel(fullStackSimple), 'data');
    const hops = hopsOf(steps);

    expect(hops.map(hop => hop.kind)).toEqual([
      'request',
      'auth',
      'auth',
      'query',
      'response',
      'response'
    ]);
    expect(hops[0]).toMatchObject({
      from: 'frontend',
      to: 'backend',
      label: 'GET /api/products · Bearer JWT'
    });
    expect(hops[1].label).toBe('verify JWT');
    expect(hops[3].label).toBe('SELECT id, name, price FROM products');
    expect(hops[5].label).toBe('JSON · 8 KB · 200 OK');
    expect(summarizeFlow(steps).total).toBe(111);
  });

  it('routes requests through optional edge layers and demonstrates shared data services', () => {
    const input: FlowInput = {
      ...fullStackSimple,
      categories: [
        ...fullStackSimple.categories,
        'cache',
        'edge',
        'cdn',
        'load_balancer',
        'session_storage',
        'object_storage'
      ],
      selection: {
        ...fullStackSimple.selection,
        cache: 'redis',
        edge: 'cloudflare_edge',
        cdn: 'cloudflare_cdn',
        load_balancer: 'cloud_lb',
        session_storage: 'redis_sessions',
        object_storage: 's3_storage'
      }
    };
    const model = buildFlowModel(input);
    const steps = scenarioOf(model, 'data');
    const hops = hopsOf(steps);
    const touched = new Set(
      hopsOf(model.scenarios.flatMap(scenario => scenario.steps)).flatMap(hop => [hop.from, hop.to])
    );

    expect(hops.some(hop => hop.from === 'frontend' && hop.to === 'cdn')).toBe(true);
    expect(hops.some(hop => hop.from === 'cdn' && hop.to === 'edge')).toBe(true);
    expect(hops.some(hop => hop.from === 'edge' && hop.to === 'load_balancer')).toBe(true);
    expect(hops.some(hop => hop.from === 'load_balancer' && hop.to === 'backend')).toBe(true);
    expect(steps.map(step => step.id)).toContain('data-cache-check');
    expect(steps.map(step => step.id)).toContain('data-cache-fill');
    expect(steps.map(step => step.id)).toContain('session-check');
    expect(steps.map(step => step.id)).toContain('data-object');
    expect(model.nodes.map(node => node.key).filter(key => !touched.has(key))).toEqual([]);
  });

  it('concatenates all scenarios into Todo seguido with unique ids', () => {
    const model = buildFlowModel(fullStackSimple);
    const first = scenarioOf(model, 'first-load');
    const login = scenarioOf(model, 'login');
    const signup = scenarioOf(model, 'signup');
    const data = scenarioOf(model, 'data');
    const full = scenarioOf(model, 'full');
    const ids = full.map(step => step.id);

    expect(full).toHaveLength(first.length + login.length + signup.length + data.length);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every(id => id.startsWith('full-'))).toBe(true);
    expect(full[full.length - 1].chips?.some(chip => chip.text.startsWith('datos listos'))).toBe(true);
  });

  it('connects every node in at least one hop', () => {
    const model = buildFlowModel(fullStackSimple);
    const touched = new Set(
      hopsOf(model.scenarios.flatMap(scenario => scenario.steps)).flatMap(hop => [hop.from, hop.to])
    );

    expect(model.nodes.map(node => node.key).filter(key => !touched.has(key))).toEqual([]);
  });

  it('keeps frontend-only stacks without backend, auth or data scenarios', () => {
    const input: FlowInput = {
      routeId: 'frontend',
      categories: ['frontend', 'styling', 'devops', 'domain'],
      selection: {
        frontend: 'vue',
        styling: 'tailwind',
        devops: 'vercel',
        domain: 'cloudflare_dns'
      }
    };
    const model = buildFlowModel(input);
    const hops = hopsOf(scenarioOf(model, 'first-load'));

    expect(model.nodes.map(node => node.key)).toEqual(['user', 'dns', 'hosting', 'frontend']);
    expect(model.scenarios.map(scenario => scenario.id)).toEqual(['first-load', 'full']);
    expect(hops.some(hop => ['backend', 'database', 'auth'].includes(hop.to))).toBe(false);
  });

  it('routes jwt_custom login through the backend without an auth node', () => {
    const input: FlowInput = {
      routeId: 'backend',
      categories: ['backend', 'database', 'auth', 'devops', 'domain'],
      selection: {
        backend: 'nestjs',
        database: 'postgres_managed',
        auth: 'jwt_custom',
        devops: 'railway',
        domain: 'cloudflare_dns'
      }
    };
    const model = buildFlowModel(input);
    const loginHops = hopsOf(scenarioOf(model, 'login'));

    expect(model.nodes.map(node => node.key)).toEqual(['user', 'dns', 'hosting', 'backend', 'database']);
    expect(loginHops.map(hop => hop.kind)).toEqual(['request', 'query', 'response', 'auth']);
    expect(loginHops[0]).toMatchObject({ from: 'user', to: 'backend' });
    expect(loginHops[loginHops.length - 1]).toMatchObject({ from: 'backend', to: 'user' });
  });

  it('adds a gateway to enterprise stacks', () => {
    const input: FlowInput = {
      routeId: 'fullstack-enterprise',
      categories: ['system', 'frontend', 'backend', 'database', 'auth', 'devops', 'domain', 'cicd'],
      selection: {
        system: 'nx_monorepo',
        frontend: 'angular',
        backend: 'nestjs',
        database: 'postgres_managed',
        auth: 'cognito',
        devops: 'docker_k8s',
        domain: 'route53',
        cicd: 'github_actions'
      }
    };
    const model = buildFlowModel(input);
    const byKey = new Map(model.nodes.map(node => [node.key, node]));
    const dataHops = hopsOf(scenarioOf(model, 'data'));

    expect(byKey.get('gateway')).toBeDefined();
    expect(byKey.get('auth')?.zone).toBe('aws');
    expect(byKey.get('backend')?.zone).toBe('kubernetes');
    expect(dataHops.some(hop => hop.from === 'gateway' && hop.to === 'backend')).toBe(true);
    expect(dataHops.some(hop => hop.from === 'gateway' && hop.to === 'auth')).toBe(true);
  });

  it('queries Supabase directly when there is no backend', () => {
    const input: FlowInput = {
      routeId: 'fullstack-simple',
      categories: ['frontend', 'database', 'auth', 'devops', 'domain'],
      selection: {
        frontend: 'react',
        database: 'supabase_postgres',
        auth: 'supabase_auth',
        devops: 'vercel',
        domain: 'cloudflare_dns'
      }
    };
    const model = buildFlowModel(input);
    const dataHops = hopsOf(scenarioOf(model, 'data'));

    expect(model.nodes.some(node => node.key === 'backend')).toBe(false);
    expect(dataHops.map(hop => `${hop.from}->${hop.to}:${hop.kind}`)).toEqual([
      'frontend->database:query',
      'database->frontend:response'
    ]);
    expect(dataHops[0].label).toBe('GET /rest/v1/products · Bearer JWT');
    expect(summarizeFlow(scenarioOf(model, 'data')).total).toBe(28);
  });

  it('changes the flow by changing a wizard option', () => {
    const model = buildFlowModel({
      ...fullStackSimple,
      selection: { ...fullStackSimple.selection, devops: 'railway' }
    });
    const hosting = model.nodes.find(node => node.key === 'hosting');
    const dnsHop = hopsOf(scenarioOf(model, 'first-load')).find(hop => hop.from === 'dns');

    expect(hosting?.zone).toBe('railway');
    expect(dnsHop?.label).toBe('CNAME · *.up.railway.app');
  });

  it('uses the provider-specific auth recipe', () => {
    const model = buildFlowModel({
      ...fullStackSimple,
      selection: { ...fullStackSimple.selection, auth: 'auth0' }
    });
    const loginHops = hopsOf(scenarioOf(model, 'login'));

    expect(loginHops[0].label).toBe('GET /authorize?… · OAuth');
    expect(loginHops[1].label).toBe('JWT · id_token');
  });

  it('does not create an auth node for jwt_custom in a full stack', () => {
    const model = buildFlowModel({
      ...fullStackSimple,
      selection: { ...fullStackSimple.selection, auth: 'jwt_custom' }
    });

    expect(model.nodes.some(node => node.key === 'auth')).toBe(false);
    expect(hopsOf(scenarioOf(model, 'login'))[0]).toMatchObject({
      from: 'frontend',
      to: 'backend'
    });
  });
});
