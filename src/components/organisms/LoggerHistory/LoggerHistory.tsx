import { Card, List, Space, Typography } from 'antd';
import type { RewardLoggerEntry } from '../../../services/rewardLoggerHistory';
import { ElapsedDuration } from '../../atoms/ElapsedDuration/ElapsedDuration';
import { LoggerPhaseTotals } from '../../molecules/LoggerPhaseTotals/LoggerPhaseTotals';

export function LoggerHistory({ entries }: { entries: RewardLoggerEntry[] }) {
  return (
    <Card title="Logger history">
      <List
        dataSource={entries}
        locale={{ emptyText: 'No saved logs yet' }}
        rowKey="id"
        pagination={entries.length > 5 ? { pageSize: 5 } : false}
        renderItem={entry => (
          <List.Item>
            <Space direction="vertical" size={4}>
              <Space wrap>
                <time dateTime={new Date(entry.savedAt).toISOString()}>{new Date(entry.savedAt).toLocaleString()}</time>
                <Typography.Text strong>Total <ElapsedDuration milliseconds={entry.totalElapsedMs} /></Typography.Text>
              </Space>
              <LoggerPhaseTotals chargeMs={entry.chargeMs} rewardMs={entry.rewardMs} deadTimeMs={entry.deadTimeMs} />
            </Space>
          </List.Item>
        )}
      />
    </Card>
  );
}
