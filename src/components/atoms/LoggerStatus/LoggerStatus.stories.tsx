import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoggerStatus } from './LoggerStatus';

const meta: Meta<typeof LoggerStatus> = { title: 'Atoms/LoggerStatus', component: LoggerStatus };
export default meta;

type Story = StoryObj<typeof LoggerStatus>;
export const Active: Story = { args: { active: true } };
export const Inactive: Story = { args: { active: false } };
