import { NavigationModule, NavigationCategory } from './SidebarNavigation';

// 導覽模塊配置 - 整合所有dashboard功能
export const navigationModules: NavigationModule[] = [
  // 核心模塊
  { id: 'dashboard', name: '儀表板', description: '系統概覽和統計數據', icon: '📊', path: '/dashboard', color: '#3b82f6', category: 'core', isActive: true },
  { id: 'cases', name: '案件管理', description: '管理所有法律案件', icon: '⚖️', path: '/cases', color: '#00d4ff', category: 'core', isActive: true },
  { id: 'clients', name: '客戶管理', description: '管理客戶信息和關係', icon: '👥', path: '/clients', color: '#00ff88', category: 'core', isActive: true },
  { id: 'tasks', name: '任務管理', description: '管理和分配工作任務', icon: '✅', path: '/financial', color: '#ff6b6b', category: 'core', isActive: false }, // 暫時禁用，指向財務管理
  { id: 'documents', name: '文件管理', description: '管理法律文件和檔案', icon: '📁', path: '/documents', color: '#feca57', category: 'core', isActive: true },
  { id: 'appointments', name: '預約管理', description: '客戶預約和會議安排', icon: '📅', path: '/schedules', color: '#a55eea', category: 'core', isActive: true }, // 指向時間管理
  
  // 知識管理模塊
  { id: 'knowledge', name: '知識管理', description: '知識庫和文檔管理', icon: '🧠', path: '/knowledge', color: '#8b5cf6', category: 'knowledge', isActive: true },
  { id: 'knowledge-categories', name: '知識分類', description: '知識分類管理', icon: '📂', path: '/knowledge/categories', color: '#06b6d4', category: 'knowledge', isActive: true },
  { id: 'knowledge-documents', name: '知識文檔', description: '知識文檔管理', icon: '📄', path: '/knowledge/documents', color: '#10b981', category: 'knowledge', isActive: true },
  { id: 'knowledge-templates', name: '知識模板', description: '知識模板管理', icon: '📋', path: '/knowledge/templates', color: '#f59e0b', category: 'knowledge', isActive: true },
  { id: 'knowledge-cases', name: '知識案例', description: '知識案例管理', icon: '💼', path: '/knowledge/cases', color: '#ef4444', category: 'knowledge', isActive: true },
  { id: 'knowledge-search', name: '知識搜索', description: '知識庫搜索', icon: '🔍', path: '/knowledge/search', color: '#84cc16', category: 'knowledge', isActive: true },
  
  // 管理模塊
  { id: 'schedules', name: '時間管理', description: '日程安排和時間追蹤', icon: '⏰', path: '/schedules', color: '#26de81', category: 'management', isActive: true },
  { id: 'meetings', name: '會議管理', description: '安排和管理會議', icon: '🤝', path: '/schedules', color: '#fd79a8', category: 'management', isActive: true }, // 指向時間管理
  { id: 'leave-requests', name: '請假管理', description: '員工請假申請和審批', icon: '🏖️', path: '/leave-requests', color: '#fdcb6e', category: 'management', isActive: true },
  { id: 'leave-approval', name: '請假審批', description: '請假申請審批流程', icon: '✅', path: '/leave-approval', color: '#00b894', category: 'management', isActive: true },
  { id: 'time-management', name: '工作記錄', description: '工作時間追蹤和記錄', icon: '📝', path: '/time-management', color: '#74b9ff', category: 'management', isActive: true },
  { id: 'performance', name: '業績統計', description: '律師和團隊業績分析', icon: '🏆', path: '/financial', color: '#e17055', category: 'management', isActive: false }, // 暫時禁用，稍後開發
  { id: 'activity-logs', name: '活動日誌', description: '系統活動記錄和追蹤', icon: '📋', path: '/activity-logs', color: '#6c5ce7', category: 'management', isActive: true },
  { id: 'messages', name: '消息管理', description: '內部消息和通知管理', icon: '💬', path: '/messages', color: '#ff6b9d', category: 'management', isActive: true },
  { id: 'notifications', name: '通知管理', description: '系統通知和提醒管理', icon: '🔔', path: '/notifications', color: '#ff6b6b', category: 'management', isActive: true },
  { id: 'room-booking', name: '會議室預約', description: '會議室預約和使用', icon: '🏢', path: '/room-bookings', color: '#74b9ff', category: 'management', isActive: true },
  
  // 財務模塊  
  { id: 'financial', name: '財務管理', description: '財務記錄和報表', icon: '💰', path: '/financial', color: '#00ff88', category: 'financial', isActive: true },
  { id: 'monthly-funds', name: '月費管理', description: '月費計算和管理', icon: '📊', path: '/monthly-funds', color: '#74b9ff', category: 'financial', isActive: true },
  { id: 'intermediaries', name: '中介管理', description: '中介機構和費用管理', icon: '🏢', path: '/intermediaries', color: '#e17055', category: 'financial', isActive: true },
  { id: 'fixed-expenses', name: '固定費用', description: '固定費用和設備維護', icon: '💳', path: '/fixed-expenses', color: '#ff7675', category: 'financial', isActive: true },
  { id: 'vendors', name: '供應商管理', description: '供應商信息和費用', icon: '🏪', path: '/vendors', color: '#fd79a8', category: 'financial', isActive: true },
  { id: 'expenses', name: '費用管理', description: '費用記錄和審核', icon: '💸', path: '/expenses', color: '#a29bfe', category: 'financial', isActive: true },
  { id: 'invoices', name: '發票管理', description: '發票生成和追蹤', icon: '🧾', path: '/financial', color: '#a29bfe', category: 'financial', isActive: false }, // 暫時禁用，稍後開發
  
  // 系統模塊
  { id: 'users', name: '用戶管理', description: '系統用戶和權限管理', icon: '👤', path: '/users', color: '#6c5ce7', category: 'system', isActive: true, permissions: ['ADMIN'] },
  { id: 'departments', name: '部門管理', description: '部門組織架構管理', icon: '🏢', path: '/departments', color: '#1890ff', category: 'system', isActive: true, permissions: ['ADMIN'] },
  { id: 'system-configs', name: '系統配置', description: '系統參數設定', icon: '⚙️', path: '/system-configs', color: '#fd79a8', category: 'system', isActive: true, permissions: ['ADMIN'] },
  { id: 'holidays', name: '假期管理', description: '澳門假期和司法假期', icon: '🗓️', path: '/holidays', color: '#55a3ff', category: 'system', isActive: true },
  { id: 'business-cards', name: '名片管理', description: '律師名片和聯繫方式', icon: '📇', path: '/business-cards', color: '#00b894', category: 'system', isActive: true },
  { id: 'equipment', name: '設備管理', description: '辦公室設備和資產', icon: '🖥️', path: '/equipment-purchases', color: '#fdcb6e', category: 'system', isActive: true },
  { id: 'software-renewals', name: '軟件續費', description: '軟件續費管理和提醒', icon: '🔄', path: '/software-renewals', color: '#00b894', category: 'system', isActive: true },
  { id: 'rooms', name: '會議室管理', description: '會議室預約和使用', icon: '🏢', path: '/rooms', color: '#74b9ff', category: 'system', isActive: true },
  { id: 'leave-exemptions', name: '免審批用戶', description: '免審批用戶管理', icon: '🔓', path: '/leave-exemptions', color: '#e17055', category: 'system', isActive: true, permissions: ['ADMIN'] },
  
  // 註冊模塊
  { id: 'legal-consultations', name: '法律諮詢', description: '法律諮詢註冊管理', icon: '📋', path: '/legal-consultations', color: '#a29bfe', category: 'registration', isActive: true },
  { id: 'letter-registrations', name: '信件註冊', description: '信件註冊管理', icon: '✉️', path: '/letter-registrations', color: '#fd79a8', category: 'registration', isActive: true },
  { id: 'industry-management', name: '行業管理', description: '行業分類和統計', icon: '🏭', path: '/industries', color: '#74b9ff', category: 'registration', isActive: true }
];

// 分類配置 - 優化分類名稱和圖標
export const navigationCategories: NavigationCategory[] = [
  { id: 'core', name: '核心功能', icon: '⚖️', color: '#3b82f6' },
  { id: 'knowledge', name: '知識管理', icon: '🧠', color: '#8b5cf6' },
  { id: 'management', name: '管理模塊', icon: '📅', color: '#10b981' },
  { id: 'financial', name: '財務模塊', icon: '💰', color: '#f59e0b' },
  { id: 'system', name: '系統設定', icon: '⚙️', color: '#8b5cf6', permissions: ['ADMIN'] },
  { id: 'registration', name: '註冊模塊', icon: '📝', color: '#ec4899' }
]; 