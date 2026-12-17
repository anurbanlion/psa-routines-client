import { Button } from 'antd';

export function SaveLoggerButton({ disabled, onSave }: { disabled: boolean; onSave: () => void }) {
  return <Button type="primary" disabled={disabled} onClick={onSave}>Save logger</Button>;
}
