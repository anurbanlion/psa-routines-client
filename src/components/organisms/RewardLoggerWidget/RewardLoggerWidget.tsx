import { Card, Space } from 'antd';
import { LoggerControls } from '../../molecules/LoggerControls/LoggerControls';
import { LoggerPhaseTotals } from '../../molecules/LoggerPhaseTotals/LoggerPhaseTotals';

type RewardLoggerWidgetProps = {
  active: boolean;
  chargeMs: number;
  rewardMs: number;
  deadTimeMs: number;
  onStop: () => void;
};

export function RewardLoggerWidget({ active, chargeMs, rewardMs, deadTimeMs, onStop }: RewardLoggerWidgetProps) {
  return (
    <section aria-label="Reward System Logger">
      <Card title="Reward System Logger">
        <Space direction="vertical" size="middle">
          <LoggerControls active={active} onStop={onStop} />
          <LoggerPhaseTotals chargeMs={chargeMs} rewardMs={rewardMs} deadTimeMs={deadTimeMs} />
        </Space>
      </Card>
    </section>
  );
}
