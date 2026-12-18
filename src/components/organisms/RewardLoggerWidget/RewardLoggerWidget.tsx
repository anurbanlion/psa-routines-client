import { Card, Space } from 'antd';
import { LoggerControls } from '../../molecules/LoggerControls/LoggerControls';
import { LoggerPhaseTotals } from '../../molecules/LoggerPhaseTotals/LoggerPhaseTotals';

type RewardLoggerWidgetProps = {
  active: boolean;
  totalElapsedMs: number;
  chargeMs: number;
  rewardMs: number;
  deadTimeMs: number;
  onStop: () => void;
  canSave?: boolean;
  onSave: () => void;
};

export function RewardLoggerWidget({ active, totalElapsedMs, chargeMs, rewardMs, deadTimeMs, onStop, canSave, onSave }: RewardLoggerWidgetProps) {
  return (
    <section aria-label="Reward System Logger">
      <Card title="Reward System Logger">
        <Space direction="vertical" size="middle">
          <LoggerControls active={active} totalElapsedMs={totalElapsedMs} onStop={onStop} canSave={canSave} onSave={onSave} />
          <LoggerPhaseTotals chargeMs={chargeMs} rewardMs={rewardMs} deadTimeMs={deadTimeMs} stacked />
        </Space>
      </Card>
    </section>
  );
}
