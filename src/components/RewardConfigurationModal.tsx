import React, { useContext, useEffect } from 'react';
import { Form, Modal, Select, Tooltip, Typography, Space, Button, TimePicker, Switch, InputNumber, Divider, Row, Col } from 'antd';
import { InfoCircleOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { useSelector } from '@xstate/react';
import GlobalServicesContext from '../context/GlobalServicesContext';
import { AlarmName, alarmNames, getAlarm } from '../services/alarmService';
import { RewardSystemConfiguration } from '../machines/v2/rewardConfiguration';

export const toDayjs = (milliseconds: number): Dayjs => dayjs().startOf('day')
  .hour(Math.floor(milliseconds / 3600000) % 24)
  .minute(Math.floor(milliseconds / 60000) % 60)
  .second(Math.floor(milliseconds / 1000) % 60);

export type RewardConfigurationModalForm = {
  alignRight: boolean
  session: string | undefined
  milestones: number[]
  alert: { enabled: boolean; intervalMs: number; sound: AlarmName }
}

type RewardConfigurationModalProps = {
  open: boolean;
  alignRight: boolean;
  onSubmit: (values: RewardConfigurationModalForm) => void;
  onCancel: () => void;
};

const RewardConfigurationModal: React.FC<RewardConfigurationModalProps> = ({ open, alignRight, onSubmit, onCancel }) => {
  const { service } = useContext(GlobalServicesContext);

  const [form] = Form.useForm();

  const SessionCRUDService = useSelector(service, ({ context }) => context.sessionCRUDMachine);
  const sessions = useSelector(SessionCRUDService, ({ context }) => context.docs);

  const RewardService = useSelector(service, ({ context }) => context.rewardActor);
  const configuration = useSelector(RewardService, ({ context }) => context.configuration);
  const linkedSessionId = configuration.charge.linkedSessionId;
  const savedMilestones = configuration.charge.milestonesMs;
  const alert = configuration.reward.alert;
  const milestones = Form.useWatch('milestones', form);

  useEffect(() => {
    if (open) form.setFieldsValue({
      alignRight,
      session: linkedSessionId,
      milestones: savedMilestones.map(toDayjs),
      alertEnabled: alert.enabled,
      alertSeconds: alert.intervalMs / 1000,
      alertSound: alert.sound,
    });
  }, [form, open, alignRight, linkedSessionId, savedMilestones, alert]);


  const handleSubmit = () => {
    form.validateFields()
      .then((values) => {
        const newMilestones: number[] = (values.milestones ?? [])
          .filter((milestone: Dayjs) => milestone !== undefined && milestone !== null)
          .map((milestone: Dayjs) => {
            return ((milestone.hour() * 60 + milestone.minute()) * 60 + milestone.second()) * 1000;
          })
          .sort((a: number, b: number) => a - b);

        form.setFieldsValue({
          session: values.session,
          milestones: newMilestones.map((milestone) => toDayjs(milestone))
        });

        const updatedValues: RewardConfigurationModalForm = {
          alignRight: values.alignRight === true,
          session: values.session,
          milestones: newMilestones,
          alert: { enabled: values.alertEnabled, intervalMs: Math.round(values.alertSeconds * 1000), sound: values.alertSound },
        };

        onSubmit(updatedValues);
      });
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  }

  return (
    <Modal
      title={'Reward System Configuration'}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      okText="Save"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          alignRight,
          session: linkedSessionId,
          milestones: savedMilestones.map((milestone) => toDayjs(milestone)),
          alertEnabled: alert.enabled,
          alertSeconds: alert.intervalMs / 1000,
          alertSound: alert.sound
        }}
      >
        <Divider orientation="left" plain>Appearance</Divider>
        <Form.Item name="alignRight" label="Align Reward System to the right" valuePropName="checked">
          <Switch aria-label="Align Reward System to the right" />
        </Form.Item>
        <Divider orientation="left" plain>Charge</Divider>
        <Form.Item
          name="session"
          label={(
            <Space>
              <Typography.Paragraph style={{ margin: 0 }}>
                Linked session
              </Typography.Paragraph>
              <Tooltip
                placement='rightTop'
                arrow={false}
                trigger={['hover', 'click']}
                title="When the charge stopwatch starts, the linked session will also start."
              >
                <InfoCircleOutlined />
              </Tooltip>
            </Space>
          )}
        >
          <Select
            placeholder="Select a session"
            allowClear
            options={sessions.map((session) => ({ value: session._id, label: session.title }))}
          />
        </Form.Item>
        {(milestones === undefined || milestones?.length === 0) && (
          <>
            <Typography.Text>
              Milestones
            </Typography.Text>
            <div style={{ height: '8px' }} />
          </>
        )}
        <Form.List
          name="milestones"
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map((field, index) => (
                <Form.Item
                  label={index === 0 ? 'Milestones' : ''}
                  required={false}
                  key={field.key}
                >
                  <Form.Item
                    {...field}
                    validateTrigger={['onChange', 'onBlur']}
                    noStyle
                  >
                    <TimePicker format='HH:mm:ss' />
                  </Form.Item>
                  {(
                    <MinusCircleOutlined
                      style={{ margin: '0 8px' }}
                      onClick={() => remove(field.name)}
                    />
                  )}
                </Form.Item>
              ))}
              <Form.Item>
                <Button
                  type="dashed"
                  onClick={() => add()}
                  style={{ width: '60%' }}
                  icon={<PlusOutlined />}
                >
                  Add field
                </Button>
                <Form.ErrorList errors={errors} />
              </Form.Item>
            </>
          )}
        </Form.List>
        <Divider orientation="left" plain>Reward</Divider>
        <Row gutter={16} align="middle">
          <Col>
            <Form.Item name="alertEnabled" label="Enable reward alert" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
          <Col flex="auto">
            <Form.Item name="alertSeconds" label="Every (seconds of earned reward)" rules={[{ required: true, type: 'number', min: 1 }]}>
              <InputNumber min={1} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Alert sound" required>
          <Space>
            <Form.Item name="alertSound" noStyle rules={[{ required: true }]}>
              <Select style={{ minWidth: 150 }} options={alarmNames.map((name) => ({ value: name, label: name }))} />
            </Form.Item>
            <Button onClick={() => {
              const sound = form.getFieldValue('alertSound') as RewardSystemConfiguration['reward']['alert']['sound'];
              if (sound) { const audio = getAlarm(sound); audio.currentTime = 0; void audio.play().catch(() => {}); }
            }}>Preview</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal >
  );
};

export default RewardConfigurationModal;
