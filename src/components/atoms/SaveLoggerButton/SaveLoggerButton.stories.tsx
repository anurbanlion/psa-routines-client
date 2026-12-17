import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SaveLoggerButton } from './SaveLoggerButton';

const meta: Meta<typeof SaveLoggerButton> = {
  title: 'Atoms/SaveLoggerButton',
  component: SaveLoggerButton,
  args: { disabled: false, onSave: fn() },
};
export default meta;

export const Enabled: StoryObj<typeof SaveLoggerButton> = {};
export const Disabled: StoryObj<typeof SaveLoggerButton> = { args: { disabled: true } };
