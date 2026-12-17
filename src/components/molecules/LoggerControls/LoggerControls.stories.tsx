import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LoggerControls } from './LoggerControls';

const meta: Meta<typeof LoggerControls> = {
  title: 'Molecules/LoggerControls',
  component: LoggerControls,
  args: { totalElapsedMs: 0, onStop: fn(), onSave: fn() },
};
export default meta;

type Story = StoryObj<typeof LoggerControls>;
export const Active: Story = { args: { active: true, totalElapsedMs: 183000 } };
export const Inactive: Story = { args: { active: false } };
export const ReadyToSave: Story = { args: { active: false, canSave: true, totalElapsedMs: 183000 } };
