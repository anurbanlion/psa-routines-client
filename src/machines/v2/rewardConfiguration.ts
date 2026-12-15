import { AlarmName } from '../../services/alarmService';

export type RewardSystemConfiguration = {
  factor: number;
  charge: {
    linkedSessionId?: string;
    milestonesMs: number[];
  };
  reward: {
    alert: {
      enabled: boolean;
      intervalMs: number;
      sound: AlarmName;
    };
  };
};

export const REWARD_CONFIGURATION_KEY = 'REWARD_SYSTEM_CONFIGURATION';

export const defaultRewardConfiguration = (): RewardSystemConfiguration => ({
  factor: 0.8,
  charge: { milestonesMs: [] },
  reward: { alert: { enabled: false, intervalMs: 30000, sound: 'beep_alarm' } },
});

const sounds: AlarmName[] = [
  'old_alarm', 'alarm', 'digital_alarm', 'festive_bells', 'high_pitch_alarm',
  'inhale_alarm', 'exhale_alarm', 'beep_alarm', 'startup_alarm', 'triple_beep',
];

function parseMilestones(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0)
      .sort((a, b) => a - b)
    : [];
}

function parseConfiguration(value: any): RewardSystemConfiguration | undefined {
  if (!value || !Number.isFinite(value.factor) || value.factor < 0.1 || value.factor > 1 ||
    !value.charge || !Array.isArray(value.charge.milestonesMs) || !value.reward?.alert) return undefined;
  const alert = value.reward.alert;
  if (typeof alert.enabled !== 'boolean' || !Number.isFinite(alert.intervalMs) || alert.intervalMs <= 0 ||
    !sounds.includes(alert.sound)) return undefined;
  return {
    factor: value.factor,
    charge: {
      linkedSessionId: typeof value.charge.linkedSessionId === 'string' ? value.charge.linkedSessionId : undefined,
      milestonesMs: parseMilestones(value.charge.milestonesMs),
    },
    reward: { alert: { enabled: alert.enabled, intervalMs: alert.intervalMs, sound: alert.sound } },
  };
}

export function saveRewardConfiguration(configuration: RewardSystemConfiguration): boolean {
  try {
    const validated = parseConfiguration(configuration);
    if (!validated) return false;
    const serialized = JSON.stringify(validated);
    localStorage.setItem(REWARD_CONFIGURATION_KEY, serialized);
    return localStorage.getItem(REWARD_CONFIGURATION_KEY) === serialized;
  } catch {
    return false;
  }
}

export function migrateRewardConfiguration(): RewardSystemConfiguration {
  const defaults = defaultRewardConfiguration();
  try {
    const stored = localStorage.getItem(REWARD_CONFIGURATION_KEY);
    if (stored) {
      try {
        const parsed = parseConfiguration(JSON.parse(stored));
        if (parsed) return parsed;
      } catch { /* Recover from legacy storage if the new value is invalid. */ }
    }
    const factor = Number.parseFloat(localStorage.getItem('GLOBAL_CONFIG_FACTOR') ?? '');
    let milestones: unknown = [];
    try {
      milestones = JSON.parse(localStorage.getItem('GLOBAL_CONFIG_MILESTONES') ?? '[]');
    } catch { /* Keep the default milestones. */ }
    const configuration: RewardSystemConfiguration = {
      ...defaults,
      factor: Number.isFinite(factor) && factor >= 0.1 && factor <= 1 ? factor : defaults.factor,
      charge: {
        ...defaults.charge,
        linkedSessionId: localStorage.getItem('GLOBAL_CONFIG_LINKED_ID') ?? undefined,
        milestonesMs: parseMilestones(milestones),
      },
    };
    if (saveRewardConfiguration(configuration)) {
      for (const key of ['GLOBAL_CONFIG_FACTOR', 'GLOBAL_CONFIG_LINKED_ID', 'GLOBAL_CONFIG_MILESTONES']) {
        localStorage.removeItem(key);
      }
    }
    return configuration;
  } catch {
    return defaults;
  }
}
