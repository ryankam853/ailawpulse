import { useState, useCallback, useMemo } from 'react';

export type ValidationRule = 'required' | 'email' | 'url' | 'phone' | 'idCard' | 'minLength' | 'maxLength' | 'min' | 'max' | 'pattern' | 'custom';
export type ValidationStatus = 'idle' | 'validating' | 'valid' | 'invalid';

export interface ValidationField {
  key: string;
  label: string;
  rules: ValidationRuleConfig[];
  value: any;
  touched: boolean;
  dirty: boolean;
}

export interface ValidationRuleConfig {
  rule: ValidationRule;
  message?: string;
  value?: any;
  pattern?: RegExp;
  validator?: (value: any, formData?: any) => boolean | string | Promise<boolean | string>;
  async?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
  touched: Record<string, boolean>;
  dirty: Record<string, boolean>;
  isValidating: boolean;
}

export interface UseValidationOptions<T = any> {
  initialData?: T;
  rules?: Record<string, ValidationRuleConfig[]>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
  debounceMs?: number;
  onValidationChange?: (result: ValidationResult) => void;
  onFieldValidationChange?: (field: string, isValid: boolean, errors: string[]) => void;
}

export interface UseValidationReturn<T = any> {
  // 狀態
  formData: T;
  validationResult: ValidationResult;
  isValidating: boolean;
  isValid: boolean;
  
  // 表單操作
  setFieldValue: (field: string, value: any) => void;
  setFieldTouched: (field: string, touched?: boolean) => void;
  setFieldDirty: (field: string, dirty?: boolean) => void;
  setFormData: (data: T) => void;
  resetForm: () => void;
  
  // 驗證方法
  validateField: (field: string) => Promise<boolean>;
  validateForm: () => Promise<boolean>;
  validateAllFields: () => Promise<boolean>;
  
  // 錯誤處理
  getFieldErrors: (field: string) => string[];
  getFieldWarnings: (field: string) => string[];
  hasFieldError: (field: string) => boolean;
  hasFieldWarning: (field: string) => boolean;
  clearFieldErrors: (field: string) => void;
  clearAllErrors: () => void;
  
  // 工具方法
  addValidationRule: (field: string, rule: ValidationRuleConfig) => void;
  removeValidationRule: (field: string, ruleIndex: number) => void;
  updateValidationRule: (field: string, ruleIndex: number, updates: Partial<ValidationRuleConfig>) => void;
  getFieldValidationStatus: (field: string) => ValidationStatus;
  isFieldValid: (field: string) => boolean;
  isFieldTouched: (field: string) => boolean;
  isFieldDirty: (field: string) => boolean;
}

// 預設驗證規則
const defaultValidators: Record<ValidationRule, (value: any, ruleValue?: any) => boolean | string> = {
  required: (value) => {
    if (value === null || value === undefined) return '此字段為必填項';
    if (typeof value === 'string' && value.trim() === '') return '此字段為必填項';
    if (Array.isArray(value) && value.length === 0) return '此字段為必填項';
    return true;
  },
  
  email: (value) => {
    if (!value) return true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) || '請輸入有效的電子郵件地址';
  },
  
  url: (value) => {
    if (!value) return true;
    try {
      new URL(value);
      return true;
    } catch {
      return '請輸入有效的 URL 地址';
    }
  },
  
  phone: (value) => {
    if (!value) return true;
    const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(value.replace(/[\s\-()]/g, '')) || '請輸入有效的電話號碼';
  },
  
  idCard: (value) => {
    if (!value) return true;
    const idCardRegex = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
    return idCardRegex.test(value) || '請輸入有效的身份證號碼';
  },
  
  minLength: (value, minLength) => {
    if (!value) return true;
    const length = typeof value === 'string' ? value.length : String(value).length;
    return length >= minLength || `最少需要 ${minLength} 個字符`;
  },
  
  maxLength: (value, maxLength) => {
    if (!value) return true;
    const length = typeof value === 'string' ? value.length : String(value).length;
    return length <= maxLength || `最多允許 ${maxLength} 個字符`;
  },
  
  min: (value, min) => {
    if (!value) return true;
    const numValue = Number(value);
    return !isNaN(numValue) && numValue >= min || `最小值為 ${min}`;
  },
  
  max: (value, max) => {
    if (!value) return true;
    const numValue = Number(value);
    return !isNaN(numValue) && numValue <= max || `最大值為 ${max}`;
  },
  
  pattern: (value, pattern) => {
    if (!value || !pattern) return true;
    return pattern.test(value) || '格式不正確';
  },
  
  custom: (value) => {
    // 自定義驗證器需要外部提供
    return true;
  }
};

export function useValidation<T = any>(options: UseValidationOptions<T> = {}): UseValidationReturn<T> {
  const {
    initialData = {} as T,
    rules = {},
    validateOnChange = true,
    validateOnBlur = true,
    validateOnSubmit = true,
    debounceMs = 300,
    onValidationChange,
    onFieldValidationChange
  } = options;

  const [formData, setFormDataState] = useState<T>(initialData);
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    isValid: true,
    errors: {},
    warnings: {},
    touched: {},
    dirty: {},
    isValidating: false
  });
  const [isValidating, setIsValidating] = useState(false);

  // 驗證單個字段
  const validateField = useCallback(async (field: string): Promise<boolean> => {
    const fieldRules = rules[field];
    if (!fieldRules || fieldRules.length === 0) {
      return true;
    }

    const value = (formData as any)[field];
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const ruleConfig of fieldRules) {
      const { rule, message, value: ruleValue, pattern, validator, async } = ruleConfig;
      
      try {
        let validationResult: boolean | string;
        
        if (validator) {
          // 自定義驗證器
          if (async) {
            validationResult = await validator(value, formData);
          } else {
            validationResult = validator(value, formData) as boolean | string;
          }
        } else if (rule === 'pattern' && pattern) {
          // 正則表達式驗證
          validationResult = defaultValidators.pattern(value, pattern);
        } else if (rule === 'custom') {
          // 自定義驗證
          validationResult = true;
        } else {
          // 使用預設驗證器
          const validatorFn = defaultValidators[rule];
          if (validatorFn) {
            validationResult = validatorFn(value, ruleValue);
          } else {
            validationResult = true;
          }
        }
        
        if (validationResult !== true) {
          const errorMessage = message || (typeof validationResult === 'string' ? validationResult : `${field} 驗證失敗`);
          errors.push(errorMessage);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : `${field} 驗證失敗`;
        errors.push(errorMessage);
      }
    }

    // 更新驗證結果
    const newErrors = { ...validationResult.errors };
    const newWarnings = { ...validationResult.warnings };
    
    if (errors.length > 0) {
      newErrors[field] = errors;
      delete newWarnings[field];
    } else {
      delete newErrors[field];
      if (warnings.length > 0) {
        newWarnings[field] = warnings;
      }
    }

    const newValidationResult = {
      ...validationResult,
      errors: newErrors,
      warnings: newWarnings,
      isValid: Object.keys(newErrors).length === 0
    };

    setValidationResult(newValidationResult);
    onFieldValidationChange?.(field, errors.length === 0, errors);
    onValidationChange?.(newValidationResult);

    return errors.length === 0;
  }, [formData, rules, validationResult, onFieldValidationChange, onValidationChange]);

  // 驗證整個表單
  const validateForm = useCallback(async (): Promise<boolean> => {
    setIsValidating(true);
    
    try {
      const fields = Object.keys(rules);
      const validationPromises = fields.map(field => validateField(field));
      const results = await Promise.all(validationPromises);
      
      const isValid = results.every(result => result);
      return isValid;
    } finally {
      setIsValidating(false);
    }
  }, [rules, validateField]);

  // 驗證所有字段
  const validateAllFields = useCallback(async (): Promise<boolean> => {
    return validateForm();
  }, [validateForm]);

  // 設置字段值
  const setFieldValue = useCallback((field: string, value: any) => {
    const newFormData = { ...formData, [field]: value };
    setFormDataState(newFormData);
    
    // 標記字段為已修改
    const newDirty = { ...validationResult.dirty, [field]: true };
    setValidationResult(prev => ({ ...prev, dirty: newDirty }));
    
    // 如果啟用即時驗證，則驗證字段
    if (validateOnChange) {
      // 使用防抖驗證
      setTimeout(() => validateField(field), debounceMs);
    }
  }, [formData, validationResult.dirty, validateOnChange, debounceMs, validateField]);

  // 設置字段觸摸狀態
  const setFieldTouched = useCallback((field: string, touched = true) => {
    const newTouched = { ...validationResult.touched, [field]: touched };
    setValidationResult(prev => ({ ...prev, touched: newTouched }));
    
    // 如果啟用失焦驗證，則驗證字段
    if (validateOnBlur && touched) {
      validateField(field);
    }
  }, [validationResult.touched, validateOnBlur, validateField]);

  // 設置字段修改狀態
  const setFieldDirty = useCallback((field: string, dirty = true) => {
    const newDirty = { ...validationResult.dirty, [field]: dirty };
    setValidationResult(prev => ({ ...prev, dirty: newDirty }));
  }, [validationResult.dirty]);

  // 設置整個表單數據
  const setFormData = useCallback((data: T) => {
    setFormDataState(data);
  }, []);

  // 重置表單
  const resetForm = useCallback(() => {
    setFormDataState(initialData);
    setValidationResult({
      isValid: true,
      errors: {},
      warnings: {},
      touched: {},
      dirty: {},
      isValidating: false
    });
  }, [initialData]);

  // 獲取字段錯誤
  const getFieldErrors = useCallback((field: string): string[] => {
    return validationResult.errors[field] || [];
  }, [validationResult.errors]);

  // 獲取字段警告
  const getFieldWarnings = useCallback((field: string): string[] => {
    return validationResult.warnings[field] || [];
  }, [validationResult.warnings]);

  // 檢查字段是否有錯誤
  const hasFieldError = useCallback((field: string): boolean => {
    return getFieldErrors(field).length > 0;
  }, [getFieldErrors]);

  // 檢查字段是否有警告
  const hasFieldWarning = useCallback((field: string): boolean => {
    return getFieldWarnings(field).length > 0;
  }, [getFieldWarnings]);

  // 清除字段錯誤
  const clearFieldErrors = useCallback((field: string) => {
    const newErrors = { ...validationResult.errors };
    delete newErrors[field];
    
    const newValidationResult = {
      ...validationResult,
      errors: newErrors,
      isValid: Object.keys(newErrors).length === 0
    };
    
    setValidationResult(newValidationResult);
    onValidationChange?.(newValidationResult);
  }, [validationResult, onValidationChange]);

  // 清除所有錯誤
  const clearAllErrors = useCallback(() => {
    const newValidationResult = {
      ...validationResult,
      errors: {},
      warnings: {},
      isValid: true
    };
    
    setValidationResult(newValidationResult);
    onValidationChange?.(newValidationResult);
  }, [validationResult, onValidationChange]);

  // 添加驗證規則
  const addValidationRule = useCallback((field: string, rule: ValidationRuleConfig) => {
    // 這裡可以實現規則添加邏輯
    console.log('添加驗證規則:', field, rule);
  }, []);

  // 移除驗證規則
  const removeValidationRule = useCallback((field: string, ruleIndex: number) => {
    // 這裡可以實現規則移除邏輯
    console.log('移除驗證規則:', field, ruleIndex);
  }, []);

  // 更新驗證規則
  const updateValidationRule = useCallback((field: string, ruleIndex: number, updates: Partial<ValidationRuleConfig>) => {
    // 這裡可以實現規則更新邏輯
    console.log('更新驗證規則:', field, ruleIndex, updates);
  }, []);

  // 獲取字段驗證狀態
  const getFieldValidationStatus = useCallback((field: string): ValidationStatus => {
    if (isValidating) return 'validating';
    if (hasFieldError(field)) return 'invalid';
    if (validationResult.touched[field]) return 'valid';
    return 'idle';
  }, [isValidating, hasFieldError, validationResult.touched]);

  // 檢查字段是否有效
  const isFieldValid = useCallback((field: string): boolean => {
    return !hasFieldError(field);
  }, [hasFieldError]);

  // 檢查字段是否已觸摸
  const isFieldTouched = useCallback((field: string): boolean => {
    return validationResult.touched[field] || false;
  }, [validationResult.touched]);

  // 檢查字段是否已修改
  const isFieldDirty = useCallback((field: string): boolean => {
    return validationResult.dirty[field] || false;
  }, [validationResult.dirty]);

  // 計算整體驗證狀態
  const isValid = useMemo(() => {
    return validationResult.isValid && !isValidating;
  }, [validationResult.isValid, isValidating]);

  return {
    formData,
    validationResult,
    isValidating,
    isValid,
    setFieldValue,
    setFieldTouched,
    setFieldDirty,
    setFormData,
    resetForm,
    validateField,
    validateForm,
    validateAllFields,
    getFieldErrors,
    getFieldWarnings,
    hasFieldError,
    hasFieldWarning,
    clearFieldErrors,
    clearAllErrors,
    addValidationRule,
    removeValidationRule,
    updateValidationRule,
    getFieldValidationStatus,
    isFieldValid,
    isFieldTouched,
    isFieldDirty
  };
}

export default useValidation;
