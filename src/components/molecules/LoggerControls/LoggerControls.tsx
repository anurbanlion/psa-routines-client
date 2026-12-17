import { Space, Typography } from 'antd';
import { ElapsedDuration } from '../../atoms/ElapsedDuration/ElapsedDuration';
import { LoggerStatus } from '../../atoms/LoggerStatus/LoggerStatus';
import { StopLoggerButton } from '../../atoms/StopLoggerButton/StopLoggerButton';
import { SaveLoggerButton } from '../../atoms/SaveLoggerButton/SaveLoggerButton';

type LoggerControlsProps = {
  active: boolean;
  totalElapsedMs: number;
  onStop: () => void;
  canSave?: boolean;
  onSave: () => void;
};

export function LoggerControls({ active, totalElapsedMs, onStop, canSave, onSave }: LoggerControlsProps) {
  return (
    <Space wrap size="large">
      <LoggerStatus active={active} />
      <Typography.Text strong>Total <ElapsedDuration milliseconds={totalElapsedMs} /></Typography.Text>
      <StopLoggerButton disabled={!active} onStop={onStop} />
      <SaveLoggerButton disabled={!canSave} onSave={onSave} />
    </Space>
  );
}
