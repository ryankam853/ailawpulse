import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { createError, ErrorCode } from './errorHandler';

// 通用驗證規則
export const validationRules = {
  username: z.string()
    .min(3, '用戶名至少3個字符')
    .max(20, '用戶名最多20個字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用戶名只能包含字母、數字和下劃線'),
  
  email: z.string()
    .email('無效的郵箱格式')
    .max(255, '郵箱長度不能超過255個字符')
    .nullable()
    .optional(),
  
  password: z.string()
    .min(6, '密碼至少6個字符')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, '密碼必須包含大小寫字母和數字'),
  
  name: z.string()
    .min(1, '姓名不能為空')
    .max(100, '姓名長度不能超過100個字符'),
  
  idNumber: z.string()
    .regex(/^[a-zA-Z0-9]{8,12}$/, '身份證號必須是8-12位字母或數字')
    .nullable()
    .optional(),
  
  phone: z.string()
    .min(8, '電話號碼至少需要8位字符')
    .max(20, '電話號碼不能超過20位字符')
    .regex(/^[0-9+\-\s()]+$/, '電話號碼只能包含數字、+、-、空格和括號')
    .refine((val) => {
      // 檢查是否包含至少一個數字
      return /[0-9]/.test(val);
    }, '電話號碼必須包含至少一個數字')
    .refine((val) => {
      // 檢查數字部分是否足夠
      const digits = val.replace(/[^0-9]/g, '');
      return digits.length >= 8;
    }, '電話號碼的數字部分至少需要8位')
    .nullable()
    .optional(),
  
  address: z.string()
    .max(500, '地址長度不能超過500個字符')
    .nullable()
    .optional(),
  
  caseName: z.string()
    .min(1, '案件名稱不能為空')
    .max(200, '案件名稱長度不能超過200個字符'),
  
  caseNumber: z.string()
    .regex(/^[A-Z0-9-]{5,20}$/, '案件編號格式無效'),
  
  fileNumber: z.string()
    .max(100, '文件編號長度不能超過100個字符')
    .optional(),
  
  description: z.string()
    .max(1000, '描述長度不能超過1000個字符')
    .optional(),
  
  amount: z.number()
    .positive('金額必須為正數')
    .multipleOf(0.01, '金額最多支持2位小數'),
  
  uuid: z.string()
    .uuid('無效的UUID格式'),
  
  pagination: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().min(1).max(100).default(10)
  }),
  
  search: z.string()
    .max(100, '搜索關鍵字長度不能超過100個字符')
    .optional()
};

// 通用ID和查詢參數驗證
export const commonValidationSchemas = {
  // ID參數驗證
  idParam: z.object({
    id: validationRules.uuid
  }),

  // 查詢參數驗證
  listQuery: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().min(1).max(100).default(10),
    search: z.string().max(100).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional()
  }),

  // 財務查詢參數
  financialQuery: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().min(1).max(100).default(10),
    search: z.string().max(100).optional(),
    type: z.enum(['INCOME', 'EXPENSE', 'COMMISSION']).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    lawyerId: validationRules.uuid.optional(),
    clientId: validationRules.uuid.optional(),
    caseId: validationRules.uuid.optional()
  })
};

// 客戶相關驗證 Schema
export const clientValidationSchemas = {
  create: z.object({
    name: validationRules.name,
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    address: validationRules.address,
    email: validationRules.email,
    phone: validationRules.phone,
    bankAccount: z.string().max(50, '銀行帳號不能超過50個字符').optional(),
    wechatId: z.string().max(50, '微信號不能超過50個字符').optional(),
    idNumber: validationRules.idNumber.refine(val => val && val.length > 0, {
      message: '身份證號為必填'
    }),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '出生日期格式必須為 YYYY-MM-DD'),
    source: z.string().max(100, '客戶來源不能超過100個字符')
  }),

  update: z.object({
    name: validationRules.name.optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    address: validationRules.address,
    email: validationRules.email,
    phone: validationRules.phone,
    bankAccount: z.string().max(50).optional(),
    wechatId: z.string().max(50).optional(),
    idNumber: validationRules.idNumber,
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '出生日期格式必須為 YYYY-MM-DD').nullable().optional(),
    source: z.string().max(100).optional()
  })
};

// 案件相關驗證 Schema
export const caseValidationSchemas = {
  create: z.object({
    name: validationRules.caseName,
    fileNumber: z.string().min(1, '文件編號不能為空').max(100),
    status: z.enum(['ACTIVE', 'COMPLETED', 'SUSPENDED', 'CANCELLED']),
    type: z.enum(['CIVIL', 'CRIMINAL', 'COMMERCIAL', 'ADMINISTRATIVE', 'OTHER']),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    source: z.string().max(100, '案件來源不能超過100個字符'),
    intermediaryId: validationRules.uuid.optional(),
    description: validationRules.description,
    startDate: z.string().datetime(),
    expectedEndDate: z.string().datetime().optional(),
    lawyerId: validationRules.uuid,
    clientId: validationRules.uuid,
    opposingParty: z.string().max(200, '對方當事人不能超過200個字符').optional(),
    court: z.string().max(200, '法院名稱不能超過200個字符').optional(),
    judge: z.string().max(100, '法官名稱不能超過100個字符').optional(),
    totalFee: validationRules.amount.optional(),
    paidAmount: validationRules.amount.optional()
  }),

  update: z.object({
    name: validationRules.caseName.optional(),
    status: z.enum(['ACTIVE', 'COMPLETED', 'SUSPENDED', 'CANCELLED']).optional(),
    type: z.enum(['CIVIL', 'CRIMINAL', 'COMMERCIAL', 'ADMINISTRATIVE', 'OTHER']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    description: validationRules.description,
    expectedEndDate: z.string().datetime().optional(),
    opposingParty: z.string().max(200).optional(),
    court: z.string().max(200).optional(),
    judge: z.string().max(100).optional(),
    totalFee: validationRules.amount.optional(),
    paidAmount: validationRules.amount.optional()
  })
};

// 用戶相關驗證 Schema
export const userValidationSchemas = {
  create: z.object({
    username: validationRules.username,
    password: validationRules.password,
    name: validationRules.name,
    email: validationRules.email,
    role: z.enum(['ADMIN', 'LAWYER', 'STAFF']),
    isLawyer: z.boolean().default(false),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '出生日期格式必須為 YYYY-MM-DD').nullable().optional(),
    contactAddress: validationRules.address,
    phoneNumbers: z.array(validationRules.phone).optional(),
    idNumber: validationRules.idNumber,
    idType: z.string().nullable().optional()
  }),

  update: z.object({
    name: validationRules.name.optional(),
    email: validationRules.email,
    role: z.enum(['ADMIN', 'LAWYER', 'STAFF']).optional(),
    isLawyer: z.boolean().optional(),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '出生日期格式必須為 YYYY-MM-DD').nullable().optional(),
    contactAddress: validationRules.address,
    phoneNumbers: z.array(validationRules.phone).optional(),
    idNumber: validationRules.idNumber,
    idType: z.string().nullable().optional()
  }),

  updatePassword: z.object({
    currentPassword: z.string().min(1, '當前密碼不能為空'),
    newPassword: validationRules.password
  })
};

// 通用驗證中間件
export const validateRequest = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync(req.body);
      req.body = cleanData(validatedData);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            code: ErrorCode.VALIDATION_ERROR,
            message: '輸入驗證失敗',
            details: {
              fields: error.issues.map((e: any) => ({
                field: e.path.join('.'),
                message: e.message,
                code: e.code
              }))
            },
            timestamp: new Date().toISOString()
          }
        });
      }
      next(error);
    }
  };
};

// 參數驗證中間件
export const validateParams = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync(req.params);
      req.params = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            code: ErrorCode.VALIDATION_ERROR,
            message: '參數格式錯誤',
            details: {
              fields: error.issues.map((e: any) => ({
                field: e.path.join('.'),
                message: e.message,
                code: e.code
              }))
            },
            timestamp: new Date().toISOString()
          }
        });
      }
      next(error);
    }
  };
};

// 查詢參數驗證中間件
export const validateQuery = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync(req.query);
      req.query = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            code: ErrorCode.VALIDATION_ERROR,
            message: '查詢參數錯誤',
            details: {
              fields: error.issues.map((e: any) => ({
                field: e.path.join('.'),
                message: e.message,
                code: e.code
              }))
            },
            timestamp: new Date().toISOString()
          }
        });
      }
      next(error);
    }
  };
};

// 增強的數據清理和安全過濾函數
function cleanData(data: any): any {
  if (typeof data === 'string') {
    // 基本清理
    let cleaned = data.trim();
    
    // SQL 注入防護
    cleaned = cleaned.replace(/[';"\\]/g, '');
    
    // XSS 防護
    cleaned = cleaned.replace(/<[^>]*>/g, '');
    
    // 移除危險字符
    cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
    
    return cleaned;
  }
  
  if (Array.isArray(data)) {
    return data.map(cleanData);
  }
  
  if (data !== null && typeof data === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && value !== null) {
        cleaned[key] = cleanData(value);
      }
    }
    return cleaned;
  }
  
  return data;
}

// 財務管理相關驗證 Schema
export const financialValidationSchemas = {
  create: z.object({
    type: z.enum(['INCOME', 'EXPENSE', 'COMMISSION'], {
      message: '類型必須為收入、支出或佣金'
    }),
    amount: validationRules.amount.refine(val => val > 0, {
      message: '金額必須大於0'
    }),
    description: z.string()
      .min(1, '描述不能為空')
      .max(500, '描述不能超過500個字符'),
    date: z.string()
      .datetime('日期格式不正確')
      .refine(date => new Date(date) <= new Date(), {
        message: '日期不能大於當前日期'
      }),
    lawyerId: validationRules.uuid.optional(),
    clientId: validationRules.uuid.optional(),
    caseId: validationRules.uuid.optional(),
    intermediaryId: validationRules.uuid.optional(),
    commissionAmount: validationRules.amount.optional(),
    commissionRate: z.number()
      .min(0, '佣金率不能為負數')
      .max(100, '佣金率不能超過100%')
      .optional(),
    isFromReserve: z.boolean().default(false),
    reserveId: validationRules.uuid.optional(),
    isCommission: z.boolean().default(false),
    hasInstallments: z.boolean().default(false)
  }),

  update: z.object({
    type: z.enum(['INCOME', 'EXPENSE', 'COMMISSION']).optional(),
    amount: validationRules.amount.refine(val => val > 0, {
      message: '金額必須大於0'
    }).optional(),
    description: z.string()
      .min(1, '描述不能為空')
      .max(500, '描述不能超過500個字符')
      .optional(),
    date: z.string().datetime().optional(),
    lawyerId: validationRules.uuid.optional(),
    clientId: validationRules.uuid.optional(),
    caseId: validationRules.uuid.optional(),
    intermediaryId: validationRules.uuid.optional(),
    commissionAmount: validationRules.amount.optional(),
    commissionRate: z.number().min(0).max(100).optional(),
    isFromReserve: z.boolean().optional(),
    reserveId: validationRules.uuid.optional(),
    isCommission: z.boolean().optional(),
    hasInstallments: z.boolean().optional()
  })
};

// 任務管理相關驗證 Schema  
export const taskValidationSchemas = {
  create: z.object({
    title: z.string()
      .min(1, '任務標題不能為空')
      .max(200, '任務標題不能超過200個字符'),
    description: validationRules.description,
    dueDate: z.string().datetime('截止日期格式不正確'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'], {
      message: '優先級必須為低、中等、高或緊急'
    }).default('MEDIUM'),
    status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED'], {
      message: '狀態必須為待處理、進行中或已完成'
    }).default('PENDING'),
    assignedToId: validationRules.uuid,
    caseId: validationRules.uuid.optional()
  }),

  update: z.object({
    title: z.string().min(1).max(200).optional(),
    description: validationRules.description,
    dueDate: z.string().datetime().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
    assignedToId: validationRules.uuid.optional(),
    caseId: validationRules.uuid.optional()
  })
};

// 文檔管理相關驗證 Schema
export const documentValidationSchemas = {
  create: z.object({
    title: z.string()
      .min(1, '文檔標題不能為空')
      .max(200, '文檔標題不能超過200個字符'),
    description: validationRules.description,
    type: z.enum(['GENERAL', 'CONTRACT', 'EVIDENCE', 'REPORT', 'OTHER'], {
      message: '文檔類型必須為一般、合同、證據、報告或其他'
    }).default('GENERAL'),
    caseId: validationRules.uuid.optional(),
    clientId: validationRules.uuid.optional(),
    tags: z.array(z.string().max(50, '標籤不能超過50個字符')).optional(),
    isPublic: z.boolean().default(false),
    version: z.string().max(20, '版本號不能超過20個字符').optional()
  }),

  update: z.object({
    title: z.string().min(1).max(200).optional(),
    description: validationRules.description,
    type: z.enum(['GENERAL', 'CONTRACT', 'EVIDENCE', 'REPORT', 'OTHER']).optional(),
    caseId: validationRules.uuid.optional(),
    clientId: validationRules.uuid.optional(),
    tags: z.array(z.string().max(50)).optional(),
    isPublic: z.boolean().optional(),
    version: z.string().max(20).optional()
  })
};

// 會議管理相關驗證 Schema
export const meetingValidationSchemas = {
  create: z.object({
    title: z.string()
      .min(1, '會議標題不能為空')
      .max(200, '會議標題不能超過200個字符'),
    description: validationRules.description,
    meetingDate: z.string().datetime('會議日期格式不正確'),
    duration: z.number()
      .int('會議時長必須為整數')
      .positive('會議時長必須為正數')
      .max(480, '會議時長不能超過8小時'),
    type: z.string().max(50, '會議類型不能超過50個字符'),
    caseId: validationRules.uuid,
    createdById: validationRules.uuid,
    participants: z.array(validationRules.uuid).optional()
  }),

  update: z.object({
    title: z.string().min(1).max(200).optional(),
    description: validationRules.description,
    meetingDate: z.string().datetime().optional(),
    duration: z.number().int().positive().max(480).optional(),
    type: z.string().max(50).optional(),
    caseId: validationRules.uuid.optional(),
    participants: z.array(validationRules.uuid).optional()
  })
};

// 系統配置相關驗證 Schema
export const systemConfigValidationSchemas = {
  create: z.object({
    category: z.string()
      .min(1, '配置類別不能為空')
      .max(100, '配置類別不能超過100個字符'),
    key: z.string()
      .min(1, '配置鍵不能為空')
      .max(200, '配置鍵不能超過200個字符')
      .regex(/^[a-zA-Z0-9_.-]+$/, '配置鍵只能包含字母、數字、底線、點和連接號'),
    value: z.string().max(1000, '配置值不能超過1000個字符'),
    description: z.string()
      .max(500, '配置描述不能超過500個字符')
      .optional(),
    type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'JSON'], {
      message: '配置類型必須為字串、數字、布爾或JSON'
    }).default('STRING'),
    isPublic: z.boolean().default(false),
    order: z.number().int().nonnegative('排序不能為負數').optional()
  }),

  update: z.object({
    value: z.string().max(1000).optional(),
    description: z.string().max(500).optional(),
    type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'JSON']).optional(),
    isPublic: z.boolean().optional(),
    order: z.number().int().nonnegative().optional()
  }),

  bulkCreate: z.object({
    configs: z.array(z.object({
      category: z.string().min(1).max(100),
      key: z.string().min(1).max(200).regex(/^[a-zA-Z0-9_.-]+$/),
      value: z.string().max(1000),
      description: z.string().max(500).optional(),
      type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'JSON']).default('STRING'),
      isPublic: z.boolean().default(false),
      order: z.number().int().nonnegative().optional()
    })).min(1, '至少需要一個配置項目')
  })
};

// 工作記錄相關驗證 Schema
export const workLogValidationSchemas = {
  create: z.object({
    title: z.string()
      .min(1, '工作記錄標題不能為空')
      .max(200, '工作記錄標題不能超過200個字符'),
    content: z.string()
      .min(1, '工作內容不能為空')
      .max(2000, '工作內容不能超過2000個字符'),
    workDate: z.string().datetime('工作日期格式不正確'),
    duration: z.number()
      .positive('工作時長必須為正數')
      .max(24, '工作時長不能超過24小時'),
    type: z.string().max(50, '工作類型不能超過50個字符').optional(),
    billableHours: z.number().nonnegative('計費時數不能為負數').optional()
  }),

  update: z.object({
    title: z.string().min(1).max(200).optional(),
    content: z.string().min(1).max(2000).optional(),
    workDate: z.string().datetime().optional(),
    duration: z.number().positive().max(24).optional(),
    type: z.string().max(50).optional(),
    billableHours: z.number().nonnegative().optional()
  })
};

// 日程管理相關驗證 Schema
export const scheduleValidationSchemas = {
  create: z.object({
    title: z.string()
      .min(1, '日程標題不能為空')
      .max(200, '日程標題不能超過200個字符'),
    description: validationRules.description,
    startTime: z.string().datetime('開始時間格式不正確'),
    endTime: z.string().datetime('結束時間格式不正確'),
    type: z.enum(['MEETING', 'COURT', 'APPOINTMENT', 'REMINDER', 'OTHER'], {
      message: '日程類型必須為會議、出庭、約會、提醒或其他'
    }).default('OTHER'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
    location: z.string().max(200, '地點不能超過200個字符').optional(),
    attendees: z.array(validationRules.uuid).optional(),
    isAllDay: z.boolean().default(false),
    reminder: z.number().int().nonnegative('提醒時間不能為負數').optional(),
    caseId: validationRules.uuid.optional()
  }),

  update: z.object({
    title: z.string().min(1).max(200).optional(),
    description: validationRules.description,
    startTime: z.string().datetime().optional(),
    endTime: z.string().datetime().optional(),
    type: z.enum(['MEETING', 'COURT', 'APPOINTMENT', 'REMINDER', 'OTHER']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    location: z.string().max(200).optional(),
    attendees: z.array(validationRules.uuid).optional(),
    isAllDay: z.boolean().optional(),
    reminder: z.number().int().nonnegative().optional(),
    caseId: validationRules.uuid.optional()
  })
};

// 中介人管理相關驗證 Schema
export const intermediaryValidationSchemas = {
  create: z.object({
    name: validationRules.name,
    phone: validationRules.phone,
    email: validationRules.email,
    bankAccount: z.string().max(50, '銀行帳號不能超過50個字符').optional(),
    bankName: z.string().max(100, '銀行名稱不能超過100個字符').optional(),
    commissionRate: z.number()
      .min(0, '佣金率不能為負數')
      .max(100, '佣金率不能超過100%'),
    isActive: z.boolean().default(true),
    notes: z.string().max(1000, '備註不能超過1000個字符').optional()
  }),

  update: z.object({
    name: validationRules.name.optional(),
    phone: validationRules.phone,
    email: validationRules.email,
    bankAccount: z.string().max(50).optional(),
    bankName: z.string().max(100).optional(),
    commissionRate: z.number().min(0).max(100).optional(),
    isActive: z.boolean().optional(),
    notes: z.string().max(1000).optional()
  })
};

// 財務子模塊驗證 Schemas

// 月度資金管理相關驗證 Schema
export const monthlyFundValidationSchemas = {
  calculate: z.object({
    year: z.number()
      .int('年份必須為整數')
      .min(2020, '年份不能小於2020')
      .max(2050, '年份不能大於2050'),
    month: z.number()
      .int('月份必須為整數')
      .min(1, '月份必須在1-12之間')
      .max(12, '月份必須在1-12之間'),
    rentPaid: z.boolean().default(false),
    notes: z.string().max(500, '備註不能超過500個字符').optional()
  }),
  
  approve: z.object({
    approved: z.boolean(),
    approverNotes: z.string().max(500, '審核備註不能超過500個字符').optional()
  })
};

// 備用金管理相關驗證 Schema
export const reserveValidationSchemas = {
  create: z.object({
    amount: validationRules.amount.refine(val => val > 0, {
      message: '備用金金額必須大於0'
    }),
    description: z.string()
      .min(1, '備用金描述不能為空')
      .max(500, '備用金描述不能超過500個字符'),
    clientId: validationRules.uuid,
    caseId: validationRules.uuid.optional(),
    notes: z.string().max(1000, '備註不能超過1000個字符').optional()
  }),

  update: z.object({
    amount: validationRules.amount.refine(val => val > 0).optional(),
    description: z.string().min(1).max(500).optional(),
    notes: z.string().max(1000).optional()
  }),

  addToReserve: z.object({
    amount: validationRules.amount.refine(val => val > 0, {
      message: '存入金額必須大於0'
    }),
    description: z.string().max(500, '存入描述不能超過500個字符').optional()
  }),

  refund: z.object({
    amount: validationRules.amount.refine(val => val > 0, {
      message: '退還金額必須大於0'
    }),
    reason: z.string()
      .min(1, '退還原因不能為空')
      .max(500, '退還原因不能超過500個字符')
  }),

  merge: z.object({
    sourceReserveIds: z.array(validationRules.uuid)
      .min(2, '至少需要選擇兩個備用金')
      .max(10, '最多可合何10個備用金'),
    targetDescription: z.string().max(500, '合併後描述不能超過500個字符').optional()
  })
};

// 分期付款相關驗證 Schema
export const paymentInstallmentValidationSchemas = {
  createPlan: z.object({
    totalAmount: validationRules.amount.refine(val => val > 0, {
      message: '總金額必須大於0'
    }),
    installmentCount: z.number()
      .int('分期次數必須為整數')
      .min(2, '分期次數至少為2期')
      .max(60, '分期次數不能超過60期'),
    firstDueDate: z.string().datetime('第一期到期日期格式不正確'),
    intervalDays: z.number()
      .int('間隔天數必須為整數')
      .min(1, '間隔天數至少為1天')
      .max(365, '間隔天數不能超過365天')
      .default(30),
    description: z.string().max(500, '描述不能超過500個字符').optional()
  }),

  update: z.object({
    dueDate: z.string().datetime().optional(),
    amount: validationRules.amount.refine(val => val > 0).optional(),
    description: z.string().max(500).optional(),
    notes: z.string().max(1000, '備註不能超過1000個字符').optional()
  }),

  markPaid: z.object({
    paidAmount: validationRules.amount.refine(val => val > 0, {
      message: '實付金額必須大於0'
    }).optional(),
    paymentDate: z.string().datetime('付款日期格式不正確').optional(),
    paymentMethod: z.string().max(100, '付款方式不能超過100個字符').optional(),
    notes: z.string().max(500, '付款備註不能超過500個字符').optional()
  })
};

// 運營資金支出相關驗證 Schema
export const operationalFundExpenseValidationSchemas = {
  create: z.object({
    amount: validationRules.amount.refine(val => val > 0, {
      message: '支出金額必須大於0'
    }),
    description: z.string()
      .min(1, '支出描述不能為空')
      .max(500, '支出描述不能超過500個字符'),
    category: z.enum(['OFFICE_RENT', 'UTILITIES', 'OFFICE_SUPPLIES', 'PROFESSIONAL_SERVICES', 'INSURANCE', 'MAINTENANCE', 'OTHER'], {
      message: '支出類別必須為租金、水電、辦公用品、專業服務、保險、維護或其他'
    }),
    expenseDate: z.string().datetime('支出日期格式不正確'),
    monthlyFundId: validationRules.uuid.optional(),
    vendorName: z.string().max(200, '供應商名稱不能超過200個字符').optional(),
    receiptNumber: z.string().max(100, '發票編號不能超過100個字符').optional(),
    notes: z.string().max(1000, '備註不能超過1000個字符').optional()
  }),

  update: z.object({
    amount: validationRules.amount.refine(val => val > 0).optional(),
    description: z.string().min(1).max(500).optional(),
    category: z.enum(['OFFICE_RENT', 'UTILITIES', 'OFFICE_SUPPLIES', 'PROFESSIONAL_SERVICES', 'INSURANCE', 'MAINTENANCE', 'OTHER']).optional(),
    expenseDate: z.string().datetime().optional(),
    vendorName: z.string().max(200).optional(),
    receiptNumber: z.string().max(100).optional(),
    notes: z.string().max(1000).optional()
  }),

  approve: z.object({
    approved: z.boolean(),
    approverNotes: z.string().max(500, '審核備註不能超過500個字符').optional()
  })
};

// 其他模塊驗證 Schemas

// 澳門假期管理相關驗證 Schema
export const macauHolidayValidationSchemas = {
  create: z.object({
    name: z.string()
      .min(1, '假期名稱不能為空')
      .max(100, '假期名稱不能超過100個字符'),
    date: z.string().datetime('假期日期格式不正確'),
    year: z.number()
      .int('年份必須為整數')
      .min(2020, '年份不能小於2020')
      .max(2050, '年份不能大於2050'),
    isAnnual: z.boolean().default(true),
    description: z.string().max(500, '假期描述不能超過500個字符').optional()
  }),

  update: z.object({
    name: z.string().min(1).max(100).optional(),
    date: z.string().datetime().optional(),
    year: z.number().int().min(2020).max(2050).optional(),
    isAnnual: z.boolean().optional(),
    description: z.string().max(500).optional()
  }),

  copy: z.object({
    fromYear: z.number().int().min(2020).max(2050),
    toYear: z.number().int().min(2020).max(2050),
    overwrite: z.boolean().default(false)
  }),

  init: z.object({
    year: z.number().int().min(2020).max(2050),
    overwrite: z.boolean().default(false)
  })
};

// 司法假期管理相關驗證 Schema
export const judicialVacationValidationSchemas = {
  create: z.object({
    name: z.string()
      .min(1, '司法假期名稱不能為空')
      .max(100, '司法假期名稱不能超過100個字符'),
    startDate: z.string().datetime('開始日期格式不正確'),
    endDate: z.string().datetime('結束日期格式不正確'),
    year: z.number()
      .int('年份必須為整數')
      .min(2020, '年份不能小於2020')
      .max(2050, '年份不能大於2050'),
    description: z.string().max(500, '司法假期描述不能超過500個字符').optional()
  }).refine(data => new Date(data.startDate) <= new Date(data.endDate), {
    message: '開始日期不能晚於結束日期',
    path: ['endDate']
  }),

  update: z.object({
    name: z.string().min(1).max(100).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    year: z.number().int().min(2020).max(2050).optional(),
    description: z.string().max(500).optional()
  }).refine(data => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  }, {
    message: '開始日期不能晚於結束日期',
    path: ['endDate']
  }),

  copyFromYear: z.object({
    fromYear: z.number().int().min(2020).max(2050),
    toYear: z.number().int().min(2020).max(2050),
    overwrite: z.boolean().default(false)
  })
};

// 支出管理相關驗證 Schema
export const expenseValidationSchemas = {
  create: z.object({
    description: z.string()
      .min(1, '支出描述不能為空')
      .max(500, '支出描述不能超過500個字符'),
    amount: validationRules.amount.refine(val => val > 0, {
      message: '支出金額必須大於0'
    }),
    category: z.enum(['OFFICE_SUPPLIES', 'TRANSPORTATION', 'MEALS', 'ACCOMMODATION', 'PROFESSIONAL_SERVICES', 'UTILITIES', 'MAINTENANCE', 'OTHER'], {
      message: '支出類別必須為辦公用品、交通、餐食、住宿、專業服務、公用事業、維護或其他'
    }),
    expenseDate: z.string().datetime('支出日期格式不正確'),
    caseId: validationRules.uuid.optional(),
    vendor: z.string().max(200, '廠商名稱不能超過200個字符').optional(),
    receiptNumber: z.string().max(100, '收據編號不能超過100個字符').optional(),
    notes: z.string().max(1000, '備註不能超過1000個字符').optional(),
    reimbursable: z.boolean().default(false)
  }),

  update: z.object({
    description: z.string().min(1).max(500).optional(),
    amount: validationRules.amount.refine(val => val > 0).optional(),
    category: z.enum(['OFFICE_SUPPLIES', 'TRANSPORTATION', 'MEALS', 'ACCOMMODATION', 'PROFESSIONAL_SERVICES', 'UTILITIES', 'MAINTENANCE', 'OTHER']).optional(),
    expenseDate: z.string().datetime().optional(),
    caseId: validationRules.uuid.optional(),
    vendor: z.string().max(200).optional(),
    receiptNumber: z.string().max(100).optional(),
    notes: z.string().max(1000).optional(),
    reimbursable: z.boolean().optional()
  })
};

// 身份認證和系統模塊驗證 Schemas

// 身份認證相關驗證 Schema
export const authValidationSchemas = {
  login: z.object({
    username: z.string()
      .min(3, '用戶名不能少於3個字符')
      .max(50, '用戶名不能超過50個字符')
      .regex(/^[a-zA-Z0-9_@.-]+$/, '用戶名只能包含字母、數字、下底線、@、點和連接號'),
    password: z.string()
      .min(6, '密碼不能少於6個字符')
      .max(100, '密碼不能超過100個字符'),
    rememberMe: z.boolean().default(false).optional()
  })
};

// 系統健康檢查相關驗證 Schema (主要用於參數驗證)
export const healthValidationSchemas = {
  // 大部分健康檢查都是GET請求，不需要body驗證
  // 但可以為未來的query參數驗證預留空間
  query: z.object({
    detailed: z.boolean().optional(),
    includeMetrics: z.boolean().optional(),
    format: z.enum(['json', 'text']).default('json').optional()
  }).optional()
};

// 活動日誌管理相關驗證 Schema
export const activityLogValidationSchemas = {
  cleanup: z.object({
    daysOlderThan: z.number()
      .int('天數必須為整數')
      .min(1, '天數必須大於0')
      .max(365, '天數不能超過365天')
      .default(30),
    logLevel: z.enum(['ERROR', 'WARN', 'INFO', 'DEBUG', 'ALL'], {
      message: '日誌等級必須為ERROR、WARN、INFO、DEBUG或ALL'
    }).optional(),
    module: z.enum(['USER', 'CASE', 'CLIENT', 'FINANCIAL', 'DOCUMENT', 'SYSTEM_CONFIG', 'ALL'], {
      message: '模塊類別必須為有效的模塊名稱'
    }).optional()
  }).optional(),

  export: z.object({
    startDate: z.string().datetime('開始日期格式不正確').optional(),
    endDate: z.string().datetime('結束日期格式不正確').optional(),
    format: z.enum(['csv', 'json', 'xlsx']).default('csv').optional(),
    includeDetails: z.boolean().default(true).optional()
  }).optional().refine(data => {
    if (data && data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  }, {
    message: '開始日期不能晚於結束日期',
    path: ['endDate']
  })
};

// 敏感資料過濾函數(用於日誌)
export function sanitizeSensitiveData(data: any): any {
  if (typeof data === 'string') {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeSensitiveData(item));
  }
  
  if (data && typeof data === 'object') {
    const sanitized = { ...data };
    const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'privateKey'];
    
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    });
    
    return sanitized;
  }
  
  return data;
}

// 文件上傳驗證中間件
export const validateFileUpload = (allowedTypes: string[], maxSize: number) => {
  return (req: any, res: any, next: any) => {
    if (!req.file) {
      return next();
    }
    
    const file = req.file;
    
    // 檢查文件類型
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FILE_TYPE',
          message: `只能上傳以下類型的文件: ${allowedTypes.join(', ')}`,
          timestamp: new Date().toISOString()
        }
      });
    }
    
    // 檢查文件大小
    if (file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: `文件大小不能超過 ${Math.round(maxSize / 1024 / 1024)}MB`,
          timestamp: new Date().toISOString()
        }
      });
    }
    
    // 檢查文件名安全性
    const filename = file.originalname;
    if (!/^[a-zA-Z0-9._\u4e00-\u9fa5-]+$/.test(filename.replace(/\.[^.]+$/, ''))) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FILENAME',
          message: '文件名只能包含字母、數字、點、底線、連接號和中文',
          timestamp: new Date().toISOString()
        }
      });
    }
    
    next();
  };
};

// ==================== 部門驗證規則 ====================
export const departmentValidationSchemas = {
  // 創建部門
  create: z.object({
    body: z.object({
      name: z.string()
        .min(2, '部門名稱至少2個字符')
        .max(100, '部門名稱最多100個字符')
        .regex(/^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/, '部門名稱只能包含中文、英文、數字和空格'),
      code: z.string()
        .regex(/^[A-Z0-9_]{2,20}$/, '部門代碼格式不正確（2-20位大寫字母、數字或下劃線）')
        .optional(),
      description: z.string()
        .max(500, '描述長度不能超過500個字符')
        .optional(),
      parentId: validationRules.uuid.optional(),
      order: z.number().int().min(0).optional()
    })
  }),

  // 更新部門
  update: z.object({
    params: z.object({
      id: validationRules.uuid
    }),
    body: z.object({
      name: z.string()
        .min(2, '部門名稱至少2個字符')
        .max(100, '部門名稱最多100個字符')
        .regex(/^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/, '部門名稱只能包含中文、英文、數字和空格')
        .optional(),
      code: z.string()
        .regex(/^[A-Z0-9_]{2,20}$/, '部門代碼格式不正確（2-20位大寫字母、數字或下劃線）')
        .optional(),
      description: z.string()
        .max(500, '描述長度不能超過500個字符')
        .optional(),
      parentId: validationRules.uuid.nullable().optional(),
      order: z.number().int().min(0).optional(),
      isActive: z.boolean().optional()
    })
  }),

  // 移動部門
  move: z.object({
    params: z.object({
      id: validationRules.uuid
    }),
    body: z.object({
      newParentId: validationRules.uuid.nullable().optional(),
      newOrder: z.number().int().min(0).optional()
    })
  }),

  // 分配用戶到部門
  assignUser: z.object({
    body: z.object({
      userId: validationRules.uuid,
      departmentId: validationRules.uuid,
      role: z.string().max(50).optional(),
      isPrimary: z.boolean().optional()
    })
  }),

  // 批量分配用戶到部門
  batchAssignUsers: z.object({
    body: z.object({
      userIds: z.array(validationRules.uuid).min(1, '至少需要一個用戶ID'),
      departmentId: validationRules.uuid,
      role: z.string().max(50).optional(),
      isPrimary: z.boolean().optional()
    })
  }),

  // 設置部門負責人
  setManager: z.object({
    body: z.object({
      userId: validationRules.uuid,
      departmentId: validationRules.uuid,
      title: z.string().max(100).optional(),
      startDate: z.string().datetime().optional()
    })
  }),

  // 查詢參數
  query: z.object({
    query: z.object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().positive().min(1).max(100).default(50),
      search: z.string().max(100).optional(),
      parentId: z.string().optional(),
      isActive: z.enum(['true', 'false']).optional(),
      level: z.coerce.number().int().positive().optional()
    }).optional()
  })
};

// 導出常用的驗證中間件
export const validateUserCreate = validateRequest(userValidationSchemas.create);
export const validateUserUpdate = validateRequest(userValidationSchemas.update);
export const validateUserPasswordUpdate = validateRequest(userValidationSchemas.updatePassword);

// 部門驗證中間件
export const validateDepartmentCreate = validateRequest(departmentValidationSchemas.create);
export const validateDepartmentUpdate = validateRequest(departmentValidationSchemas.update);
export const validateDepartmentMove = validateRequest(departmentValidationSchemas.move);
export const validateAssignUser = validateRequest(departmentValidationSchemas.assignUser);
export const validateBatchAssignUsers = validateRequest(departmentValidationSchemas.batchAssignUsers);
export const validateSetManager = validateRequest(departmentValidationSchemas.setManager);
