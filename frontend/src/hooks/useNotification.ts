import { useCallback } from 'react';
import { notification } from 'antd';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface UseNotificationOptions {
  duration?: number;
  placement?: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  maxCount?: number;
  rtl?: boolean;
}

export interface NotificationConfig {
  message: string;
  description?: string;
  type?: NotificationType;
  duration?: number;
  placement?: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  key?: string;
  btn?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  onClose?: () => void;
}

export interface UseNotificationReturn {
  // 基本通知方法
  success: (config: Omit<NotificationConfig, 'type'>) => void;
  error: (config: Omit<NotificationConfig, 'type'>) => void;
  warning: (config: Omit<NotificationConfig, 'type'>) => void;
  info: (config: Omit<NotificationConfig, 'type'>) => void;
  
  // 通用通知方法
  open: (config: NotificationConfig) => void;
  
  // 批量通知方法
  successBatch: (messages: string[]) => void;
  errorBatch: (messages: string[]) => void;
  
  // 關閉通知
  close: (key: string) => void;
  destroy: () => void;
  
  // 更新通知
  update: (key: string, config: NotificationConfig) => void;
}

export function useNotification(options: UseNotificationOptions = {}): UseNotificationReturn {
  const {
    duration = 4.5,
    placement = 'topRight',
    maxCount = 5,
    rtl = false
  } = options;

  // 配置通知
  const configureNotification = useCallback(() => {
    notification.config({
      duration,
      placement,
      maxCount,
      rtl
    });
  }, [duration, placement, maxCount, rtl]);

  // 通用通知方法
  const open = useCallback((config: NotificationConfig) => {
    const {
      message,
      description,
      type = 'info',
      duration: configDuration,
      placement: configPlacement,
      key,
      btn,
      icon,
      onClick,
      onClose
    } = config;

    const notificationConfig: any = {
      message,
      description,
      duration: configDuration || duration,
      placement: configPlacement || placement,
      key,
      btn,
      icon,
      onClick,
      onClose
    };

    switch (type) {
      case 'success':
        notification.success(notificationConfig);
        break;
      case 'error':
        notification.error(notificationConfig);
        break;
      case 'warning':
        notification.warning(notificationConfig);
        break;
      case 'info':
        notification.info(notificationConfig);
        break;
      default:
        notification.open(notificationConfig);
    }
  }, [duration, placement]);

  // 成功通知
  const success = useCallback((config: Omit<NotificationConfig, 'type'>) => {
    open({ ...config, type: 'success' });
  }, [open]);

  // 錯誤通知
  const error = useCallback((config: Omit<NotificationConfig, 'type'>) => {
    open({ ...config, type: 'error' });
  }, [open]);

  // 警告通知
  const warning = useCallback((config: Omit<NotificationConfig, 'type'>) => {
    open({ ...config, type: 'warning' });
  }, [open]);

  // 信息通知
  const info = useCallback((config: Omit<NotificationConfig, 'type'>) => {
    open({ ...config, type: 'info' });
  }, [open]);

  // 批量成功通知
  const successBatch = useCallback((messages: string[]) => {
    messages.forEach((message, index) => {
      setTimeout(() => {
        success({ message });
      }, index * 200); // 間隔 200ms 顯示
    });
  }, [success]);

  // 批量錯誤通知
  const errorBatch = useCallback((messages: string[]) => {
    messages.forEach((message, index) => {
      setTimeout(() => {
        error({ message });
      }, index * 200); // 間隔 200ms 顯示
    });
  }, [error]);

  // 關閉指定通知
  const close = useCallback((key: string) => {
    // 使用 destroy 方法關閉所有通知，因為 antd 沒有單個關閉方法
    notification.destroy();
  }, []);

  // 關閉所有通知
  const destroy = useCallback(() => {
    notification.destroy();
  }, []);

  // 更新通知（antd 不支持更新，所以重新創建）
  const update = useCallback((key: string, config: NotificationConfig) => {
    const { type, ...restConfig } = config;
    // 先關閉舊通知，再創建新通知
    notification.destroy();
    notification.open({
      ...restConfig
    });
  }, []);

  // 初始化配置
  configureNotification();

  return {
    success,
    error,
    warning,
    info,
    open,
    successBatch,
    errorBatch,
    close,
    destroy,
    update
  };
}

export default useNotification;
