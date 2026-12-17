import { assign, createMachine } from 'xstate';
import { getAlarm } from '../../services/alarmService';
import { defaultRewardConfiguration, migrateRewardConfiguration, RewardSystemConfiguration, saveRewardConfiguration } from './rewardConfiguration';


function isMobileBrowser() {
  return /Mobi|Android/i.test(navigator.userAgent);
}

function mostrarNotificacion(titulo: string, opciones: NotificationOptions) {
  if (isMobileBrowser()) {
    alert(titulo);
  } else if ('Notification' in window) {
    // Comprobamos si las notificaciones están permitidas o si necesitamos pedir permiso al usuario
    if (Notification.permission === 'granted') {
      // Si las notificaciones están permitidas, creamos y mostramos la notificación
      new Notification(titulo, opciones);
    } else if (Notification.permission !== 'denied') {
      // Si las notificaciones no están permitidas ni denegadas, solicitamos permiso al usuario
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          // Si el permiso es concedido, creamos y mostramos la notificación
          new Notification(titulo, opciones);
        }
      });
    }
  }
}

interface Context {
  stopwatchStartTime: number
  stopwatchTime: number
  stopwatchCommitedTime: number
  recordedStopwatchTime: number
  recordedStopwatchCommitedTime: number

  configuration: RewardSystemConfiguration
  lastRewardAlertIndex: number

  timerStartTime: number
  timerGoalTime: number
  timerCommitedTime: number
  timerTime: number
  milestonesQueue: number[]
}

type Event =
  | { type: 'START_STOPWATCH' }
  | { type: 'PAUSE_STOPWATCH' }
  | { type: 'RESET_STOPWATCH' }
  | { type: 'START_TIMER' }
  | { type: 'PAUSE_TIMER' }
  | { type: 'RESET_TIMER' }
  | { type: 'CHANGE_FACTOR'; dir: 'up' | 'down' }
  | { type: 'OPEN_CONFIGURATION_MODAL' }
  | { type: 'CLOSE_CONFIGURATION_MODAL' }
  | { type: 'SAVE_CONFIGURATION'; configuration: RewardSystemConfiguration };

/** @xstate-layout N4IgpgJg5mDOIC5QBcCWBbMBZAhgYwAtUA7MAOlmQHsAHAdx2ULNQgBswBiAZQBUBBAEq8A+nwDyABQDq-XgGEAEgG0ADAF1EoGlVio0VYlpAAPRAFoA7GQBMNgKwA2G6vsAWVTYCcTgMyWAGhAAT0QbRzcySzdfRwAOLy87AEZVVUdHAF9MoLRMXEISckpaBiYCMgAnAFdiYhIoTkl+AFVuAFExXilZBRUNYx09AyMkUwtrOOSvXzjVS2T3X1SfINCEZy8yR2nFx0tnGzjLe2zcjGx8IlIKanpGZhq6hs5Bdo7RCRk5JTVNMaG+lQhmMZgQbnsZC8rncTkc0NUbgWa0QsUcZHslmWEXSyX2yUsZxAeUuhRuJXu5SqtXqxEaJkojHIOAAZsgwJUABSpVQASk4JIK12KdzKjxpDT+g10QJBYzBdnRqi8iymqjiERsSJR4Oh2y8lksLkxaRsvi8RMFVyKt1KDwqNBw1VgkB4AmEXR6P36-20MpGoMQELIvlU5oSsRms0scR1WPR3mhXjicXsNhjXjclouQptFLFDqdLogr3e7U+3W+fSlAP9wNGoDB5mmNjIcQhSTSK0RbljISDCTI00N6Xjy3C2fy1vJovtZEdztdfCEol4AEksO1BDW-cN64HwY5fFF7F2bKkY6oCfYdWiMVjkr57Br7ElvJPScKyCTKtTnnSmlaDoRHXTdtwGWs9zlRtEAOZIoixexkkfHZoiPW94W2I4IixRJoi8CIP1zG4fz-Wl6UZdkyFZdkuR5fkrTJchSKecidxAQEA3lRBkxvfsEHCOIh2SFM3AcdJjgcIjp2Yi5f1Yl4GWQJlqLZDluTSBicxk785LIyVkl9Di62g8ZwXsSFn1fXxQycdU8J1AlIgst9eyONM4nTaSmN0zBfwXYs3RXECNy3djOP3biECmSFFWs9Je0zLwdSReDQ1TBI3GhBxH28r9SICpd3QrL1qwg3dZQbMzn3gzM7E7I94QSHUTRDZIzXPNNPENZI8rzWcqVYDhOCUfgADkAHFOgAMX4eRunAoyItMsEUNsWYny1fxTyfPj1mODEjiSY4VUzOYshyYltJ8gqi1dN4Pk9KtfnK4yoKqpsWzbCEUzTdrU2SONEhDJ8VRHXwkXfIliCoCA4GMRjhWld6D3MI4hPbV8XCvZVET2iwDtS9I7GJiFPD6mc7XKZHKtRrVVG+rGu1xtxex1BnPAScIIYIo8RMRAkKZFKnmCGsAaa4mCNnRR80mcdspnNdqdRcVsxPamJYSymMhdtSlxX-KAJciqWMiHUNPEzDJ4VVFq0gxVMVWQ5IIXTGzdfzOdCogY2VsQM3ZeJhXHxVHUTtsSxM1PcSDXhXWf19j7YMfBCn2Q2InPQ-j+e2ETUzcPEtWcK9470hS6UTg85mseF7Ah8IPF8I5Af47xIgh9wrxOaYIwu84pxuvTvcrqLq-1OuxJxJuphamYyDDTL1VE2YLWyTIgA */
const rewardMachine = createMachine({
  id: 'timeMachine',
  preserveActionOrder: true,
  predictableActionArguments: true,
  schema: {
    context: {} as Context,
    events: {} as Event,
  },
  tsTypes: {} as import("./rewardMachine.typegen").Typegen0,
  context: {
    stopwatchStartTime: 0,
    stopwatchTime: 0,
    stopwatchCommitedTime: 0,
    recordedStopwatchTime: 0,
    recordedStopwatchCommitedTime: 0,

    configuration: defaultRewardConfiguration(),
    lastRewardAlertIndex: 0,

    timerStartTime: 0,
    timerGoalTime: 0,
    timerCommitedTime: 0,
    timerTime: 0,
    milestonesQueue: [],
  },

  states: {
    initializeConfiguration: {
      entry: 'initializeConfiguration',
      always: 'stopwatch',
    },
    stopwatch: {
      initial: 'idle',
      states: {
        idle: {
          on: {
            START_STOPWATCH: {
              actions: ['startStopwatch', 'reportChargeStarted'],
              target: 'running',
            },
            OPEN_CONFIGURATION_MODAL: '#timeMachine.configuration',

            CHANGE_FACTOR: {
              target: "idle",
              internal: true,
              actions: "updateFactor"
            }
          },
        },
        running: {
          after: {
            100: {
              actions: ['incrementStopwatch', 'checkMilestones', 'checkRewardAlert'],
              internal: false,
              target: '#timeMachine.stopwatch.running'
            },
          },
          on: {
            PAUSE_STOPWATCH: {
              target: 'paused',
              actions: ['pauseStopwatch', 'reportDeadTime']
            },
            RESET_STOPWATCH: {
              target: 'idle',
              actions: ['resetStopwatch', 'reportDeadTime'],
            },
          },
        },
        paused: {
          on: {
            START_STOPWATCH: {
              target: 'running',
              actions: ['startStopwatch', 'reportChargeStarted']
            },

            RESET_STOPWATCH: {
              target: 'idle',
              actions: "resetStopwatchAndTimer",
            },

            START_TIMER: {
              target: "#timeMachine.timer.running",
              actions: ['startTimerFromStopwatch', 'reportRewardStarted']
            }
          },
        },
      },
    },
    timer: {
      states: {
        running: {
          after: {
            100: [
              {
                actions: 'decrementTimer',
                target: "#timeMachine.timer.running",
                internal: false,
                cond: 'isTimeLeft',
              },
              {
                target: "#timeMachine.stopwatch.idle",
                actions: ['reportRewardFinished', 'resetStopwatchAndTimer', 'notifyUser']
              },
            ],
          },
          on: {
            PAUSE_TIMER: {
              target: 'paused',
              actions: ['pauseTimer', 'reportDeadTime']
            }
          },
        },

        paused: {
          on: {
            START_TIMER: {
              target: 'running',
              actions: ['startTimer', 'reportRewardStarted']
            },

            START_STOPWATCH: {
              target: "#timeMachine.stopwatch.running",
              actions: ['startStopwatchFromTimer', 'reportChargeStarted']
            },

            RESET_STOPWATCH: {
              target: "#timeMachine.stopwatch.idle",
              actions: "resetStopwatchAndTimer"
            }
          },
        }
      }
    },
    configuration: {
      on: {
        CLOSE_CONFIGURATION_MODAL: 'stopwatch.idle',
        SAVE_CONFIGURATION: { target: 'stopwatch.idle', actions: 'saveConfiguration' },
      },
    },
  },

  initial: "initializeConfiguration"
},
  {
    actions: {
      reportChargeStarted: () => {},
      reportRewardStarted: () => {},
      reportDeadTime: () => {},
      reportRewardFinished: () => {},
      startStopwatch: assign({
        stopwatchStartTime: (_) => Date.now(),
      }),
      startStopwatchFromTimer: assign({
        stopwatchStartTime: (_) => Date.now(),
        stopwatchCommitedTime: (ctx) => ctx.stopwatchTime,
      }),
      incrementStopwatch: assign({
        stopwatchTime: (ctx) => ctx.stopwatchCommitedTime + (Date.now() - ctx.stopwatchStartTime),
        recordedStopwatchTime: (ctx) => ctx.recordedStopwatchCommitedTime + + (Date.now() - ctx.stopwatchStartTime),
        timerGoalTime: (ctx) => Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
        timerTime: (ctx) => Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
      }),
      pauseStopwatch: assign((ctx) => {
        const elapsed = (Date.now() - ctx.stopwatchStartTime);
        return {
          timerGoalTime: Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
          timerTime: Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
          stopwatchTime: ctx.stopwatchCommitedTime + elapsed,
          stopwatchCommitedTime: ctx.stopwatchCommitedTime + elapsed,
          recordedStopwatchTime: ctx.recordedStopwatchCommitedTime + elapsed,
          recordedStopwatchCommitedTime: ctx.recordedStopwatchCommitedTime + elapsed,
        }
      }),
      resetStopwatch: assign({
        lastRewardAlertIndex: (_) => 0,
        stopwatchStartTime: (_) => 0,
        stopwatchTime: (_) => 0,
        stopwatchCommitedTime: (_) => 0,
        // recordedStopwatchTime: (_) => 0,
      }),
      ///////////
      startTimerFromStopwatch: assign({
        timerStartTime: (_) => Date.now(),
        timerGoalTime: (ctx) => Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
        timerTime: (ctx) => Math.floor(ctx.stopwatchTime * ctx.configuration.factor),
        timerCommitedTime: (_) => 0,
        // recordedStopwatchTime: (ctx) => ctx.stopwatchTime,
      }),
      startTimer: assign({
        timerStartTime: (_) => Date.now(),
      }),
      decrementTimer: assign({
        timerTime: (ctx) => Math.max(Math.floor(ctx.timerGoalTime - (Date.now() - ctx.timerStartTime) - ctx.timerCommitedTime), 0),
        stopwatchTime: (ctx) => Math.floor(ctx.timerTime / ctx.configuration.factor),
      }),
      pauseTimer: assign({
        timerCommitedTime: (ctx) => Math.floor(ctx.timerCommitedTime + (Date.now() - ctx.timerStartTime)),
        stopwatchTime: (ctx) => Math.floor(ctx.timerTime / ctx.configuration.factor),
      }),
      resetStopwatchAndTimer: assign({
        lastRewardAlertIndex: (_) => 0,
        stopwatchStartTime: (_) => 0,
        stopwatchTime: (_) => 0,
        stopwatchCommitedTime: (_) => 0,
        // recordedStopwatchTime: (_) => 0,

        timerStartTime: (_) => 0,
        timerGoalTime: (_) => 0,
        timerCommitedTime: (_) => 0,
        timerTime: (_) => 0,
      }),
      initializeConfiguration: assign((ctx: Context) => {
        const configuration = migrateRewardConfiguration();
        return { configuration, milestonesQueue: [...configuration.charge.milestonesMs] };
      }),
      updateFactor: assign((ctx, event) => {
        if (event.type !== 'CHANGE_FACTOR') return ctx;
        const delta = event.dir === 'down' ? -0.05 : 0.05;
        const factor = Number(Math.max(0.1, Math.min(1, ctx.configuration.factor + delta)).toFixed(2));
        const configuration = { ...ctx.configuration, factor };
        saveRewardConfiguration(configuration);
        return { configuration };
      }),
      checkRewardAlert: assign((ctx) => {
        const { alert } = ctx.configuration.reward;
        if (!alert.enabled) return {};
        // Reward earned while charging, using the current ratio.
        const earnedRewardMs = Math.floor(ctx.stopwatchTime * ctx.configuration.factor);
        const index = Math.floor(earnedRewardMs / alert.intervalMs);
        if (index <= ctx.lastRewardAlertIndex) return {};
        const audio = getAlarm(alert.sound);
        audio.currentTime = 0;
        void audio.play().catch(() => {});
        return { lastRewardAlertIndex: index };
      }),
      notifyUser: () => {
        getAlarm('high_pitch_alarm').play();
        mostrarNotificacion('Timer done', {});
      },
      saveConfiguration: assign((ctx, event) => {
        if (event.type !== 'SAVE_CONFIGURATION') return ctx;
        const configuration = {
          ...event.configuration,
          charge: { ...event.configuration.charge, milestonesMs: [...event.configuration.charge.milestonesMs].sort((a, b) => a - b) },
        };
        if (!saveRewardConfiguration(configuration)) return ctx;
        return { configuration,
          milestonesQueue: configuration.charge.milestonesMs.filter((m) => m > ctx.recordedStopwatchTime) };
      }),
      checkMilestones: assign((ctx) => {
        const queue = [...ctx.milestonesQueue];
        while (queue.length && ctx.recordedStopwatchTime >= queue[0]) {
          getAlarm('festive_bells').play();
          queue.shift();
        }
        return { milestonesQueue: queue };
      }),
    },
    guards: {
      isTimeLeft: (ctx) => Date.now() - ctx.timerStartTime + ctx.timerCommitedTime < ctx.timerGoalTime,
    },
  });

export default rewardMachine;
