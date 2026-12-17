import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { RewardLoggerWidget } from './RewardLoggerWidget';

const meta: Meta<typeof RewardLoggerWidget> = {
  title: 'Organisms/RewardLoggerWidget',
  component: RewardLoggerWidget,
  args: { chargeMs: 120000, rewardMs: 45000, deadTimeMs: 18000, totalElapsedMs: 183000, onStop: fn(), onSave: fn() },
};
export default meta;

type Story = StoryObj<typeof RewardLoggerWidget>;
export const Active: Story = { args: { active: true } };
export const Inactive: Story = { args: { active: false, chargeMs: 0, rewardMs: 0, deadTimeMs: 0, totalElapsedMs: 0 } };
export const StoppedWithTotals: Story = { args: { active: false, canSave: true } };
export const StopInteraction: Story = {
  args: { active: true },
  render: function StopInteractionStory({ onStop, onSave, ...args }) {
    const [active, setActive] = useState(true);
    const [saved, setSaved] = useState(false);
    return <RewardLoggerWidget {...args} active={active} canSave={!active && !saved}
      onStop={() => { setActive(false); onStop(); }}
      onSave={() => { setSaved(true); onSave(); }} />;
  },
};
