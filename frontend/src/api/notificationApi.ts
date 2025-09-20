import api from './index';
import { 
  Notification, 
  NotificationFormData, 
  NotificationListResponse, 
  NotificationStats,
  NotificationTemplate,
  NotificationFilters
} from '../types';

// 通知管理API
export const notificationApi = {
  // 獲取通知列表
  getNotifications: async (params: {
    page?: number;
    limit?: number;
    type?: string;
    priority?: string;
    status?: string;
    isRead?: boolean;
    search?: string;
    recipientId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<NotificationListResponse> => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  // 獲取單個通知
  getNotificationById: async (id: string): Promise<{ notification: Notification }> => {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  },

  // 創建通知
  createNotification: async (data: NotificationFormData): Promise<{ message: string; notification: Notification }> => {
    const response = await api.post('/notifications', data);
    return response.data;
  },

  // 更新通知
  updateNotification: async (id: string, data: Partial<NotificationFormData>): Promise<{ message: string; notification: Notification }> => {
    const response = await api.put(`/notifications/${id}`, data);
    return response.data;
  },

  // 刪除通知
  deleteNotification: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },

  // 標記通知為已讀
  markAsRead: async (id: string): Promise<{ message: string; notification: Notification }> => {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },

  // 標記所有通知為已讀
  markAllAsRead: async (): Promise<{ message: string; updatedCount: number }> => {
    const response = await api.post('/notifications/mark-all-read');
    return response.data;
  },

  // 獲取未讀通知數量
  getUnreadCount: async (): Promise<{ unreadCount: number }> => {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  },

  // 發送通知
  sendNotification: async (data: NotificationFormData): Promise<{ message: string; notifications: Notification[] }> => {
    const response = await api.post('/notifications/send', data);
    return response.data;
  },

  // 獲取通知統計
  getNotificationStats: async (period = '7d'): Promise<{ stats: NotificationStats }> => {
    const response = await api.get('/notifications/stats', { params: { period } });
    return response.data;
  },

  // 獲取通知模板
  getNotificationTemplates: async (): Promise<NotificationTemplate[]> => {
    // 這裡可以從後端獲取模板，或者使用前端預定義的模板
    return [
      {
        id: 'CASE_DEADLINE_REMINDER',
        name: '案件截止提醒',
        title: '案件截止提醒 - {caseName}',
        content: '案件 {caseName} 將於 {deadline} 截止，請及時處理。',
        type: 'BUSINESS_REMINDER',
        priority: 'HIGH',
        variables: ['caseName', 'deadline']
      },
      {
        id: 'PAYMENT_DUE_REMINDER',
        name: '付款到期提醒',
        title: '付款到期提醒 - {clientName}',
        content: '客戶 {clientName} 的付款 {amount} 將於 {dueDate} 到期，請及時跟進。',
        type: 'BUSINESS_REMINDER',
        priority: 'HIGH',
        variables: ['clientName', 'amount', 'dueDate']
      },
      {
        id: 'SYSTEM_MAINTENANCE',
        name: '系統維護通知',
        title: '系統維護通知',
        content: '系統將於 {startTime} 進行維護，預計維護時間 {duration}，期間可能無法正常使用。',
        type: 'SYSTEM_EVENT',
        priority: 'NORMAL',
        variables: ['startTime', 'duration']
      },
      {
        id: 'NEW_USER_REGISTRATION',
        name: '新用戶註冊通知',
        title: '新用戶註冊 - {userName}',
        content: '新用戶 {userName} 已註冊，請及時審核其權限設置。',
        type: 'SYSTEM_EVENT',
        priority: 'NORMAL',
        variables: ['userName']
      },
      {
        id: 'SECURITY_ALERT',
        name: '安全警報',
        title: '安全警報 - {alertType}',
        content: '檢測到 {alertType} 安全事件，請立即檢查系統安全狀態。',
        type: 'SECURITY_ALERT',
        priority: 'URGENT',
        variables: ['alertType']
      }
    ];
  }
};
