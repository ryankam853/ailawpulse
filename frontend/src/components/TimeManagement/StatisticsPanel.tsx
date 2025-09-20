import React from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import {
  CalendarOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { TimeManagementStats } from '../../types/index';

interface StatisticsPanelProps {
  stats: TimeManagementStats;
  loading?: boolean;
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ stats, loading = false }) => {
  return (
    <Row gutter={16} style={{ marginBottom: 24 }}>
      <Col span={6}>
        <Card loading={loading}>
          <Statistic
            title="今日日程"
            value={stats.todaySchedules}
            prefix={<CalendarOutlined style={{ color: '#1890ff' }} />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card loading={loading}>
          <Statistic
            title="本週會議"
            value={stats.weekMeetings}
            prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card loading={loading}>
          <Statistic
            title="逾期任務"
            value={stats.overdueTasks}
            prefix={<ClockCircleOutlined style={{ color: stats.overdueTasks > 0 ? '#ff4d4f' : '#52c41a' }} />}
            valueStyle={{ color: stats.overdueTasks > 0 ? '#ff4d4f' : '#52c41a' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card loading={loading}>
          <Statistic
            title="完成率"
            value={stats.completionRate}
            suffix="%"
            prefix={<CheckCircleOutlined style={{ color: '#fa8c16' }} />}
            valueStyle={{ color: '#fa8c16' }}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default StatisticsPanel; 