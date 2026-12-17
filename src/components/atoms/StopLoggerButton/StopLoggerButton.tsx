import { Button } from 'antd';

type StopLoggerButtonProps = {
  disabled?: boolean;
  onStop: () => void;
};

export function StopLoggerButton({ disabled, onStop }: StopLoggerButtonProps) {
  return <Button disabled={disabled} onClick={onStop}>Stop logger</Button>;
}
