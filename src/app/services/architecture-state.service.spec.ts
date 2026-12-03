import { ArchitectureStateService } from './architecture-state.service';

describe('ArchitectureStateService', () => {
  let state: ArchitectureStateService;

  beforeEach(() => {
    state = new ArchitectureStateService();
  });

  it('starts on the project step with the default route', () => {
    expect(state.step()).toBe(0);
    expect(state.routeId()).toBe('fullstack-simple');
    expect(state.reached()).toBe(0);
    expect(state.isBuilt()).toBe(false);
    expect(state.selection()).toEqual({});
  });

  it('preselects the recommended option when advancing', () => {
    state.next();

    expect(state.step()).toBe(1);
    expect(state.reached()).toBe(1);
    expect(state.selectedId()).toBe('react');
    expect(state.selection()['frontend']).toBe('react');
  });

  it('keeps a manual choice when going back and forward again', () => {
    state.next();
    state.select('angular');
    state.next();

    expect(state.step()).toBe(2);

    state.back();

    expect(state.step()).toBe(1);

    state.next();

    expect(state.step()).toBe(2);
    expect(state.selection()['frontend']).toBe('angular');
  });

  it('changes route only from the project step and resets progress', () => {
    state.next();
    state.next();
    state.goToStep(0);
    state.select('backend');

    expect(state.routeId()).toBe('backend');
    expect(state.selection()).toEqual({});
    expect(state.reached()).toBe(0);
    expect(state.step()).toBe(0);
  });

  it('does not jump past the furthest reached step', () => {
    state.next();
    state.goToStep(2);
    expect(state.step()).toBe(1);

    state.next();
    expect(state.step()).toBe(2);

    state.goToStep(1);
    expect(state.step()).toBe(1);
  });

  it('builds only from the last step', () => {
    while (!state.isLastStep()) state.next();
    expect(state.isBuilt()).toBe(false);

    state.next();

    expect(state.isBuilt()).toBe(true);
  });

  it('reset keeps choices and returns to the start', () => {
    state.next();
    state.select('angular');
    state.next();
    state.reset();

    expect(state.step()).toBe(0);
    expect(state.isBuilt()).toBe(false);
    expect(state.selection()['frontend']).toBe('angular');
  });

  it('recommends the strongest match and never recommends the project type', () => {
    expect(state.recommendedId()).toBeNull();

    state.select('backend');
    state.next();

    expect(state.recommendedId()).toBe('nestjs');
    expect(state.selectedId()).toBe('nestjs');
  });

  it('lists chosen options in flow order', () => {
    state.next();
    state.select('vue');
    state.next();

    expect(state.chosen().map(item => item.step.category)).toEqual(['frontend', 'backend']);
    expect(state.chosen()[0].option.id).toBe('vue');
  });

  it('exposes the fit reason for any option in the current context', () => {
    state.select('fullstack-enterprise');
    state.next();
    state.select('nx_monorepo');
    state.next();

    const angular = state.activeStep().options.find(option => option.id === 'angular');

    expect(angular).toBeDefined();
    expect(state.reasonFor(angular!)).toContain('Estructura opinada');
  });

  it('builds a complete preset without walking the wizard', () => {
    state.buildPreset('fullstack-simple', {
      frontend: 'react',
      backend: 'express',
      database: 'supabase_postgres',
      auth: 'supabase_auth',
      devops: 'vercel',
      domain: 'cloudflare_dns'
    });

    expect(state.isBuilt()).toBe(true);
    expect(state.routeId()).toBe('fullstack-simple');
    expect(state.step()).toBe(state.steps().length - 1);
    expect(state.selection()['database']).toBe('supabase_postgres');
  });

  it('fills missing preset options with the first valid choice', () => {
    state.buildPreset('fullstack-simple', { frontend: 'not-a-real-option' });

    expect(state.selection()['frontend']).toBe('react');
    expect(state.selection()['backend']).toBe('express');
    expect(state.chosen().length).toBe(state.steps().length - 1);
  });
});
