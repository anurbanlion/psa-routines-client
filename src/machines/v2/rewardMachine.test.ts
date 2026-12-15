import { interpret } from 'xstate';
import rewardMachine from './rewardMachine';

jest.mock('../../services/alarmService', () => ({
  getAlarm: () => ({ play: jest.fn() }),
}));

beforeEach(() => localStorage.clear());

test('saves and restores the linked session and sorted milestones', () => {
  const actor = interpret(rewardMachine).start();
  actor.send({ type: 'OPEN_CONFIGURATION_MODAL' });
  expect(actor.getSnapshot()?.matches('configuration')).toBe(true);
  actor.send({ type: 'SAVE_CONFIGURATION', linkedSessionId: 'session-1', milestones: [60000, 30000] });
  expect(localStorage.getItem('GLOBAL_CONFIG_LINKED_ID')).toBe('session-1');
  expect(localStorage.getItem('GLOBAL_CONFIG_MILESTONES')).toBe('[30000,60000]');
  expect(actor.getSnapshot()?.context.savedMilestones).toEqual([30000, 60000]);
  actor.stop();
  const restored = rewardMachine.withContext({ ...rewardMachine.context,
    linkedSessionId: localStorage.getItem('GLOBAL_CONFIG_LINKED_ID') ?? undefined,
  });
  expect(interpret(restored).start().getSnapshot()?.context.linkedSessionId).toBe('session-1');
});

test('clearing a link removes its stored value', () => {
  localStorage.setItem('GLOBAL_CONFIG_LINKED_ID', 'session-1');
  const actor = interpret(rewardMachine).start();
  actor.send({ type: 'OPEN_CONFIGURATION_MODAL' });
  actor.send({ type: 'SAVE_CONFIGURATION', linkedSessionId: undefined, milestones: [] });
  expect(localStorage.getItem('GLOBAL_CONFIG_LINKED_ID')).toBeNull();
  expect(actor.getSnapshot()?.context.linkedSessionId).toBeUndefined();
  actor.stop();
});
