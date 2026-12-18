import { Space, Typography } from 'antd';
import { ElapsedDuration } from '../../atoms/ElapsedDuration/ElapsedDuration';

type LoggerPhaseTotalsProps = {
  chargeMs: number;
  rewardMs: number;
  deadTimeMs: number;
  stacked?: boolean;
};

export function LoggerPhaseTotals({ chargeMs, rewardMs, deadTimeMs, stacked = false }: LoggerPhaseTotalsProps) {
  return (
    <Space direction={stacked ? 'vertical' : 'horizontal'} wrap={!stacked} size={stacked ? 4 : 'large'}>
      <Typography.Text>Charge <ElapsedDuration milliseconds={chargeMs} /></Typography.Text>
      <Typography.Text>Reward <ElapsedDuration milliseconds={rewardMs} /></Typography.Text>
      <Typography.Text>Dead time <ElapsedDuration milliseconds={deadTimeMs} /></Typography.Text>
      <Typography.Text strong>Reward + Dead time <ElapsedDuration milliseconds={rewardMs + deadTimeMs} /></Typography.Text>
    </Space>
  );
}
