import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StopLoggerButton } from './StopLoggerButton';

const meta: Meta<typeof StopLoggerButton> = {
  title: 'Atoms/StopLoggerButton',
  component: StopLoggerButton,
  args: { onStop: fn() },
};
export default meta;

type Story = StoryObj<typeof StopLoggerButton>;
export const Enabled: Story = {};
export const Disabled: Story = { args: { disabled: true } };
