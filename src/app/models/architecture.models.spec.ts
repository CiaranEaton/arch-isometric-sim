import { OPTION_CATALOG, ROUTES } from './architecture.models';

describe('architecture catalog', () => {
  it('every route option exists in the catalog', () => {
    const missing: string[] = [];

    for (const route of ROUTES) {
      for (const step of route.steps) {
        for (const id of step.options) {
          if (!OPTION_CATALOG[id]) missing.push(`${route.id}/${step.category}/${id}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it('every route step has a unique category and at least two options', () => {
    for (const route of ROUTES) {
      const categories = route.steps.map(step => step.category);
      expect(new Set(categories).size).toBe(categories.length);

      for (const step of route.steps) {
        expect(step.options.length).toBeGreaterThanOrEqual(2);
        expect(new Set(step.options).size).toBe(step.options.length);
      }
    }
  });

  it('keeps the catalog id and key in sync', () => {
    for (const [key, option] of Object.entries(OPTION_CATALOG)) {
      expect(option.id).toBe(key);
    }
  });

  it('offers the native mobile choices on their routes', () => {
    const optionsFor = (routeId: string, category: string): string[] =>
      ROUTES.find(route => route.id === routeId)?.steps.find(step => step.category === category)?.options ?? [];

    expect(optionsFor('mobile-ios', 'mobile')).toEqual(['swift_xcode', 'objectivec_xcode']);
    expect(optionsFor('mobile-android', 'mobile')).toEqual(['kotlin_android', 'java_android']);
    expect(optionsFor('mobile-cross', 'mobile')).toContain('react_native');
    expect(optionsFor('mobile-cross', 'mobile')).toContain('flutter');
  });

  it('includes the expanded data, queue, cache and mobile technologies', () => {
    for (const id of [
      'mysql', 'mongodb', 'couchdb', 'cassandra', 'elasticsearch', 'neo4j', 'arangodb',
      'redis', 'kafka', 'rabbitmq', 'sqs', 'zeromq', 'nginx_server', 'apache_server',
      'terraform', 'ansible', 'chef', 'jenkins', 'github_actions', 'gitlab_ci',
      'docker_only', 'kubernetes_containers', 'openshift_containers',
      'prometheus_grafana', 'elk', 'swift_xcode', 'kotlin_android', 'react_native', 'flutter',
      'cloudflare_edge', 'cloudflare_cdn', 'negative_cache', 'bloom_filter',
      'nginx_lb', 'redis_sessions', 'stateless_signed', 's3_storage', 'horizontal_scaling'
    ]) {
      expect(OPTION_CATALOG[id]).toBeDefined();
    }
  });
});
