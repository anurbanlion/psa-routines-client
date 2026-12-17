import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoggerPhaseTotals } from './LoggerPhaseTotals';

const meta: Meta<typeof LoggerPhaseTotals> = { title: 'Molecules/LoggerPhaseTotals', component: LoggerPhaseTotals };
export default meta;

type Story = StoryObj<typeof LoggerPhaseTotals>;
export const Default: Story = { args: { chargeMs: 120000, rewardMs: 45000, deadTimeMs: 18000 } };
export const Empty: Story = { args: { chargeMs: 0, rewardMs: 0, deadTimeMs: 0 } };
