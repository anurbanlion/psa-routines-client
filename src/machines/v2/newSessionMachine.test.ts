import { interpret } from 'xstate';
import { Session } from '../../models';
import { SessionEvent, sessionMachine } from './newSessionMachine';
import Repository from '../../lib/RepositoryV3';
import { unlink } from 'fs/promises';

jest.mock('../../services/alarmService', () => ({
  getAlarm: () => ({ play: jest.fn() }),
}));

const session: Session = {
  _id: 'session-1', created: 1, title: 'Breathing', index: '0', timers: ['timer-1'],
};

function startSession(doc: Session) {
  const startTimer = jest.fn();
  const machine = sessionMachine(doc);
  const actor = interpret((machine as any).withConfig({ actions: {
    startTimer, playSessionSound: () => undefined,
  } })).start();
  const send = (event: SessionEvent) => actor.send(event);
  actor.send({ type: 'START_TIMER' });
  startTimer.mockClear();
  return { actor, startTimer, send };
}

test.each([true, false])('last interval repeats only when restartWhenDone is %s', (value) => {
  const { actor, startTimer, send } = startSession({ ...session, restartWhenDone: value });
  send({ type: 'TIMER_FINISHED', timerId: 'timer-1' });
  expect(startTimer).toHaveBeenCalledTimes(value ? 1 : 0);
  actor.stop();
});

test('updated session setting is used at the end of a cycle', () => {
  const { actor, startTimer, send } = startSession({ ...session, restartWhenDone: true });
  send({ type: 'UPDATE_SESSION', session: { ...session, restartWhenDone: false } });
  send({ type: 'TIMER_FINISHED', timerId: 'timer-1' });
  expect(startTimer).not.toHaveBeenCalled();
  actor.stop();
});

test('legacy sessions default to repeating', () => {
  const { actor, startTimer, send } = startSession(session);
  expect(actor.getSnapshot()?.context?.restartWhenDone).toBe(true);
  send({ type: 'TIMER_FINISHED', timerId: 'timer-1' });
  expect(startTimer).toHaveBeenCalledTimes(1);
  actor.stop();
});

test('saved settings survive a fresh session actor independently', async () => {
  const collection = `restart-test-${Date.now()}`;
  const repo = new Repository<Session>(collection);
  try {
    await repo.create([session, { ...session, _id: 'session-2', restartWhenDone: true }]);
    await repo.update(session._id, { restartWhenDone: false });
    const docs = await new Repository<Session>(collection).read();
    expect(docs).toHaveLength(2);
    const actors = docs.map((doc) => startSession(doc));
    expect(actors.map(({ actor }) => actor.getSnapshot()?.context?.restartWhenDone)).toEqual([false, true]);
    actors.forEach(({ actor, startTimer, send }, index) => {
      send({ type: 'TIMER_FINISHED', timerId: 'timer-1' });
      expect(startTimer).toHaveBeenCalledTimes(index === 0 ? 0 : 1);
      actor.stop();
    });
  } finally {
    await unlink(collection).catch(() => undefined);
  }
});
