import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { RewardLoggerWidget } from './RewardLoggerWidget';

const meta: Meta<typeof RewardLoggerWidget> = {
  title: 'Organisms/RewardLoggerWidget',
  component: RewardLoggerWidget,
  args: { chargeMs: 120000, rewardMs: 45000, deadTimeMs: 18000, onStop: fn() },
};
export default meta;

type Story = StoryObj<typeof RewardLoggerWidget>;
export const Active: Story = { args: { active: true } };
export const Inactive: Story = { args: { active: false, chargeMs: 0, rewardMs: 0, deadTimeMs: 0 } };
export const StoppedWithTotals: Story = { args: { active: false } };
export const StopInteraction: Story = {
  args: { active: true },
  render: function StopInteractionStory({ chargeMs, rewardMs, deadTimeMs, onStop }) {
    const [active, setActive] = useState(true);
    return <RewardLoggerWidget active={active} chargeMs={chargeMs} rewardMs={rewardMs}
      deadTimeMs={deadTimeMs} onStop={() => { setActive(false); onStop(); }} />;
  },
};
