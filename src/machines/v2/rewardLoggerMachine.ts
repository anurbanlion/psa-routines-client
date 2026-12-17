import { ActorRefFrom, assign, createMachine, send, spawn } from 'xstate';
import { stop } from 'xstate/lib/actions';
import { v4 as uuid } from 'uuid';
import { stopwatchElapsedMs, stopwatchMachine } from './stopwatchMachine';

export type RewardPhase = 'charge' | 'reward' | 'deadTime';

export type RewardPhaseChanged = { type: 'PHASE_CHANGED'; phase: RewardPhase; at: number };

type RewardPhaseEvent =
  | { type: 'PHASE_STARTED'; phase: RewardPhase; at: number }
  | RewardPhaseChanged;

export type RewardLoggerEvent = RewardPhaseEvent | { type: 'STOP_LOGGER'; at: number };

type PhaseTotals = Record<RewardPhase, number>;
const emptyTotals: PhaseTotals = { charge: 0, reward: 0, deadTime: 0 };
type StopwatchActor = ActorRefFrom<typeof stopwatchMachine>;
const switchPhase = ['commitPhaseTime', 'disposePhaseStopwatch', 'updatePhase', 'spawnPhaseStopwatch', 'startPhaseStopwatch'];

type RewardLoggerContext = {
  runId: string | null;
  startedAt: number | null;
  phase: RewardPhase | null;
  totals: PhaseTotals;
  totalElapsedMs: number;
  globalStopwatch: StopwatchActor | null;
  phaseStopwatch: StopwatchActor | null;
};

export function rewardLoggerElapsedMs(context: RewardLoggerContext, at: number): number {
  const stopwatch = context.globalStopwatch?.getSnapshot();
  return stopwatch ? stopwatchElapsedMs(stopwatch.context, at) : context.totalElapsedMs;
}

export function rewardLoggerTotals(context: RewardLoggerContext, at: number): PhaseTotals {
  const { phase, phaseStopwatch, totals } = context;
  if (phase === null) return totals;
  const snapshot = phaseStopwatch?.getSnapshot();
  if (!snapshot) return totals;
  return { ...totals, [phase]: totals[phase] + stopwatchElapsedMs(snapshot.context, at) };
}

export const rewardLoggerMachine = createMachine({
  id: 'rewardLogger',
  predictableActionArguments: true,
  preserveActionOrder: true,
  schema: { context: {} as RewardLoggerContext, events: {} as RewardLoggerEvent },
  context: { runId: null, startedAt: null, phase: null, totals: emptyTotals, totalElapsedMs: 0, globalStopwatch: null, phaseStopwatch: null },
  initial: 'inactive',
  states: {
    inactive: {
      on: { PHASE_STARTED: 'active' },
    },
    active: {
      type: 'parallel',
      on: {
        STOP_LOGGER: {
          target: 'inactive',
          actions: ['commitPhaseTime', 'commitTotalTime', 'disposeGlobalStopwatch', 'disposePhaseStopwatch', 'clearActiveRun'],
        },
      },
      states: {
        lifecycle: {
          entry: ['initializeRun', 'startGlobalStopwatch'],
        },
        phaseTracking: {
          entry: ['updatePhase', 'spawnPhaseStopwatch', 'startPhaseStopwatch'],
          initial: 'tracking',
          states: {
            tracking: {
              on: {
                PHASE_STARTED: { cond: 'phaseChanged', actions: switchPhase },
                PHASE_CHANGED: { cond: 'phaseChanged', actions: switchPhase },
              },
            },
          },
        },
      },
    },
  },
}, {
  actions: {
    initializeRun: assign<RewardLoggerContext, RewardLoggerEvent>((_, event) => ({
      runId: uuid(),
      startedAt: event.at,
      totals: emptyTotals,
      totalElapsedMs: 0,
      globalStopwatch: spawn(stopwatchMachine, 'logger-global-stopwatch'),
    })),
    spawnPhaseStopwatch: assign<RewardLoggerContext, RewardLoggerEvent>({
      phaseStopwatch: () => spawn(stopwatchMachine),
    }),
    startGlobalStopwatch: send((_, event) => ({ type: 'START', at: event.at }), {
      to: 'logger-global-stopwatch',
    }),
    startPhaseStopwatch: send((_, event) => ({ type: 'START', at: event.at }), {
      to: (context) => context.phaseStopwatch!.id,
    }),
    updatePhase: assign<RewardLoggerContext, RewardLoggerEvent>({
      phase: (context, event) => event.type === 'STOP_LOGGER' ? context.phase : event.phase,
    }),
    commitPhaseTime: assign<RewardLoggerContext, RewardLoggerEvent>({
      totals: (context, event) => rewardLoggerTotals(context, event.at),
    }),
    commitTotalTime: assign<RewardLoggerContext, RewardLoggerEvent>({
      totalElapsedMs: (context, event) => rewardLoggerElapsedMs(context, event.at),
    }),
    disposeGlobalStopwatch: stop('logger-global-stopwatch'),
    disposePhaseStopwatch: stop((context: RewardLoggerContext) => context.phaseStopwatch!.id),
    clearActiveRun: assign<RewardLoggerContext, RewardLoggerEvent>({
      startedAt: null,
      phase: null,
      globalStopwatch: null,
      phaseStopwatch: null,
    }),
  },
  guards: {
    phaseChanged: (context, event) => event.type !== 'STOP_LOGGER' && event.phase !== context.phase,
  },
});
