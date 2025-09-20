import React, { useState, useEffect } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation';
import { navigationModules, navigationCategories } from '../components/SidebarNavigation/navigationConfig';
import { useAuth } from '../contexts/AuthContext';
import { BellOutlined, MessageOutlined, UserOutlined } from '@ant-design/icons';
import api from '../services/api';
import SoftwareRenewalReminder from '../components/SoftwareRenewalReminder';
import NotificationReminder from '../components/NotificationReminder';
import ClientGrowthChart from '../components/ClientGrowthChart';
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
} from 'chart.js';
import { getDashboardData, DashboardData } from '../services/dashboardService';
import { getPerformanceStats, PerformanceStats } from '../services/performanceService';

// 全局樣式重置
const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
  }
  
  html {
    font-size: 16px;
    
    @media (max-width: 768px) {
      font-size: 14px;
    }
    
    @media (max-width: 480px) {
      font-size: 12px;
    }
  }
  
  body {
    margin: 0;
    padding: 0;
    overflow-x: hidden;
  }
`;

// 移除原有的導覽模塊配置，現在從 SidebarNavigation 組件導入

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
  BarElement
);

// 現代化儀表板容器 - 調整左邊距以避免側欄遮擋
const DashboardContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 2rem;
  padding-left: 2rem; // 調整左邊距以避免側欄遮擋
  padding-top: 2rem; // 移除頂部邊距，因為不再有UserHeader
  
  @media (max-width: 768px) {
    padding: 1rem;
    padding-left: 1rem;
  }
`;

// 主標題區域
const HeaderSection = styled.div`
  text-align: center;
  margin-bottom: 2.5rem;
  padding: 1.875rem;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-radius: 1.25rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    margin-bottom: 1.5rem;
    padding: 1.25rem;
  }
  
  @media (max-width: 480px) {
    margin-bottom: 1rem;
    padding: 1rem;
  }
`;

const MainTitle = styled.h1`
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 700;
  background: linear-gradient(45deg, #1e40af, #3b82f6, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  line-height: 1.2;
`;

const Subtitle = styled.p`
  font-size: clamp(0.9rem, 2vw, 1.2rem);
  color: #64748b;
  margin: 0.625rem 0 0 0;
  line-height: 1.4;
`;

// 載入狀態
const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  color: #3b82f6;
  font-size: 1.2rem;
`;

// 錯誤狀態
const ErrorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  color: #dc2626;
  font-size: 1.2rem;
  text-align: center;
`;

// 統計卡片網格
const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
    gap: 1.25rem;
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
  }
`;

// 統計卡片
const StatCard = styled.div`
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.5rem;
  text-align: center;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    border-color: #3b82f6;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #3b82f6, #60a5fa, #93c5fd);
  }
  
  @media (max-width: 768px) {
    padding: 1.25rem;
    min-height: 100px;
  }
  
  @media (max-width: 480px) {
    padding: 1rem;
    min-height: 90px;
  }
`;

const StatValue = styled.div`
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  color: #1e40af;
  margin-bottom: 0.5rem;
  line-height: 1;
`;

const StatLabel = styled.div`
  font-size: clamp(0.9rem, 2vw, 1rem);
  color: #64748b;
  font-weight: 500;
  line-height: 1.3;
`;

const StatChange = styled.div<{ $positive?: boolean }>`
  font-size: clamp(0.75rem, 1.5vw, 0.85rem);
  color: ${props => props.$positive ? '#059669' : '#dc2626'};
  margin-top: 0.25rem;
  line-height: 1.2;
`;

// 主要內容區域
const MainContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.875rem;
  margin-bottom: 2.5rem;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  @media (max-width: 768px) {
    gap: 1.25rem;
    margin-bottom: 2rem;
  }
  
  @media (max-width: 480px) {
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
`;

// 左側內容區域
const LeftSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.875rem;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    gap: 1.5rem;
  }
  
  @media (max-width: 480px) {
    gap: 1.25rem;
  }
`;

// 右側內容區域
const RightSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.875rem;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    gap: 1.5rem;
  }
  
  @media (max-width: 480px) {
    gap: 1.25rem;
  }
`;

// 內容卡片
const ContentCard = styled.div`
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  height: 400px;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  min-height: 350px;
  
  @media (max-width: 1200px) {
    height: 380px;
    min-height: 320px;
  }
  
  @media (max-width: 768px) {
    padding: 1.25rem;
    height: 360px;
    min-height: 300px;
  }
  
  @media (max-width: 480px) {
    padding: 1rem;
    height: 320px;
    min-height: 280px;
  }
`;

const CardTitle = styled.h3`
  font-size: clamp(1.1rem, 2.5vw, 1.3rem);
  color: #1e293b;
  margin-bottom: 1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  line-height: 1.3;

  &::before {
    content: '';
    width: 4px;
    height: 1rem;
    background: linear-gradient(45deg, #3b82f6, #60a5fa);
    border-radius: 2px;
    flex-shrink: 0;
  }
  
  @media (max-width: 768px) {
    margin-bottom: 0.75rem;
    gap: 0.375rem;
    
    &::before {
      width: 3px;
      height: 0.875rem;
    }
  }
`;

// 圓形進度圖表
const CircularProgress = styled.div<{ $progress: number; $size?: number }>`
  width: ${props => props.$size || 120}px;
  height: ${props => props.$size || 120}px;
  border-radius: 50%;
  background: conic-gradient(
    #3b82f6 ${props => props.$progress * 3.6}deg,
    #e5e7eb ${props => props.$progress * 3.6}deg
  );
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 0 auto;

  &::before {
    content: '';
    position: absolute;
    width: ${props => (props.$size || 120) - 20}px;
    height: ${props => (props.$size || 120) - 20}px;
    background: #ffffff;
    border-radius: 50%;
  }
`;

const ProgressText = styled.div`
  position: relative;
  z-index: 1;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e40af;
`;

// 活動列表
const ActivityList = styled.div`
  height: 300px;
  overflow-y: auto;
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f1f5f9;
  
  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.div<{ type: string }>`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => {
    switch (props.type) {
      case 'CASE': return 'linear-gradient(45deg, #00d4ff, #0099cc)';
      case 'CLIENT': return 'linear-gradient(45deg, #ff6b6b, #ee5a52)';
      case 'EXPENSE': return 'linear-gradient(45deg, #00ff88, #00d4aa)';
      case 'TASK': return 'linear-gradient(45deg, #feca57, #ff9ff3)';
      case 'APPOINTMENT': return 'linear-gradient(45deg, #a55eea, #8854d0)';
      default: return 'linear-gradient(45deg, #feca57, #ff9ff3)';
    }
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 1.2rem;
`;

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityTitle = styled.div`
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 5px;
`;

const ActivityTime = styled.div`
  font-size: 0.9rem;
  color: #64748b;
`;

// 圖表容器
const ChartContainer = styled.div`
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 0.9375rem;
  margin-top: 1.25rem;
  padding: 1.25rem;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  
  @media (max-width: 768px) {
    height: 250px;
    padding: 1rem;
    margin-top: 1rem;
  }
  
  @media (max-width: 480px) {
    height: 200px;
    padding: 0.75rem;
    margin-top: 0.75rem;
  }
`;

// 移除所有導覽相關的樣式組件，現在使用 SidebarNavigation 組件

// 圖表配置
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#374151',
        font: {
          size: 12
        }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      titleColor: '#1f2937',
      bodyColor: '#374151',
      borderColor: '#3b82f6',
      borderWidth: 1
    }
  },
  scales: {
    x: {
      ticks: {
        color: '#6b7280'
      },
      grid: {
        color: 'rgba(0, 0, 0, 0.1)'
      }
    },
    y: {
      ticks: {
        color: '#6b7280'
      },
      grid: {
        color: 'rgba(0, 0, 0, 0.1)'
      }
    }
  }
};

// 業績統計樣式組件
const PerformanceContainer = styled.div`
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  
  @media (max-width: 768px) {
    padding: 1rem;
    margin-bottom: 1.5rem;
  }
  
  @media (max-width: 480px) {
    padding: 0.75rem;
    margin-bottom: 1rem;
  }
`;

const PerformanceHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1rem;
  }
`;

const PerformanceTitle = styled.h2`
  font-size: clamp(1.25rem, 2.5vw, 1.5rem);
  color: #1e293b;
  margin: 0;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const PeriodSelector = styled.div`
  display: flex;
  gap: 0.5rem;
  
  @media (max-width: 480px) {
    gap: 0.375rem;
  }
`;

const PeriodButton = styled.button<{ active: boolean }>`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  background: ${props => props.active ? '#3b82f6' : '#ffffff'};
  color: ${props => props.active ? '#ffffff' : '#64748b'};
  border: 1px solid ${props => props.active ? '#3b82f6' : '#d1d5db'};
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  font-weight: 500;
  box-sizing: border-box;

  &:hover {
    background: ${props => props.active ? '#2563eb' : '#f1f5f9'};
    border-color: ${props => props.active ? '#2563eb' : '#94a3b8'};
  }
  
  @media (max-width: 480px) {
    padding: 0.375rem 0.75rem;
    font-size: 0.8rem;
  }
`;

const PerformanceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(350px, 100%), 1fr));
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const PerformanceItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f1f5f9;
  
  &:last-child {
    border-bottom: none;
  }
`;

const PerformanceItemInfo = styled.div`
  flex: 1;
`;

const PerformanceItemName = styled.div`
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
`;

const PerformanceItemDetails = styled.div`
  font-size: 0.8rem;
  color: #64748b;
  display: flex;
  gap: 1rem;
  
  @media (max-width: 480px) {
    flex-direction: column;
    gap: 0.25rem;
  }
`;

const PerformanceItemValue = styled.div`
  text-align: right;
  min-width: 80px;
`;

const PerformanceItemMainValue = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  color: #1e40af;
  margin-bottom: 0.25rem;
`;

const PerformanceItemSubValue = styled.div`
  font-size: 0.8rem;
  color: #64748b;
`;

const PerformanceListContainer = styled.div`
  max-height: 300px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #64748b;
  font-size: 0.9rem;
`;

const StatusBadge = styled.span<{ $active?: boolean }>`
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 500;
  background: ${props => props.$active ? '#dcfce7' : '#fee2e2'};
  color: ${props => props.$active ? '#166534' : '#991b1b'};
`;

// 模擬數據作為後備
const mockData: DashboardData = {
  stats: {
    totalCases: 24,
    activeCases: 18,
    totalClients: 45,
    totalInvoices: 120,
    pendingInvoices: 8,
    totalAppointments: 12,
    upcomingAppointments: 5,
    totalTasks: 35,
    pendingTasks: 8,
    totalExpenses: 125000,
    monthlyExpenses: 45000,
    trends: {
      activeCasesTrend: 12,
      tasksTrend: -3,
      appointmentsTrend: 2,
      documentsTrend: -1
    }
  },
  activities: [
    { id: '1', type: 'CASE', action: 'CREATED', description: '新案件創建 #2024-001', timestamp: '2024-01-07T10:30:00Z' },
    { id: '2', type: 'CLIENT', action: 'CREATED', description: '新客戶註冊', timestamp: '2024-01-07T09:15:00Z' },
    { id: '3', type: 'EXPENSE', action: 'CREATED', description: '案件費用記錄', timestamp: '2024-01-07T08:45:00Z' },
    { id: '4', type: 'TASK', action: 'UPDATED', description: '任務狀態更新', timestamp: '2024-01-07T08:00:00Z' },
    { id: '5', type: 'APPOINTMENT', action: 'CREATED', description: '新預約安排', timestamp: '2024-01-07T07:30:00Z' }
  ],
  deadlines: [],
  caseDistribution: {
    byStatus: { OPEN: 8, IN_PROGRESS: 10, CLOSED: 6 },
    byType: { CIVIL: 12, CRIMINAL: 6, CORPORATE: 4, OTHER: 2 }
  },
  financialSummary: {
    totalRevenue: 125000,
    totalExpenses: 45000,
    netIncome: 80000,
    pendingInvoices: 8,
    overdueInvoices: 2
  },
  timeManagementStats: {
    todaySchedules: 5,
    weekMeetings: 12,
    overdueTasks: 3,
    completionRate: 85
  },
  historicalRevenue: [
    { month: '2024年1月', revenue: 65000 },
    { month: '2024年2月', revenue: 72000 },
    { month: '2024年3月', revenue: 85000 },
    { month: '2024年4月', revenue: 78000 },
    { month: '2024年5月', revenue: 92000 },
    { month: '2024年6月', revenue: 125000 }
  ],
  clientSatisfaction: {
    satisfaction: 85,
    breakdown: {
      caseCompletionRate: 88,
      taskCompletionRate: 85,
      serviceFrequency: 82
    }
  },
  systemStatus: {
    database: 'normal',
    fileStorage: 'normal',
    backup: 'normal',
    performance: 'excellent',
    responseTime: 120
  }
};

// 系統狀態
const SystemStatusContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
  gap: 1.5rem;
  margin-top: 2.5rem;
  width: 100%;
  box-sizing: border-box;
`;

// 未讀消息相關樣式組件
const UnreadMessagesContainer = styled.div`
  height: 300px;
  overflow: hidden;
  position: relative;
`;

const UnreadMessagesList = styled.div`
  height: 100%;
  overflow-y: auto;
  padding-right: 8px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
    
    &:hover {
      background: #94a3b8;
    }
  }
`;

const UnreadMessageItem = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
  animation: slideInFromRight 0.5s ease-out forwards;
  opacity: 0;
  transform: translateX(20px);
  
  &:hover {
    background: #f1f5f9;
    border-color: #3b82f6;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }
  
  &:last-child {
    margin-bottom: 0;
  }
  
  @keyframes slideInFromRight {
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;

const UnreadMessageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const UnreadMessageTitle = styled.div`
  font-weight: 600;
  color: #1e293b;
  font-size: 0.875rem;
  line-height: 1.4;
  flex: 1;
  margin-right: 8px;
`;

const UnreadMessageBadge = styled.span`
  background: #ef4444;
  color: white;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
  white-space: nowrap;
`;

const UnreadMessageSender = styled.div`
  color: #64748b;
  font-size: 0.8rem;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
`;

const UnreadMessageTime = styled.div`
  color: #94a3b8;
  font-size: 0.75rem;
  margin-bottom: 8px;
`;

const UnreadMessageActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const UnreadMessageButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #2563eb;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 業績統計狀態
  const [performanceStats, setPerformanceStats] = useState<PerformanceStats | null>(null);
  const [performancePeriod, setPerformancePeriod] = useState<'MONTH' | 'QUARTER' | 'YEAR'>('MONTH');
  const [performanceLoading, setPerformanceLoading] = useState(false);
  
  // 未讀消息狀態
  interface Message {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    type?: string;
    sender?: {
      name?: string;
      username?: string;
    };
  }
  const [unreadMessages, setUnreadMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  // 從用戶狀態獲取權限
  const getUserPermissions = () => {
    if (!user) return [];
    const permissions = [user.role];
    
    // 權限計算完成（調試信息已移除）
    
    return permissions;
  };

  // 獲取業績統計數據
  const fetchPerformanceStats = async () => {
    try {
      setPerformanceLoading(true);
      const stats = await getPerformanceStats(performancePeriod);
      setPerformanceStats(stats);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('獲取業績統計失敗:', error);
      }
    } finally {
      setPerformanceLoading(false);
    }
  };

  // 獲取未讀消息數據
  const fetchUnreadMessages = async () => {
    try {
      setMessagesLoading(true);
      setMessagesError(null);
      
      // 獲取未讀消息數量（待使用）
      await api.get('/messages/unread/count');
      
      // 獲取未讀消息列表
      const messagesResponse = await api.get('/messages?status=UNREAD&limit=10');
      const messages = messagesResponse.data.messages || [];
      
      setUnreadMessages(messages);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('獲取未讀消息失敗:', error);
      }
      setMessagesError('無法載入未讀消息');
    } finally {
      setMessagesLoading(false);
    }
  };

  // 標記消息為已讀
  const handleMarkAsRead = async (messageId: string) => {
    try {
      await api.put(`/messages/${messageId}/read`);
      // 重新獲取未讀消息
      fetchUnreadMessages();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('標記消息為已讀失敗:', error);
      }
    }
  };

  // 跳轉到消息管理頁面
  const handleGoToMessages = () => {
    navigate('/messages');
  };
  
  // 處理時間範圍變更
  const handlePeriodChange = (period: 'MONTH' | 'QUARTER' | 'YEAR') => {
    setPerformancePeriod(period);
  };
  
  // 格式化金額
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'MOP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // 格式化百分比
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };
  
  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW');
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('獲取儀表板數據失敗:', err);
        }
        setError('無法載入儀表板數據');
        // 使用模擬數據作為後備
        setData(mockData);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    fetchPerformanceStats();
    fetchUnreadMessages(); // 獲取未讀消息
    
    // 設置定時器，每30秒更新一次未讀消息
    const messageInterval = setInterval(fetchUnreadMessages, 30000);
    
    return () => {
      clearInterval(messageInterval);
    };
  }, []);
  
  // 業績統計時間範圍變更時重新獲取數據
  useEffect(() => {
    fetchPerformanceStats();
  }, [performancePeriod]);

  if (loading) {
    return (
      <DashboardContainer>
        <HeaderSection>
          <MainTitle>律師事務所管理系統</MainTitle>
          <Subtitle>全價值鏈數字化協作平台</Subtitle>
        </HeaderSection>
        <LoadingContainer>
          <div>載入中...</div>
        </LoadingContainer>
      </DashboardContainer>
    );
  }

  if (error && !data) {
  return (
    <DashboardContainer>
        <HeaderSection>
          <MainTitle>律師事務所管理系統</MainTitle>
          <Subtitle>全價值鏈數字化協作平台</Subtitle>
        </HeaderSection>
        <ErrorContainer>
          <div>{error}</div>
        </ErrorContainer>
      </DashboardContainer>
    );
  }

  if (!data) {
    return null;
  }

  // 準備圖表數據
  const revenueData = {
    labels: data.historicalRevenue.map(item => item.month),
    datasets: [{
      label: '收入',
      data: data.historicalRevenue.map(item => item.revenue),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4
    }]
  };

  const caseTypesData = {
    labels: ['民事', '刑事', '公司', '其他'],
    datasets: [{
      data: [
        data.caseDistribution.byType.CIVIL,
        data.caseDistribution.byType.CRIMINAL,
        data.caseDistribution.byType.CORPORATE,
        data.caseDistribution.byType.OTHER
      ],
      backgroundColor: [
        '#3b82f6',
        '#ef4444',
        '#10b981',
        '#f59e0b'
      ]
    }]
  };

  const monthlyStatsData = {
    labels: ['案件', '客戶', '收入(k)', '支出(k)'],
    datasets: [{
      label: '本月',
      data: [
        data.stats.activeCases,
        data.stats.totalClients,
        Math.round(data.financialSummary.totalRevenue / 1000),
        Math.round(data.financialSummary.totalExpenses / 1000)
      ],
      backgroundColor: 'rgba(59, 130, 246, 0.8)'
    }]
  };

  return (
    <>
      <GlobalStyle />
      <SidebarNavigation 
        modules={navigationModules}
                              categories={navigationCategories}
                      userPermissions={getUserPermissions()}
                      onModuleClick={(module) => {
          // 模塊點擊處理邏輯（調試信息已移除）
        }}
        onCategoryToggle={(categoryId) => {
          // 分類切換處理邏輯（調試信息已移除）
        }}
      />
      <DashboardContainer>
        <HeaderSection>
          <MainTitle>律師事務所管理系統</MainTitle>
          <Subtitle>全價值鏈數字化協作平台</Subtitle>
        </HeaderSection>

        {/* 移除原有的導覽模塊區域，改用側欄導覽 */}
      
      <StatsGrid>
        <StatCard 
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/cases')}
        >
          <StatValue>{data.stats.activeCases}</StatValue>
          <StatLabel>進行中案件</StatLabel>
          <StatChange $positive={data.stats.trends.activeCasesTrend > 0}>
            {data.stats.trends.activeCasesTrend > 0 ? '+' : ''}{data.stats.trends.activeCasesTrend}% 較上月
          </StatChange>
        </StatCard>
        
        <StatCard 
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/tasks')}
        >
          <StatValue>{data.stats.pendingTasks}</StatValue>
          <StatLabel>待處理任務</StatLabel>
          <StatChange $positive={data.stats.trends.tasksTrend > 0}>
            {data.stats.trends.tasksTrend > 0 ? '+' : ''}{data.stats.trends.tasksTrend}% 較昨日
          </StatChange>
        </StatCard>
        
        <StatCard 
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/schedule')}
        >
          <StatValue>{data.stats.upcomingAppointments}</StatValue>
          <StatLabel>今日預約</StatLabel>
          <StatChange $positive={data.stats.trends.appointmentsTrend > 0}>
            {data.stats.trends.appointmentsTrend > 0 ? '+' : ''}{data.stats.trends.appointmentsTrend} 新增
          </StatChange>
        </StatCard>
        
        <StatCard 
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/documents')}
        >
          <StatValue>{data.stats.pendingInvoices}</StatValue>
          <StatLabel>待處理文件</StatLabel>
          <StatChange $positive={data.stats.trends.documentsTrend > 0}>
            {data.stats.trends.documentsTrend > 0 ? '+' : ''}{data.stats.trends.documentsTrend} 已處理
          </StatChange>
        </StatCard>

        {/* 新增未讀消息統計卡片 */}
        <StatCard 
          style={{ 
            borderColor: unreadMessages.length > 0 ? '#ef4444' : '#e2e8f0',
            background: unreadMessages.length > 0 ? 'linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)' : '#ffffff',
            cursor: 'pointer'
          }}
          onClick={handleGoToMessages}
        >
          <StatValue style={{ 
            color: unreadMessages.length > 0 ? '#ef4444' : '#1e40af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <BellOutlined style={{ fontSize: '1.5rem' }} />
            {unreadMessages.length}
          </StatValue>
          <StatLabel>未讀消息</StatLabel>
          <StatChange $positive={false} style={{ color: '#ef4444' }}>
            {unreadMessages.length > 0 ? '需要處理' : '全部已讀'}
          </StatChange>
        </StatCard>
      </StatsGrid>

      {/* 業績統計區域 */}
      <PerformanceContainer>
        <PerformanceHeader>
          <PerformanceTitle>🏆 業績統計</PerformanceTitle>
          <PeriodSelector>
            <PeriodButton 
              active={performancePeriod === 'MONTH'} 
              onClick={() => handlePeriodChange('MONTH')}
            >
              本月
            </PeriodButton>
            <PeriodButton 
              active={performancePeriod === 'QUARTER'} 
              onClick={() => handlePeriodChange('QUARTER')}
            >
              本季
            </PeriodButton>
            <PeriodButton 
              active={performancePeriod === 'YEAR'} 
              onClick={() => handlePeriodChange('YEAR')}
            >
              本年
            </PeriodButton>
          </PeriodSelector>
        </PerformanceHeader>

        {performanceLoading ? (
          <LoadingContainer style={{ height: '200px' }}>
            <div>載入業績數據中...</div>
          </LoadingContainer>
        ) : (
          <PerformanceGrid>
            {/* 律師業績 */}
            <ContentCard>
              <CardTitle>律師業績排行</CardTitle>
              {performanceStats?.lawyers && performanceStats.lawyers.length > 0 ? (
                <PerformanceListContainer>
                  {performanceStats.lawyers.map((lawyer) => (
                    <PerformanceItem key={lawyer.lawyerId}>
                      <PerformanceItemInfo>
                        <PerformanceItemName>{lawyer.lawyerName}</PerformanceItemName>
                        <PerformanceItemDetails>
                          <span>進行中: {lawyer.activeCases}件</span>
                          <span>已完成: {lawyer.completedCases}件</span>
                        </PerformanceItemDetails>
                      </PerformanceItemInfo>
                      <PerformanceItemValue>
                        <PerformanceItemMainValue>
                          {formatCurrency(lawyer.totalRevenue)}
                        </PerformanceItemMainValue>
                        <PerformanceItemSubValue>
                          總收入
                        </PerformanceItemSubValue>
                      </PerformanceItemValue>
                    </PerformanceItem>
                  ))}
                </PerformanceListContainer>
              ) : (
                <EmptyState>暫無律師業績數據</EmptyState>
              )}
            </ContentCard>

            {/* 客戶來源 */}
            <ContentCard>
              <CardTitle>客戶來源分析</CardTitle>
              {performanceStats?.clientSources && performanceStats.clientSources.length > 0 ? (
                <PerformanceListContainer>
                  {performanceStats.clientSources.map((source, index) => (
                    <PerformanceItem key={index}>
                      <PerformanceItemInfo>
                        <PerformanceItemName>{source.sourceName}</PerformanceItemName>
                        <PerformanceItemDetails>
                          <span>客戶數: {source.clientCount}</span>
                          <span>轉化率: {formatPercentage(source.conversionRate)}</span>
                        </PerformanceItemDetails>
                      </PerformanceItemInfo>
                      <PerformanceItemValue>
                        <PerformanceItemMainValue>
                          {formatCurrency(source.totalRevenue)}
                        </PerformanceItemMainValue>
                        <PerformanceItemSubValue>
                          平均: {formatCurrency(source.averageValue)}
                        </PerformanceItemSubValue>
                      </PerformanceItemValue>
                    </PerformanceItem>
                  ))}
                </PerformanceListContainer>
              ) : (
                <EmptyState>暫無客戶來源數據</EmptyState>
              )}
            </ContentCard>

            {/* 中介人業績（條件顯示） */}
            {performanceStats?.intermediaries && performanceStats.intermediaries.length > 0 && (
              <ContentCard>
                <CardTitle>中介人業績</CardTitle>
                <PerformanceListContainer>
                  {performanceStats.intermediaries.map((intermediary) => (
                    <PerformanceItem key={intermediary.intermediaryId}>
                      <PerformanceItemInfo>
                        <PerformanceItemName>
                          {intermediary.intermediaryName}
                          <StatusBadge $active={intermediary.activeStatus} style={{ marginLeft: '8px' }}>
                            {intermediary.activeStatus ? '活躍' : '非活躍'}
                          </StatusBadge>
                        </PerformanceItemName>
                        <PerformanceItemDetails>
                          <span>介紹客戶: {intermediary.clientsReferred}</span>
                          <span>轉化率: {formatPercentage(intermediary.conversionRate)}</span>
                          <span>上次活動: {formatDate(intermediary.lastActivityDate)}</span>
                        </PerformanceItemDetails>
                      </PerformanceItemInfo>
                      <PerformanceItemValue>
                        <PerformanceItemMainValue>
                          {formatCurrency(intermediary.totalRevenue)}
                        </PerformanceItemMainValue>
                        <PerformanceItemSubValue>
                          佣金: {formatCurrency(intermediary.commissionPaid)}
                        </PerformanceItemSubValue>
                      </PerformanceItemValue>
                    </PerformanceItem>
                  ))}
                </PerformanceListContainer>
              </ContentCard>
            )}
          </PerformanceGrid>
        )}
      </PerformanceContainer>

      <MainContent>
        <LeftSection>
          <ContentCard>
            <CardTitle>收入趨勢</CardTitle>
            <ChartContainer>
              <Line 
                data={revenueData} 
                options={chartOptions}
                style={{ width: '100%', height: '100%' }}
              />
            </ChartContainer>
          </ContentCard>

          <ContentCard>
            <CardTitle>案件類型分布</CardTitle>
            <ChartContainer>
              <Doughnut 
                data={caseTypesData} 
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: '#ffffff',
                        padding: 20
                      }
                    }
                  }
                }}
                style={{ width: '100%', height: '100%' }}
              />
            </ChartContainer>
          </ContentCard>

          {/* 新增中介人業績卡片 */}
          <ContentCard>
            <CardTitle>中介人業績</CardTitle>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%',
              justifyContent: 'space-between'
            }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  color: 'white',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {data.stats.totalCases}
                  </div>
                  <div style={{ fontSize: '0.875rem' }}>總案件數</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  color: 'white',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {data.stats.activeCases}
                  </div>
                  <div style={{ fontSize: '0.875rem' }}>進行中案件</div>
                </div>
              </div>
              
              <div style={{ 
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                padding: '1rem',
                borderRadius: '0.75rem',
                color: 'white',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {data.financialSummary.totalRevenue.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.875rem' }}>總收入 (HKD)</div>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginTop: '1rem',
                padding: '0.75rem',
                background: '#f8fafc',
                borderRadius: '0.5rem'
              }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>完成率</span>
                <span style={{ fontSize: '1.125rem', fontWeight: '600', color: '#059669' }}>
                  {data.timeManagementStats.completionRate}%
                </span>
              </div>
            </div>
          </ContentCard>
        </LeftSection>

        <RightSection>
          {/* 新增未讀消息滾動顯示卡片 */}
          <ContentCard>
            <CardTitle style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              color: unreadMessages.length > 0 ? '#ef4444' : '#64748b'
            }}>
              <span>
                <MessageOutlined style={{ marginRight: '8px' }} />
                未讀消息
              </span>
              {unreadMessages.length > 0 && (
                <span style={{ 
                  fontSize: '0.875rem', 
                  color: '#ef4444',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }} onClick={handleGoToMessages}>
                  查看全部
                </span>
              )}
            </CardTitle>
            
            {messagesLoading ? (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '200px',
                color: '#64748b'
              }}>
                載入中...
              </div>
            ) : messagesError ? (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '200px',
                color: '#ef4444',
                textAlign: 'center'
              }}>
                {messagesError}
              </div>
            ) : unreadMessages.length === 0 ? (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '200px',
                color: '#10b981',
                textAlign: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✅</div>
                  <div>沒有未讀消息</div>
                </div>
              </div>
            ) : (
              <UnreadMessagesContainer>
                <UnreadMessagesList>
                  {unreadMessages.map((message, index) => (
                    <UnreadMessageItem 
                      key={message.id}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <UnreadMessageHeader>
                        <UnreadMessageTitle>{message.title}</UnreadMessageTitle>
                        <UnreadMessageBadge>未讀</UnreadMessageBadge>
                      </UnreadMessageHeader>
                      <UnreadMessageSender>
                        <UserOutlined style={{ marginRight: '6px', color: '#64748b' }} />
                        發送者: {message.sender?.name || message.sender?.username || '未知'}
                      </UnreadMessageSender>
                      <UnreadMessageTime>
                        {new Date(message.createdAt).toLocaleString('zh-TW')}
                      </UnreadMessageTime>
                      <UnreadMessageActions>
                        <UnreadMessageButton onClick={() => handleMarkAsRead(message.id)}>
                          標記已讀
                        </UnreadMessageButton>
                      </UnreadMessageActions>
                    </UnreadMessageItem>
                  ))}
                </UnreadMessagesList>
              </UnreadMessagesContainer>
            )}
          </ContentCard>

          {/* 軟件續費提醒 */}
          <ContentCard>
            <SoftwareRenewalReminder maxItems={3} showTitle={true} compact={true} />
          </ContentCard>

          {/* 通知提醒 */}
          <ContentCard>
            <NotificationReminder maxItems={3} showTitle={true} compact={true} />
          </ContentCard>

          <ContentCard>
            <CardTitle>最近活動</CardTitle>
            <ActivityList>
              {data.activities.map(activity => (
                <ActivityItem key={activity.id}>
                  <ActivityIcon type={activity.type}>
                    {activity.type === 'CASE' && '📋'}
                    {activity.type === 'CLIENT' && '👤'}
                    {activity.type === 'EXPENSE' && '💰'}
                    {activity.type === 'TASK' && '✅'}
                    {activity.type === 'APPOINTMENT' && '📅'}
                  </ActivityIcon>
                  <ActivityContent>
                    <ActivityTitle>{activity.description}</ActivityTitle>
                    <ActivityTime>
                      {new Date(activity.timestamp).toLocaleString('zh-TW')}
                    </ActivityTime>
                  </ActivityContent>
                </ActivityItem>
              ))}
            </ActivityList>
          </ContentCard>

          <ContentCard>
            <CardTitle>本月統計</CardTitle>
            <ChartContainer>
              <Bar 
                data={monthlyStatsData} 
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      display: false
                    }
                  }
                }}
                style={{ width: '100%', height: '100%' }}
              />
            </ChartContainer>
          </ContentCard>
        </RightSection>
      </MainContent>

      {/* 客戶增長統計區域 */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '1rem',
          padding: '1.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <CardTitle>客戶增長統計</CardTitle>
          <ClientGrowthChart />
        </div>
      </div>

      {/* 底部統計區域 */}
      <SystemStatusContainer>
        <ContentCard style={{ height: '300px' }}>
          <CardTitle>任務完成率</CardTitle>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: '200px' }}>
            <div style={{ textAlign: 'center' }}>
                              <CircularProgress $progress={data.timeManagementStats.completionRate} $size={100}>
                <ProgressText>{data.timeManagementStats.completionRate}%</ProgressText>
              </CircularProgress>
              <div style={{ marginTop: '15px', color: '#64748b' }}>任務完成率</div>
            </div>
            <div style={{ textAlign: 'center' }}>
                              <CircularProgress $progress={data.clientSatisfaction.satisfaction} $size={100}>
                <ProgressText>{data.clientSatisfaction.satisfaction}%</ProgressText>
              </CircularProgress>
              <div style={{ marginTop: '15px', color: '#64748b' }}>客戶滿意度</div>
            </div>
          </div>
        </ContentCard>

        <ContentCard style={{ height: '300px' }}>
          <CardTitle>財務概覽</CardTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', height: '200px', padding: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10b981', marginBottom: '10px' }}>
                ${Math.round(data.financialSummary.totalRevenue / 1000)}k
              </div>
              <div style={{ color: '#64748b' }}>總收入</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ef4444', marginBottom: '10px' }}>
                ${Math.round(data.financialSummary.totalExpenses / 1000)}k
              </div>
              <div style={{ color: '#64748b' }}>月支出</div>
            </div>
          </div>
        </ContentCard>

        <ContentCard style={{ height: '300px' }}>
          <CardTitle>系統狀態</CardTitle>
          <div style={{ padding: '20px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ color: '#64748b' }}>數據庫連接</span>
              <span style={{ color: data.systemStatus.database === 'normal' ? '#10b981' : '#dc2626' }}>
                ● {data.systemStatus.database === 'normal' ? '正常' : '異常'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ color: '#64748b' }}>文件存儲</span>
              <span style={{ color: data.systemStatus.fileStorage === 'normal' ? '#10b981' : '#dc2626' }}>
                ● {data.systemStatus.fileStorage === 'normal' ? '正常' : '警告'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ color: '#64748b' }}>備份狀態</span>
              <span style={{ color: data.systemStatus.backup === 'normal' ? '#10b981' : '#dc2626' }}>
                ● {data.systemStatus.backup === 'normal' ? '正常' : '警告'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <span style={{ color: '#64748b' }}>系統性能</span>
              <span style={{ 
                color: data.systemStatus.performance === 'excellent' ? '#10b981' : 
                      data.systemStatus.performance === 'good' ? '#3b82f6' : '#dc2626' 
              }}>
                ● {data.systemStatus.performance === 'excellent' ? '優秀' : 
                   data.systemStatus.performance === 'good' ? '良好' : 
                   data.systemStatus.performance === 'fair' ? '一般' : '差'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748b' }}>響應時間</span>
              <span style={{ color: '#64748b' }}>{data.systemStatus.responseTime}ms</span>
            </div>
          </div>
        </ContentCard>
      </SystemStatusContainer>
    </DashboardContainer>
    </>
  );
};

export default Dashboard; 