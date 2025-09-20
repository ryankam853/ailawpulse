import { prisma } from '../utils/prisma';

const systemConfigs = [
  // 請假類型
  { category: 'LEAVE_TYPE', key: 'ANNUAL_LEAVE', label: '年假', order: 1, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'SICK_LEAVE', label: '病假', order: 2, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'PERSONAL_LEAVE', label: '事假', order: 3, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'MATERNITY_LEAVE', label: '產假', order: 4, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'PATERNITY_LEAVE', label: '陪產假', order: 5, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'BEREAVEMENT_LEAVE', label: '喪假', order: 6, isDefault: false },
  { category: 'LEAVE_TYPE', key: 'OTHER', label: '其他', order: 7, isDefault: false },

  // 請假狀態
  { category: 'LEAVE_STATUS', key: 'PENDING', label: '待審批', order: 1, isDefault: false },
  { category: 'LEAVE_STATUS', key: 'APPROVED', label: '已批准', order: 2, isDefault: false },
  { category: 'LEAVE_STATUS', key: 'REJECTED', label: '已拒絕', order: 3, isDefault: false },
  { category: 'LEAVE_STATUS', key: 'CANCELLED', label: '已取消', order: 4, isDefault: false },

  // 通知類型
  { category: 'NOTIFICATION_TYPE', key: 'SYSTEM_EVENT', label: '系統事件', order: 1, isDefault: false },
  { category: 'NOTIFICATION_TYPE', key: 'BUSINESS_REMINDER', label: '業務提醒', order: 2, isDefault: false },
  { category: 'NOTIFICATION_TYPE', key: 'EXTERNAL_SERVICE', label: '外部服務', order: 3, isDefault: false },
  { category: 'NOTIFICATION_TYPE', key: 'SECURITY_ALERT', label: '安全警報', order: 4, isDefault: false },
  { category: 'NOTIFICATION_TYPE', key: 'PERFORMANCE_MONITOR', label: '性能監控', order: 5, isDefault: false },
  { category: 'NOTIFICATION_TYPE', key: 'DATA_SYNC', label: '數據同步', order: 6, isDefault: false },

  // 通知優先級
  { category: 'NOTIFICATION_PRIORITY', key: 'LOW', label: '低', order: 1, isDefault: false },
  { category: 'NOTIFICATION_PRIORITY', key: 'NORMAL', label: '一般', order: 2, isDefault: true },
  { category: 'NOTIFICATION_PRIORITY', key: 'HIGH', label: '高', order: 3, isDefault: false },
  { category: 'NOTIFICATION_PRIORITY', key: 'URGENT', label: '緊急', order: 4, isDefault: false },

  // 通知狀態
  { category: 'NOTIFICATION_STATUS', key: 'PENDING', label: '待發送', order: 1, isDefault: false },
  { category: 'NOTIFICATION_STATUS', key: 'SENT', label: '已發送', order: 2, isDefault: false },
  { category: 'NOTIFICATION_STATUS', key: 'DELIVERED', label: '已送達', order: 3, isDefault: false },
  { category: 'NOTIFICATION_STATUS', key: 'READ', label: '已讀取', order: 4, isDefault: false },
  { category: 'NOTIFICATION_STATUS', key: 'FAILED', label: '發送失敗', order: 5, isDefault: false },

  // 用戶角色
  { category: 'USER_ROLE', key: 'ADMIN', label: '管理員', order: 1, isDefault: false },
  { category: 'USER_ROLE', key: 'LAWYER', label: '律師', order: 2, isDefault: false },
  { category: 'USER_ROLE', key: 'STAFF', label: '員工', order: 3, isDefault: false },

  // 知識案例狀態
  { category: 'KNOWLEDGE_CASE_STATUS', key: 'active', label: '進行中', order: 1, isDefault: false },
  { category: 'KNOWLEDGE_CASE_STATUS', key: 'completed', label: '已完成', order: 2, isDefault: false },
  { category: 'KNOWLEDGE_CASE_STATUS', key: 'archived', label: '已歸檔', order: 3, isDefault: false },
  { category: 'KNOWLEDGE_CASE_STATUS', key: 'draft', label: '草稿', order: 4, isDefault: false },

  // 知識案例類型
  { category: 'KNOWLEDGE_CASE_TYPE', key: '商業法', label: '商業法', order: 1, isDefault: false },
  { category: 'KNOWLEDGE_CASE_TYPE', key: '勞動法', label: '勞動法', order: 2, isDefault: false },
  { category: 'KNOWLEDGE_CASE_TYPE', key: '繼承法', label: '繼承法', order: 3, isDefault: false },
  { category: 'KNOWLEDGE_CASE_TYPE', key: '民事訴訟', label: '民事訴訟', order: 4, isDefault: false },
  { category: 'KNOWLEDGE_CASE_TYPE', key: '智慧財產權', label: '智慧財產權', order: 5, isDefault: false },

  // 知識案例優先級
  { category: 'KNOWLEDGE_CASE_PRIORITY', key: 'urgent', label: '緊急', order: 1, isDefault: false },
  { category: 'KNOWLEDGE_CASE_PRIORITY', key: 'high', label: '高', order: 2, isDefault: false },
  { category: 'KNOWLEDGE_CASE_PRIORITY', key: 'medium', label: '中', order: 3, isDefault: true },
  { category: 'KNOWLEDGE_CASE_PRIORITY', key: 'low', label: '低', order: 4, isDefault: false },

  // 知識案例難度
  { category: 'KNOWLEDGE_CASE_DIFFICULTY', key: 'easy', label: '簡單', order: 1, isDefault: false },
  { category: 'KNOWLEDGE_CASE_DIFFICULTY', key: 'medium', label: '中等', order: 2, isDefault: true },
  { category: 'KNOWLEDGE_CASE_DIFFICULTY', key: 'hard', label: '困難', order: 3, isDefault: false },
  { category: 'KNOWLEDGE_CASE_DIFFICULTY', key: 'expert', label: '專家級', order: 4, isDefault: false },

  // 任務狀態
  { category: 'TASK_STATUS', key: 'PENDING', label: '待處理', order: 1, isDefault: false },
  { category: 'TASK_STATUS', key: 'IN_PROGRESS', label: '進行中', order: 2, isDefault: false },
  { category: 'TASK_STATUS', key: 'COMPLETED', label: '已完成', order: 3, isDefault: false },

  // 任務優先級
  { category: 'TASK_PRIORITY', key: 'LOW', label: '低', order: 1, isDefault: false },
  { category: 'TASK_PRIORITY', key: 'MEDIUM', label: '中', order: 2, isDefault: true },
  { category: 'TASK_PRIORITY', key: 'HIGH', label: '高', order: 3, isDefault: false },
  { category: 'TASK_PRIORITY', key: 'URGENT', label: '緊急', order: 4, isDefault: false },

  // 財務類型
  { category: 'FINANCIAL_TYPE', key: 'INCOME', label: '收入', order: 1, isDefault: false },
  { category: 'FINANCIAL_TYPE', key: 'EXPENSE', label: '支出', order: 2, isDefault: false },

  // 付款狀態
  { category: 'PAYMENT_STATUS', key: 'PENDING', label: '待付款', order: 1, isDefault: false },
  { category: 'PAYMENT_STATUS', key: 'PAID', label: '已付款', order: 2, isDefault: false },
  { category: 'PAYMENT_STATUS', key: 'OVERDUE', label: '逾期', order: 3, isDefault: false },
  { category: 'PAYMENT_STATUS', key: 'CANCELLED', label: '已取消', order: 4, isDefault: false },

  // 會議室狀態
  { category: 'ROOM_STATUS', key: 'ACTIVE', label: '可用', order: 1, isDefault: true },
  { category: 'ROOM_STATUS', key: 'INACTIVE', label: '停用', order: 2, isDefault: false },
  { category: 'ROOM_STATUS', key: 'MAINTENANCE', label: '維護中', order: 3, isDefault: false },
  { category: 'ROOM_STATUS', key: 'RESERVED', label: '已預訂', order: 4, isDefault: false },

  // 會議室類型
  { category: 'ROOM_TYPE', key: 'CONFERENCE', label: '會議室', order: 1, isDefault: true },
  { category: 'ROOM_TYPE', key: 'INTERVIEW', label: '面談室', order: 2, isDefault: false },
  { category: 'ROOM_TYPE', key: 'TRAINING', label: '培訓室', order: 3, isDefault: false },
  { category: 'ROOM_TYPE', key: 'COURT_ROOM', label: '法庭', order: 4, isDefault: false },
  { category: 'ROOM_TYPE', key: 'MEDIATION', label: '調解室', order: 5, isDefault: false },
  { category: 'ROOM_TYPE', key: 'LIBRARY', label: '圖書館', order: 6, isDefault: false },
  { category: 'ROOM_TYPE', key: 'LOUNGE', label: '休息室', order: 7, isDefault: false },
  { category: 'ROOM_TYPE', key: 'OTHER', label: '其他', order: 8, isDefault: false },

  // 預訂狀態
  { category: 'BOOKING_STATUS', key: 'PENDING', label: '待確認', order: 1, isDefault: false },
  { category: 'BOOKING_STATUS', key: 'CONFIRMED', label: '已確認', order: 2, isDefault: true },
  { category: 'BOOKING_STATUS', key: 'CANCELLED', label: '已取消', order: 3, isDefault: false },
  { category: 'BOOKING_STATUS', key: 'COMPLETED', label: '已完成', order: 4, isDefault: false },
  { category: 'BOOKING_STATUS', key: 'NO_SHOW', label: '未出席', order: 5, isDefault: false },

  // 預訂優先級
  { category: 'BOOKING_PRIORITY', key: 'LOW', label: '低', order: 1, isDefault: false },
  { category: 'BOOKING_PRIORITY', key: 'MEDIUM', label: '中', order: 2, isDefault: true },
  { category: 'BOOKING_PRIORITY', key: 'HIGH', label: '高', order: 3, isDefault: false },
  { category: 'BOOKING_PRIORITY', key: 'URGENT', label: '緊急', order: 4, isDefault: false },

  // 預訂類型
  { category: 'BOOKING_TYPE', key: 'MEETING', label: '會議', order: 1, isDefault: true },
  { category: 'BOOKING_TYPE', key: 'INTERVIEW', label: '面談', order: 2, isDefault: false },
  { category: 'BOOKING_TYPE', key: 'TRAINING', label: '培訓', order: 3, isDefault: false },
  { category: 'BOOKING_TYPE', key: 'COURT_HEARING', label: '法庭聽證', order: 4, isDefault: false },
  { category: 'BOOKING_TYPE', key: 'CLIENT_CONSULTATION', label: '客戶諮詢', order: 5, isDefault: false },
  { category: 'BOOKING_TYPE', key: 'MEDIATION', label: '調解', order: 6, isDefault: false },
  { category: 'BOOKING_TYPE', key: 'OTHER', label: '其他', order: 7, isDefault: false },

  // 維護狀態
  { category: 'MAINTENANCE_STATUS', key: 'SCHEDULED', label: '已安排', order: 1, isDefault: false },
  { category: 'MAINTENANCE_STATUS', key: 'IN_PROGRESS', label: '進行中', order: 2, isDefault: false },
  { category: 'MAINTENANCE_STATUS', key: 'COMPLETED', label: '已完成', order: 3, isDefault: false },
  { category: 'MAINTENANCE_STATUS', key: 'CANCELLED', label: '已取消', order: 4, isDefault: false },
  { category: 'MAINTENANCE_STATUS', key: 'OVERDUE', label: '逾期', order: 5, isDefault: false },

  // 維護類型
  { category: 'MAINTENANCE_TYPE', key: 'ROUTINE', label: '例行維護', order: 1, isDefault: true },
  { category: 'MAINTENANCE_TYPE', key: 'REPAIR', label: '維修', order: 2, isDefault: false },
  { category: 'MAINTENANCE_TYPE', key: 'UPGRADE', label: '升級', order: 3, isDefault: false },
  { category: 'MAINTENANCE_TYPE', key: 'CLEANING', label: '清潔', order: 4, isDefault: false },
  { category: 'MAINTENANCE_TYPE', key: 'INSPECTION', label: '檢查', order: 5, isDefault: false },
  { category: 'MAINTENANCE_TYPE', key: 'EMERGENCY', label: '緊急', order: 6, isDefault: false },

  // 設備類別
  { category: 'EQUIPMENT_CATEGORY', key: 'COMPUTER', label: '電腦設備', order: 1, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'OFFICE_FURNITURE', label: '辦公家具', order: 2, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'NETWORK', label: '網路設備', order: 3, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'PRINTING', label: '列印設備', order: 4, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'SECURITY', label: '安全設備', order: 5, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'CLEANING', label: '清潔設備', order: 6, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'KITCHEN', label: '廚房設備', order: 7, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'SOFTWARE', label: '軟體', order: 8, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'CLOUD_SERVICE', label: '雲端服務', order: 9, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'IT_SERVICE', label: 'IT服務', order: 10, isDefault: false },
  { category: 'EQUIPMENT_CATEGORY', key: 'OTHER', label: '其他', order: 11, isDefault: false },

  // 採購狀態
  { category: 'PURCHASE_STATUS', key: 'PENDING', label: '待處理', order: 1, isDefault: false },
  { category: 'PURCHASE_STATUS', key: 'ORDERED', label: '已訂購', order: 2, isDefault: false },
  { category: 'PURCHASE_STATUS', key: 'DELIVERED', label: '已送達', order: 3, isDefault: false },
  { category: 'PURCHASE_STATUS', key: 'INSTALLED', label: '已安裝', order: 4, isDefault: false },
  { category: 'PURCHASE_STATUS', key: 'COMPLETED', label: '已完成', order: 5, isDefault: false },
  { category: 'PURCHASE_STATUS', key: 'CANCELLED', label: '已取消', order: 6, isDefault: false },

  // 採購類型
  { category: 'PURCHASE_TYPE', key: 'HARDWARE', label: '硬體', order: 1, isDefault: true },
  { category: 'PURCHASE_TYPE', key: 'SOFTWARE', label: '軟體', order: 2, isDefault: false },

  // 續費狀態
  { category: 'RENEWAL_STATUS', key: 'PENDING', label: '待續期', order: 1, isDefault: false },
  { category: 'RENEWAL_STATUS', key: 'COMPLETED', label: '已完成', order: 2, isDefault: false },
  { category: 'RENEWAL_STATUS', key: 'CANCELLED', label: '已取消', order: 3, isDefault: false },

  // 固定費用類別
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'RENT', label: '租金', order: 1, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'UTILITIES', label: '水電費', order: 2, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'INTERNET', label: '網路費', order: 3, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'PHONE', label: '電話費', order: 4, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'INSURANCE', label: '保險費', order: 5, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'MAINTENANCE', label: '維護費', order: 6, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'CLEANING', label: '清潔費', order: 7, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'SECURITY', label: '安全費', order: 8, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'SOFTWARE', label: '軟體費', order: 9, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'SUBSCRIPTION', label: '訂閱費', order: 10, isDefault: false },
  { category: 'FIXED_EXPENSE_CATEGORY', key: 'OTHER', label: '其他', order: 11, isDefault: false },

  // 基金支出類別
  { category: 'FUND_EXPENSE_CATEGORY', key: 'EQUIPMENT', label: '設備', order: 1, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'UTILITIES', label: '水電費', order: 2, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'SALARIES', label: '薪資', order: 3, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'OFFICE_SUPPLIES', label: '辦公用品', order: 4, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'PROFESSIONAL_SERVICES', label: '專業服務', order: 5, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'MAINTENANCE', label: '維護', order: 6, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'INSURANCE', label: '保險', order: 7, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'TRAVEL', label: '差旅費', order: 8, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'TRAINING', label: '培訓費', order: 9, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'MARKETING', label: '行銷費', order: 10, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'LEGAL_FEES', label: '法律費用', order: 11, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'ACCOUNTING_FEES', label: '會計費用', order: 12, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'RENT_DEPOSIT', label: '租金押金', order: 13, isDefault: false },
  { category: 'FUND_EXPENSE_CATEGORY', key: 'OTHER', label: '其他', order: 14, isDefault: false },

  // 假期類型
  { category: 'HOLIDAY_TYPE', key: 'GENERAL_PUBLIC', label: '公眾假期', order: 1, isDefault: true },
  { category: 'HOLIDAY_TYPE', key: 'MANDATORY', label: '法定假期', order: 2, isDefault: false },
  { category: 'HOLIDAY_TYPE', key: 'CIVIL_SERVANT_EXEMPT', label: '公務員豁免', order: 3, isDefault: false },
  { category: 'HOLIDAY_TYPE', key: 'CIVIL_SERVANT_MAKEUP', label: '公務員補班', order: 4, isDefault: false },

  // 司法假期類型
  { category: 'JUDICIAL_VACATION_TYPE', key: 'CHRISTMAS_NEW_YEAR', label: '聖誕新年', order: 1, isDefault: false },
  { category: 'JUDICIAL_VACATION_TYPE', key: 'LUNAR_NEW_YEAR', label: '農曆新年', order: 2, isDefault: false },
  { category: 'JUDICIAL_VACATION_TYPE', key: 'EASTER', label: '復活節', order: 3, isDefault: false },
  { category: 'JUDICIAL_VACATION_TYPE', key: 'SUMMER', label: '暑假', order: 4, isDefault: false },
  { category: 'JUDICIAL_VACATION_TYPE', key: 'ANNUAL', label: '年度假期', order: 5, isDefault: false },
  { category: 'JUDICIAL_VACATION_TYPE', key: 'SPECIAL', label: '特別假期', order: 6, isDefault: false },

  // 諮詢類型
  { category: 'CONSULTATION_TYPE', key: 'WALK_IN', label: '現場諮詢', order: 1, isDefault: true },
  { category: 'CONSULTATION_TYPE', key: 'PHONE', label: '電話諮詢', order: 2, isDefault: false },
  { category: 'CONSULTATION_TYPE', key: 'ONLINE', label: '線上諮詢', order: 3, isDefault: false },
  { category: 'CONSULTATION_TYPE', key: 'REFERRAL', label: '轉介諮詢', order: 4, isDefault: false },
  { category: 'CONSULTATION_TYPE', key: 'OTHER', label: '其他', order: 5, isDefault: false },

  // 諮詢狀態
  { category: 'CONSULTATION_STATUS', key: 'PENDING', label: '待處理', order: 1, isDefault: false },
  { category: 'CONSULTATION_STATUS', key: 'IN_PROGRESS', label: '進行中', order: 2, isDefault: false },
  { category: 'CONSULTATION_STATUS', key: 'COMPLETED', label: '已完成', order: 3, isDefault: false },
  { category: 'CONSULTATION_STATUS', key: 'FOLLOW_UP', label: '跟進中', order: 4, isDefault: false },
  { category: 'CONSULTATION_STATUS', key: 'CONVERTED', label: '已轉換', order: 5, isDefault: false },
  { category: 'CONSULTATION_STATUS', key: 'CLOSED', label: '已關閉', order: 6, isDefault: false },

  // 信件狀態
  { category: 'LETTER_STATUS', key: 'RECEIVED', label: '已收到', order: 1, isDefault: false },
  { category: 'LETTER_STATUS', key: 'PROCESSING', label: '處理中', order: 2, isDefault: false },
  { category: 'LETTER_STATUS', key: 'COMPLETED', label: '已完成', order: 3, isDefault: false },
  { category: 'LETTER_STATUS', key: 'ARCHIVED', label: '已歸檔', order: 4, isDefault: false },
  { category: 'LETTER_STATUS', key: 'URGENT', label: '緊急', order: 5, isDefault: false },

  // 信件優先級
  { category: 'LETTER_PRIORITY', key: 'LOW', label: '低', order: 1, isDefault: false },
  { category: 'LETTER_PRIORITY', key: 'NORMAL', label: '一般', order: 2, isDefault: true },
  { category: 'LETTER_PRIORITY', key: 'HIGH', label: '高', order: 3, isDefault: false },
  { category: 'LETTER_PRIORITY', key: 'URGENT', label: '緊急', order: 4, isDefault: false },

  // 聯繫類型
  { category: 'CONTACT_TYPE', key: 'MEETING', label: '會議', order: 1, isDefault: true },
  { category: 'CONTACT_TYPE', key: 'PHONE_CALL', label: '電話', order: 2, isDefault: false },
  { category: 'CONTACT_TYPE', key: 'EMAIL', label: '郵件', order: 3, isDefault: false },
  { category: 'CONTACT_TYPE', key: 'WEBSITE', label: '網站', order: 4, isDefault: false },
  { category: 'CONTACT_TYPE', key: 'SOCIAL_MEDIA', label: '社交媒體', order: 5, isDefault: false },
  { category: 'CONTACT_TYPE', key: 'OTHER', label: '其他', order: 6, isDefault: false },

  // 聯繫方式
  { category: 'CONTACT_METHOD', key: 'IN_PERSON', label: '面對面', order: 1, isDefault: true },
  { category: 'CONTACT_METHOD', key: 'PHONE', label: '電話', order: 2, isDefault: false },
  { category: 'CONTACT_METHOD', key: 'VIDEO_CALL', label: '視訊通話', order: 3, isDefault: false },
  { category: 'CONTACT_METHOD', key: 'EMAIL', label: '郵件', order: 4, isDefault: false },
  { category: 'CONTACT_METHOD', key: 'MESSAGING', label: '即時訊息', order: 5, isDefault: false },
  { category: 'CONTACT_METHOD', key: 'OTHER', label: '其他', order: 6, isDefault: false },

  // 文檔類型
  { category: 'DOCUMENT_TYPE', key: 'LEGAL_DOCUMENT', label: '法律文書', order: 1, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'CONTRACT', label: '合約模板', order: 2, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'LITIGATION_DOC', label: '訴訟文書', order: 3, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'LEGAL_OPINION', label: '法律意見書', order: 4, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'CASE_ANALYSIS', label: '案例分析', order: 5, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'PROCEDURE_GUIDE', label: '程序指南', order: 6, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'RISK_ANALYSIS', label: '風險分析', order: 7, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'BEST_PRACTICE', label: '最佳實踐', order: 8, isDefault: false },
  { category: 'DOCUMENT_TYPE', key: 'OTHER', label: '其他', order: 9, isDefault: false },

  // 模板類型
  { category: 'TEMPLATE_TYPE', key: 'CONTRACT_TEMPLATE', label: '合約模板', order: 1, isDefault: false },
  { category: 'TEMPLATE_TYPE', key: 'LEGAL_LETTER', label: '法律信函', order: 2, isDefault: false },
  { category: 'TEMPLATE_TYPE', key: 'COURT_DOCUMENT', label: '法院文書', order: 3, isDefault: false },
  { category: 'TEMPLATE_TYPE', key: 'CLIENT_AGREEMENT', label: '客戶協議', order: 4, isDefault: false },
  { category: 'TEMPLATE_TYPE', key: 'PROCEDURE_FORM', label: '程序表格', order: 5, isDefault: false },
  { category: 'TEMPLATE_TYPE', key: 'OTHER', label: '其他', order: 6, isDefault: false },

  // 搜索類型
  { category: 'SEARCH_TYPE', key: 'DOCUMENT', label: '文檔搜索', order: 1, isDefault: false },
  { category: 'SEARCH_TYPE', key: 'TEMPLATE', label: '模板搜索', order: 2, isDefault: false },
  { category: 'SEARCH_TYPE', key: 'CASE', label: '案例搜索', order: 3, isDefault: false },
  { category: 'SEARCH_TYPE', key: 'TAG', label: '標籤搜索', order: 4, isDefault: false },
  { category: 'SEARCH_TYPE', key: 'FULL_TEXT', label: '全文搜索', order: 5, isDefault: false },

  // 使用動作
  { category: 'USAGE_ACTION', key: 'VIEW', label: '查看', order: 1, isDefault: false },
  { category: 'USAGE_ACTION', key: 'DOWNLOAD', label: '下載', order: 2, isDefault: false },
  { category: 'USAGE_ACTION', key: 'EDIT', label: '編輯', order: 3, isDefault: false },
  { category: 'USAGE_ACTION', key: 'COPY', label: '複製', order: 4, isDefault: false },
  { category: 'USAGE_ACTION', key: 'SHARE', label: '分享', order: 5, isDefault: false },
  { category: 'USAGE_ACTION', key: 'PRINT', label: '打印', order: 6, isDefault: false }
];

async function initializeSystemConfigs() {
  try {
    console.log('開始初始化系統配置...');
    
    for (const config of systemConfigs) {
      const existingConfig = await prisma.systemConfig.findUnique({
        where: {
          category_key: {
            category: config.category,
            key: config.key
          }
        }
      });

      if (!existingConfig) {
        await prisma.systemConfig.create({
          data: {
            ...config,
            isSystem: true,
            createdById: null // 系統初始化
          }
        });
        console.log(`✅ 創建配置: ${config.category} - ${config.key}`);
      } else {
        console.log(`⏭️ 配置已存在: ${config.category} - ${config.key}`);
      }
    }
    
    console.log('✅ 系統配置初始化完成！');
  } catch (error) {
    console.error('❌ 系統配置初始化失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

initializeSystemConfigs();
