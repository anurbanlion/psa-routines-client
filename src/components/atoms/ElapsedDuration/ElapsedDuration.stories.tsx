import type { Meta, StoryObj } from '@storybook/react-vite';
import { ElapsedDuration } from './ElapsedDuration';

const meta: Meta<typeof ElapsedDuration> = { title: 'Atoms/ElapsedDuration', component: ElapsedDuration };
export default meta;

export const Default: StoryObj<typeof ElapsedDuration> = { args: { milliseconds: 3723000 } };
