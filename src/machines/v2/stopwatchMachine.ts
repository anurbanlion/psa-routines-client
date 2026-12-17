import { assign, createMachine } from 'xstate';

type StopwatchContext = {
  elapsedMs: number;
  startedAt: number | null;
};

type StopwatchEvent = { at: number } & (
  { type: 'START' } | { type: 'PAUSE' } | { type: 'RESUME' } |
  { type: 'STOP' } | { type: 'RESET' }
);

export function stopwatchElapsedMs(context: StopwatchContext, at: number): number {
  return context.elapsedMs + (context.startedAt === null ? 0 : Math.max(0, at - context.startedAt));
}

export const stopwatchMachine = createMachine({
  id: 'stopwatch',
  predictableActionArguments: true,
  schema: { context: {} as StopwatchContext, events: {} as StopwatchEvent },
  context: { elapsedMs: 0, startedAt: null },
  initial: 'idle',
  on: {
    STOP: { target: '.idle', actions: 'stopStopwatch' },
    RESET: { target: '.idle', actions: 'resetStopwatch' },
  },
  states: {
    idle: { on: { START: { target: 'running', actions: 'startStopwatch' } } },
    running: { on: { PAUSE: { target: 'paused', actions: 'pauseStopwatch' } } },
    paused: { on: { RESUME: { target: 'running', actions: 'resumeStopwatch' } } },
  },
}, {
  actions: {
    startStopwatch: assign<StopwatchContext, StopwatchEvent>({ elapsedMs: 0, startedAt: (_, event) => event.at }),
    pauseStopwatch: assign<StopwatchContext, StopwatchEvent>({
      elapsedMs: (context, event) => stopwatchElapsedMs(context, event.at),
      startedAt: null,
    }),
    resumeStopwatch: assign<StopwatchContext, StopwatchEvent>({ startedAt: (_, event) => event.at }),
    stopStopwatch: assign<StopwatchContext, StopwatchEvent>({
      elapsedMs: (context, event) => stopwatchElapsedMs(context, event.at),
      startedAt: null,
    }),
    resetStopwatch: assign<StopwatchContext, StopwatchEvent>({ elapsedMs: 0, startedAt: null }),
  },
});
