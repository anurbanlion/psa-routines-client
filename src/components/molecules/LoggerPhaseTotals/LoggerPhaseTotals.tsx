import { Space, Typography } from 'antd';
import { ElapsedDuration } from '../../atoms/ElapsedDuration/ElapsedDuration';

type LoggerPhaseTotalsProps = { chargeMs: number; rewardMs: number; deadTimeMs: number };

export function LoggerPhaseTotals({ chargeMs, rewardMs, deadTimeMs }: LoggerPhaseTotalsProps) {
  return (
    <Space wrap size="large">
      <Typography.Text>Charge <ElapsedDuration milliseconds={chargeMs} /></Typography.Text>
      <Typography.Text>Reward <ElapsedDuration milliseconds={rewardMs} /></Typography.Text>
      <Typography.Text>Dead time <ElapsedDuration milliseconds={deadTimeMs} /></Typography.Text>
      <Typography.Text strong>Reward + Dead time <ElapsedDuration milliseconds={rewardMs + deadTimeMs} /></Typography.Text>
    </Space>
  );
}
