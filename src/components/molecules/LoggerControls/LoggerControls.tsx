import { Space } from 'antd';
import { LoggerStatus } from '../../atoms/LoggerStatus/LoggerStatus';
import { StopLoggerButton } from '../../atoms/StopLoggerButton/StopLoggerButton';

type LoggerControlsProps = {
  active: boolean;
  onStop: () => void;
};

export function LoggerControls({ active, onStop }: LoggerControlsProps) {
  return (
    <Space wrap size="large">
      <LoggerStatus active={active} />
      <StopLoggerButton disabled={!active} onStop={onStop} />
    </Space>
  );
}
