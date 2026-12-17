import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoggerHistory } from './LoggerHistory';

const meta: Meta<typeof LoggerHistory> = { title: 'Organisms/LoggerHistory', component: LoggerHistory };
export default meta;

type Story = StoryObj<typeof LoggerHistory>;
export const Empty: Story = { args: { entries: [] } };
export const WithSavedLog: Story = {
  args: {
    entries: [{
      id: 'example',
      savedAt: Date.UTC(2026, 11, 17, 18),
      totalElapsedMs: 183000,
      chargeMs: 120000,
      rewardMs: 45000,
      deadTimeMs: 18000,
    }],
  },
};
