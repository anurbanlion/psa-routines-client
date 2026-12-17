import { Badge } from 'antd';

export function LoggerStatus({ active }: { active: boolean }) {
  return (
    <span role="status">
      <Badge status={active ? 'processing' : 'default'} text={active ? 'Active' : 'Inactive'} />
    </span>
  );
}
