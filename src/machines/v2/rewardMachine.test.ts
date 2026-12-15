import { interpret } from 'xstate';
import rewardMachine from './rewardMachine';
import { defaultRewardConfiguration, REWARD_CONFIGURATION_KEY } from './rewardConfiguration';

const mockPlay = jest.fn(() => Promise.resolve());
jest.mock('../../services/alarmService', () => ({
  getAlarm: () => ({ play: mockPlay, currentTime: 0 }),
}));

beforeEach(() => {
  localStorage.clear();
  mockPlay.mockReset();
  mockPlay.mockImplementation(() => Promise.resolve());
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

test('migrates legacy configuration once and restores it on a new actor', () => {
  localStorage.setItem('GLOBAL_CONFIG_FACTOR', '0.6');
  localStorage.setItem('GLOBAL_CONFIG_LINKED_ID', 'session-1');
  localStorage.setItem('GLOBAL_CONFIG_MILESTONES', '[60000,30000]');
  const actor = interpret(rewardMachine).start();
  expect(actor.getSnapshot()?.context.configuration).toEqual({
    factor: 0.6,
    charge: { linkedSessionId: 'session-1', milestonesMs: [30000, 60000] },
    reward: { alert: { enabled: false, intervalMs: 30000, sound: 'beep_alarm' } },
  });
  expect(localStorage.getItem('GLOBAL_CONFIG_FACTOR')).toBeNull();
  expect(localStorage.getItem('GLOBAL_CONFIG_LINKED_ID')).toBeNull();
  expect(localStorage.getItem('GLOBAL_CONFIG_MILESTONES')).toBeNull();
  expect(localStorage.getItem(REWARD_CONFIGURATION_KEY)).toBeTruthy();
  actor.stop();
  const restored = interpret(rewardMachine).start();
  expect(restored.getSnapshot()?.context.configuration.charge.linkedSessionId).toBe('session-1');
  restored.stop();
});

test('saves full configuration and clears a linked session', () => {
  const actor = interpret(rewardMachine).start();
  const configuration = defaultRewardConfiguration();
  configuration.charge.linkedSessionId = 'session-1';
  configuration.charge.milestonesMs = [60000, 30000];
  actor.send({ type: 'OPEN_CONFIGURATION_MODAL' });
  actor.send({ type: 'SAVE_CONFIGURATION', configuration });
  expect(actor.getSnapshot()?.context.configuration.charge.milestonesMs).toEqual([30000, 60000]);
  actor.send({ type: 'OPEN_CONFIGURATION_MODAL' });
  actor.send({ type: 'SAVE_CONFIGURATION', configuration: defaultRewardConfiguration() });
  expect(JSON.parse(localStorage.getItem(REWARD_CONFIGURATION_KEY)!).charge.linkedSessionId).toBeUndefined();
  actor.stop();
});

test('alerts at earned reward intervals during charge, honoring ratio, pause and reset', () => {
  const actor = interpret(rewardMachine).start();
  const configuration = defaultRewardConfiguration();
  configuration.factor = 0.5;
  configuration.reward.alert = { enabled: true, intervalMs: 1000, sound: 'beep_alarm' };
  actor.send({ type: 'OPEN_CONFIGURATION_MODAL' });
  actor.send({ type: 'SAVE_CONFIGURATION', configuration });
  actor.send({ type: 'START_STOPWATCH' });
  jest.advanceTimersByTime(1100);
  expect(mockPlay).toHaveBeenCalledTimes(0);
  jest.advanceTimersByTime(1000);
  expect(mockPlay).toHaveBeenCalledTimes(1);
  actor.send({ type: 'PAUSE_STOPWATCH' });
  jest.advanceTimersByTime(5000);
  expect(mockPlay).toHaveBeenCalledTimes(1);
  actor.send({ type: 'START_STOPWATCH' });
  jest.advanceTimersByTime(2000);
  expect(mockPlay).toHaveBeenCalledTimes(2);
  actor.send({ type: 'PAUSE_STOPWATCH' });
  actor.send({ type: 'START_TIMER' });
  jest.advanceTimersByTime(2000);
  expect(mockPlay).toHaveBeenCalledTimes(2);
  actor.send({ type: 'PAUSE_TIMER' });
  actor.send({ type: 'RESET_STOPWATCH' });
  actor.send({ type: 'START_STOPWATCH' });
  jest.advanceTimersByTime(2100);
  expect(mockPlay).toHaveBeenCalledTimes(3);
  actor.stop();
});
