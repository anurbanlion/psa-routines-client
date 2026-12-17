import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LoggerControls } from './LoggerControls';

const meta: Meta<typeof LoggerControls> = {
  title: 'Molecules/LoggerControls',
  component: LoggerControls,
  args: { onStop: fn() },
};
export default meta;

type Story = StoryObj<typeof LoggerControls>;
export const Active: Story = { args: { active: true } };
export const Inactive: Story = { args: { active: false } };
