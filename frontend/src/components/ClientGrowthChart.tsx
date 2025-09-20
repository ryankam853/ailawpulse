import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Select, Statistic, Table, Tag, Spin, Alert } from 'antd';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
  Filler,
} from 'chart.js';
import { UserOutlined, RiseOutlined, TeamOutlined } from '@ant-design/icons';
import { getClientGrowthStats, ClientGrowthStats } from '../services/dashboardService';
import styled from 'styled-components';
import DynamicSelect from './DynamicSelect';

// 註冊 Chart.js 組件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
  Filler
);

const { Option } = Select;

// 樣式組件
const ChartContainer = styled.div`
  margin-bottom: 24px;
  width: 100%;
  min-height: 400px;
  position: relative;
  
  .ant-card {
    width: 100%;
    height: 100%;
  }
  
  .ant-card-body {
    padding: 24px;
    height: calc(100% - 57px); /* 減去標題高度 */
    position: relative;
  }
  
  canvas {
    max-width: 100% !important;
    max-height: 100% !important;
    width: 100% !important;
    height: 100% !important;
    display: block !important;
    visibility: visible !important;
  }
`;

const StatsCard = styled(Card)`
  .ant-statistic-title {
    font-size: 14px;
    color: #666;
  }
  
  .ant-statistic-content {
    font-size: 24px;
    font-weight: 600;
  }
`;

const RecentClientsTable = styled(Table)`
  .ant-table-thead > tr > th {
    background-color: #fafafa;
    font-weight: 600;
  }
  
  .ant-table {
    min-width: 100%;
    min-height: 300px;
  }
  
  .ant-table-container {
    overflow-x: auto;
    overflow-y: auto;
  }
  
  .ant-table-content {
    min-width: 100%;
    min-height: 300px;
  }
  
  .ant-table-tbody {
    min-height: 200px;
  }
`;

interface ClientGrowthChartProps {
  className?: string;
}

const ClientGrowthChart: React.FC<ClientGrowthChartProps> = ({ className }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ClientGrowthStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<string>('12');
  const [source, setSource] = useState<string>('all');

  // 獲取客戶增長統計數據
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 開始獲取客戶增長統計數據...');
      console.log('- period:', period);
      console.log('- source:', source);
      
      const result = await getClientGrowthStats(period, source);
      console.log('✅ 成功獲取數據:', result);
      
      setData(result);
    } catch (err) {
      console.error('❌ 獲取數據失敗:', err);
      setError(err instanceof Error ? err.message : '獲取數據失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period, source]);

  // 檢查 Canvas 元素
  useEffect(() => {
    const timer = setTimeout(() => {
      const canvasElements = document.querySelectorAll('canvas');
      console.log('🎨 Canvas 元素檢查:');
      console.log('- Canvas 元素數量:', canvasElements.length);
      canvasElements.forEach((canvas, index) => {
        console.log(`- Canvas ${index}:`, {
          width: canvas.width,
          height: canvas.height,
          style: canvas.style.cssText,
          visible: canvas.offsetWidth > 0 && canvas.offsetHeight > 0
        });
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [data]);

  // 處理來源篩選變化
  const handleSourceChange = (value: string) => {
    setSource(value);
  };

  // 處理時間範圍變化
  const handlePeriodChange = (value: string) => {
    setPeriod(value);
  };

  // 準備圖表數據
  const prepareChartData = () => {
    if (!data) {
      console.log('❌ prepareChartData: data 為 null');
      return null;
    }

    console.log('🔍 prepareChartData 調試信息:');
    console.log('- data.monthlyData:', data.monthlyData);
    console.log('- data.sourceData:', data.sourceData);

    // 檢查數據結構
    if (!data.monthlyData || !Array.isArray(data.monthlyData)) {
      console.log('❌ monthlyData 不是有效數組:', data.monthlyData);
      return null;
    }

    if (!data.sourceData || !Array.isArray(data.sourceData)) {
      console.log('❌ sourceData 不是有效數組:', data.sourceData);
      return null;
    }

    // 月度增長折線圖數據
    const lineChartData = {
      labels: data.monthlyData.map(item => {
        const [year, month] = item.month.split('-');
        return `${year}年${month}月`;
      }),
      datasets: [
        {
          label: '新增客戶數',
          data: data.monthlyData.map(item => item.count),
          borderColor: '#1890ff',
          backgroundColor: 'rgba(24, 144, 255, 0.1)',
          tension: 0.4,
          fill: false,
        },
      ],
    };
    
    console.log('📊 lineChartData:', lineChartData);

    // 來源分布餅圖數據
    const doughnutData = {
      labels: data.sourceData.map(item => item.sourceLabel || item.source),
      datasets: [
        {
          label: '客戶數量',
          data: data.sourceData.map(item => item.count),
          backgroundColor: [
            '#1890ff',
            '#52c41a',
            '#faad14',
            '#f5222d',
            '#722ed1',
            '#13c2c2',
            '#eb2f96',
            '#fa8c16',
          ],
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
    
    console.log('🍩 doughnutData:', doughnutData);

    // 月度柱狀圖數據
    const barChartData = {
      labels: data.monthlyData.map(item => {
        const [year, month] = item.month.split('-');
        return `${year}年${month}月`;
      }),
      datasets: [
        {
          label: '新增客戶數',
          data: data.monthlyData.map(item => item.count),
          backgroundColor: 'rgba(24, 144, 255, 0.8)',
          borderColor: '#1890ff',
          borderWidth: 1,
        },
      ],
    };
    
    console.log('📊 barChartData:', barChartData);
    
    // 檢查 Chart.js 是否正確註冊
    console.log('🔧 Chart.js 註冊狀態:', ChartJS.registry);

    return { lineChartData, doughnutData, barChartData };
  };

  // 準備最近客戶表格數據
  const prepareTableData = () => {
    if (!data) {
      console.log('❌ prepareTableData: data 為 null');
      return [];
    }

    console.log('🔍 prepareTableData 調試信息:');
    console.log('- data.recentClients:', data.recentClients);

    if (!data.recentClients || !Array.isArray(data.recentClients)) {
      console.log('❌ recentClients 不是有效數組:', data.recentClients);
      return [];
    }

    return data.recentClients.map(client => ({
      key: client.id,
      memberNumber: client.memberNumber,
      name: client.name,
      source: client.source,
      sourceLabel: client.sourceLabel || client.source, // 使用中文標籤，如果沒有則使用原始值
      phone: client.phone,
      email: client.email || '-',
      createdAt: new Date(client.createdAt).toLocaleDateString('zh-TW'),
    }));
  };

  // 表格列定義
  const columns = [
    {
      title: '會員編號',
      dataIndex: 'memberNumber',
      key: 'memberNumber',
      width: 120,
      fixed: 'left' as const,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 140,
    },
    {
      title: '來源',
      dataIndex: 'sourceLabel', // 使用 sourceLabel 而不是 source
      key: 'sourceLabel',
      width: 120,
      render: (sourceLabel: string, record: any) => (
        <Tag color="blue">{sourceLabel}</Tag>
      ),
    },
    {
      title: '電話',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
    },
    {
      title: '郵箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
    },
    {
      title: '註冊日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
    },
  ];

  const chartData = prepareChartData();
  const tableData = prepareTableData();

  // 調試信息
  console.log('🔍 ClientGrowthChart 調試信息:');
  console.log('- loading:', loading);
  console.log('- error:', error);
  console.log('- data:', data);
  console.log('- chartData:', chartData);
  console.log('- tableData:', tableData);
  console.log('- period:', period);
  console.log('- source:', source);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>載入客戶增長統計中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="載入失敗"
        description={error}
        type="error"
        showIcon
        action={
          <button onClick={fetchData} style={{ background: 'none', border: 'none', color: '#1890ff', cursor: 'pointer' }}>
            重試
          </button>
        }
      />
    );
  }

  return (
    <div className={className} style={{ 
      width: '100%', 
      minWidth: '100%', 
      position: 'relative',
      zIndex: 1,
      background: 'transparent'
    }}>
      {/* 篩選器 */}
      <Card style={{ 
        marginBottom: 24,
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)'
      }}>
        <Row gutter={16} align="middle">
          <Col>
            <span style={{ marginRight: 8 }}>時間範圍：</span>
            <Select
              value={period}
              onChange={handlePeriodChange}
              style={{ width: 120 }}
            >
              <Option value="6">最近6個月</Option>
              <Option value="12">最近12個月</Option>
              <Option value="24">最近24個月</Option>
            </Select>
          </Col>
          <Col>
            <span style={{ marginRight: 8 }}>客戶來源：</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Select
                value={source === 'all' ? 'all' : undefined}
                onChange={(value) => handleSourceChange(value)}
                style={{ width: 80 }}
                placeholder="來源"
              >
                <Select.Option value="all">全部</Select.Option>
              </Select>
              <DynamicSelect
                category="CLIENT_SOURCE"
                placeholder="選擇客戶來源"
                style={{ width: 120 }}
                value={source === 'all' ? undefined : source}
                onChange={(value) => handleSourceChange(value || 'all')}
                allowClear
                showSearch
              />
            </div>
          </Col>
        </Row>
      </Card>

      {/* 統計卡片 */}
      {data && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <StatsCard>
              <Statistic
                title="總客戶數"
                value={data.totalStats.totalClients}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </StatsCard>
          </Col>
          <Col span={8}>
            <StatsCard>
              <Statistic
                title="新增客戶數"
                value={data.totalStats.totalNewClients}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </StatsCard>
          </Col>
          <Col span={8}>
            <StatsCard>
              <Statistic
                title="增長率"
                value={data.totalStats.growthRate}
                prefix={<RiseOutlined />}
                suffix="%"
                valueStyle={{ color: '#faad14' }}
              />
            </StatsCard>
          </Col>
        </Row>
      )}

      {/* 圖表區域 */}
      {chartData ? (
        <>
          {/* 月度增長趨勢圖 */}
          <ChartContainer>
            <Card title="客戶月度增長趨勢" style={{ 
              marginBottom: 24,
              height: 'auto',
              minHeight: '450px',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)'
            }}>
              <div style={{ height: '400px', position: 'relative' }}>
                              <Line
                data={chartData.lineChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: {
                    intersect: false,
                  },
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                    title: {
                      display: true,
                      text: '客戶數量變化趨勢',
                    },
                  },
                  scales: {
                    x: {
                      display: true,
                      grid: {
                        display: true,
                      },
                    },
                    y: {
                      display: true,
                      beginAtZero: true,
                      ticks: {
                        stepSize: 1,
                      },
                      grid: {
                        display: true,
                      },
                    },
                  },
                }}
              />
              </div>
            </Card>
          </ChartContainer>

          {/* 來源分布和月度柱狀圖 */}
          <Row gutter={24} style={{ marginBottom: 24 }}>
                    <Col span={12}>
          <Card title="客戶來源分布" style={{
            height: 'auto',
            minHeight: '350px',
            border: '1px solid #d9d9d9',
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)'
          }}>
                <div style={{ height: '300px', position: 'relative' }}>
                  <Doughnut
                    data={chartData.doughnutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      interaction: {
                        intersect: false,
                      },
                      plugins: {
                        legend: {
                          position: 'bottom' as const,
                          labels: {
                            padding: 20,
                          },
                        },
                      },
                    }}
                  />
                </div>
              </Card>
            </Col>
                    <Col span={12}>
          <Card title="月度新增客戶數量" style={{
            height: 'auto',
            minHeight: '350px',
            border: '1px solid #d9d9d9',
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)'
          }}>
                <div style={{ height: '300px', position: 'relative' }}>
                  <Bar
                    data={chartData.barChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      interaction: {
                        intersect: false,
                      },
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                      scales: {
                        x: {
                          display: true,
                          grid: {
                            display: true,
                          },
                        },
                        y: {
                          display: true,
                          beginAtZero: true,
                          ticks: {
                            stepSize: 1,
                          },
                          grid: {
                            display: true,
                          },
                        },
                      },
                    }}
                  />
                </div>
              </Card>
            </Col>
          </Row>
        </>
      ) : (
        <Card title="圖表數據" style={{ marginBottom: 24 }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p>圖表數據正在準備中...</p>
            <p>chartData: {JSON.stringify(chartData)}</p>
            <p>data: {data ? '存在' : '不存在'}</p>
            {data && (
              <>
                <p>monthlyData: {data.monthlyData ? `${data.monthlyData.length} 項` : '不存在'}</p>
                <p>sourceData: {data.sourceData ? `${data.sourceData.length} 項` : '不存在'}</p>
              </>
            )}
          </div>
        </Card>
      )}

      {/* 最近新增客戶表格 */}
      {data && tableData && tableData.length > 0 ? (
        <Card title="最近新增客戶" style={{
          height: 'auto',
          minHeight: '450px',
          border: '1px solid #d9d9d9',
          borderRadius: '6px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)'
        }}>
          <div style={{ minHeight: '400px' }}>
            <RecentClientsTable
              columns={columns}
              dataSource={tableData}
              pagination={false}
              scroll={{ x: 1000, y: 300 }}
              size="small"
              style={{ minWidth: '100%' }}
            />
          </div>
        </Card>
      ) : (
        <Card title="最近新增客戶" style={{ marginBottom: 24 }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p>客戶表格數據正在準備中...</p>
            <p>data: {data ? '存在' : '不存在'}</p>
            <p>tableData: {tableData ? `${tableData.length} 項` : '不存在'}</p>
            {data && (
              <>
                <p>recentClients: {data.recentClients ? `${data.recentClients.length} 項` : '不存在'}</p>
              </>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default ClientGrowthChart;
