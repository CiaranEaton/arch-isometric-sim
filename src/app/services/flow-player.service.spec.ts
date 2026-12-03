import { FlowModel, Hop, HopKind } from '../models/flow.models';
import { FlowPlayerService, hopVisualMs } from './flow-player.service';

const hop = (from: string, to: string, ms: number, kind: HopKind = 'request'): Hop => ({
  from,
  to,
  kind,
  label: `${from}->${to}`,
  ms,
  note: '',
  phase: 'server'
});

const model: FlowModel = {
  nodes: [],
  scenarios: [
    {
      id: 'first-load',
      title: 'Primera carga',
      steps: [
        { id: 'a', title: 'A', caption: '', hops: [hop('user', 'dns', 100, 'dns'), hop('dns', 'hosting', 100, 'dns')] },
        { id: 'b', title: 'B', caption: '', hops: [hop('hosting', 'frontend', 100, 'response')] }
      ]
    },
    {
      id: 'full',
      title: 'Todo seguido',
      steps: [
        {
          id: 'fa',
          title: 'A',
          caption: '',
          hops: [hop('user', 'dns', 100, 'dns'), hop('dns', 'hosting', 100, 'dns'), hop('hosting', 'frontend', 100, 'response')]
        }
      ]
    }
  ]
};

describe('FlowPlayerService', () => {
  let player: FlowPlayerService;

  beforeEach(() => {
    player = new FlowPlayerService();
    player.load(model);
  });

  it('loads the model, picks the first-load scenario and starts playing', () => {
    expect(player.scenarioId()).toBe('first-load');
    expect(player.playing()).toBe(true);
    expect(player.scenarios()).toHaveLength(2);
    expect(player.hops()).toHaveLength(3);
    expect(player.totalMs()).toBe(300);
    expect(player.currentStep()?.title).toBe('A');
    expect(player.currentHop()).toMatchObject({ from: 'user', to: 'dns' });
  });

  it('scales hop time between 420 ms and 1800 ms', () => {
    expect(hopVisualMs(hop('a', 'b', 10), 1)).toBe(420);
    expect(hopVisualMs(hop('a', 'b', 100), 1)).toBe(600);
    expect(hopVisualMs(hop('a', 'b', 500), 1)).toBe(1800);
    expect(hopVisualMs(hop('a', 'b', 100), 2)).toBe(300);
  });

  it('advances progress inside a hop before moving on', () => {
    player.tick(300);

    expect(player.hopIndex()).toBe(0);
    expect(player.hopProgress()).toBeCloseTo(0.5);
    expect(player.elapsedMs()).toBe(50);
    expect(player.progress()).toBeCloseTo(1 / 6);
    expect(player.playing()).toBe(true);
  });

  it('walks every hop and stops when the scenario finishes', () => {
    player.tick(600);
    expect(player.hopIndex()).toBe(1);

    player.tick(600);
    expect(player.hopIndex()).toBe(2);

    player.tick(600);
    expect(player.hopIndex()).toBe(3);
    expect(player.currentHop()).toBeNull();
    expect(player.finished()).toBe(true);
    expect(player.playing()).toBe(false);
    expect(player.elapsedMs()).toBe(300);
    expect(player.progress()).toBe(1);
  });

  it('jumps between step boundaries without losing the playing state', () => {
    player.nextStep();

    expect(player.hopIndex()).toBe(2);
    expect(player.currentStepIndex()).toBe(1);
    expect(player.currentStep()?.title).toBe('B');
    expect(player.playing()).toBe(true);

    player.prevStep();
    expect(player.hopIndex()).toBe(0);
    expect(player.currentStep()?.title).toBe('A');
  });

  it('restarts from the last step when advancing past the end', () => {
    player.jumpToStep(1);
    player.nextStep();

    expect(player.hopIndex()).toBe(3);
    expect(player.finished()).toBe(true);
    expect(player.playing()).toBe(false);
  });

  it('halves the visual duration when the speed is doubled', () => {
    player.setSpeed(2);
    player.restart();
    player.tick(300);

    expect(player.hopIndex()).toBe(1);
    expect(player.hopProgress()).toBe(0);
  });

  it('switches scenarios and restarts playback', () => {
    player.jumpToStep(1);
    player.selectScenario('full');

    expect(player.scenarioId()).toBe('full');
    expect(player.hopIndex()).toBe(0);
    expect(player.hopProgress()).toBe(0);
    expect(player.playing()).toBe(true);
    expect(player.currentStep()?.title).toBe('A');
  });

  it('exposes phase totals and the legend of the active scenario', () => {
    expect(player.phaseRows()).toEqual([
      { key: 'server', label: 'Servidor + BD', ms: 300, color: '#34d399' }
    ]);
    expect(player.legend().map(item => item.kind)).toEqual(['dns', 'response']);
  });

  it('pause stops the clock and play resumes it', () => {
    player.pause();
    player.tick(600);
    expect(player.hopIndex()).toBe(0);

    player.play();
    player.tick(600);
    expect(player.hopIndex()).toBe(1);
  });

  it('restarts automatically when play is pressed after finishing', () => {
    player.tick(1800);
    expect(player.finished()).toBe(true);

    player.play();

    expect(player.finished()).toBe(false);
    expect(player.playing()).toBe(true);
    expect(player.hopIndex()).toBe(0);
  });
});
