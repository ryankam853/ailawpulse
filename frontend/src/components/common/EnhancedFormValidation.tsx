import React, { useState, useEffect, useCallback } from 'react';
import { Form, Input, Select, DatePicker, InputNumber, Switch, Typography, Space } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import styled, { keyframes, css } from 'styled-components';
import { theme } from '../../styles/theme';
import { useEnhancedResponsive } from './EnhancedResponsive';

const { Text } = Typography;

// 動畫效果
const shakeAnimation = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
`;

const successGlowAnimation = keyframes`
  0% { box-shadow: 0 0 5px rgba(82, 196, 26, 0.3); }
  50% { box-shadow: 0 0 20px rgba(82, 196, 26, 0.6); }
  100% { box-shadow: 0 0 5px rgba(82, 196, 26, 0.3); }
`;

const warningPulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// 驗證狀態樣式
const ValidationWrapper = styled.div<{
  status: 'success' | 'warning' | 'error' | 'validating' | 'default';
  hasError?: boolean;
  showAnimation?: boolean;
}>`
  position: relative;
  
  .ant-form-item-control-input {
    ${props => props.showAnimation && props.hasError && css`
      animation: ${shakeAnimation} 0.6s ease-in-out;
    `}
  }
  
  .ant-input,
  .ant-input-number,
  .ant-picker,
  .ant-select-selector {
    transition: all 0.3s ease;
    border-width: 2px;
    
    ${props => {
      switch (props.status) {
        case 'success':
          return css`
            border-color: ${theme.colors.success} !important;
            box-shadow: 0 0 0 2px rgba(82, 196, 26, 0.1) !important;
            animation: ${successGlowAnimation} 2s ease-in-out;
          `;
        case 'error':
          return css`
            border-color: ${theme.colors.error} !important;
            box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.1) !important;
          `;
        case 'warning':
          return css`
            border-color: #faad14 !important;
            box-shadow: 0 0 0 2px rgba(250, 173, 20, 0.1) !important;
            animation: ${warningPulseAnimation} 1s ease-in-out infinite;
          `;
        case 'validating':
          return css`
            border-color: ${theme.colors.primary} !important;
            box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1) !important;
          `;
        default:
          return css`
            border-color: #d9d9d9;
            &:hover {
              border-color: ${theme.colors.primary};
            }
          `;
      }
    }}
  }
`;

// 實時反饋消息
const RealtimeFeedback = styled.div<{ 
  type: 'success' | 'warning' | 'error' | 'info'; 
  show: boolean;
  isMobile: boolean; 
}>`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: ${props => props.isMobile ? '12px' : '13px'};
  min-height: 18px;
  
  opacity: ${props => props.show ? 1 : 0};
  transform: translateY(${props => props.show ? '0' : '-10px'});
  transition: all 0.3s ease;
  
  color: ${props => {
    switch (props.type) {
      case 'success': return theme.colors.success;
      case 'warning': return '#faad14';
      case 'error': return theme.colors.error;
      case 'info': return theme.colors.primary;
      default: return theme.colors.text.secondary;
    }
  }};
  
  .feedback-icon {
    font-size: ${props => props.isMobile ? '12px' : '14px'};
  }
`;

// 密碼強度指示器
const PasswordStrengthIndicator = styled.div<{ strength: number }>`
  margin-top: 8px;
  
  .strength-bar {
    height: 4px;
    background: #f0f0f0;
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 4px;
    
    .strength-fill {
      height: 100%;
      transition: all 0.3s ease;
      width: ${props => props.strength * 25}%;
      background: ${props => {
        if (props.strength < 2) return '#f5222d';
        if (props.strength < 3) return '#faad14';
        if (props.strength < 4) return '#52c41a';
        return '#389e0d';
      }};
    }
  }
  
  .strength-text {
    font-size: 12px;
    color: ${props => {
      if (props.strength < 2) return '#f5222d';
      if (props.strength < 3) return '#faad14';
      if (props.strength < 4) return '#52c41a';
      return '#389e0d';
    }};
  }
`;

// 字符計數器
const CharacterCounter = styled.div<{ 
  current: number; 
  max: number; 
  isMobile: boolean; 
}>`
  text-align: right;
  font-size: ${props => props.isMobile ? '11px' : '12px'};
  margin-top: 4px;
  color: ${props => {
    const ratio = props.current / props.max;
    if (ratio > 0.9) return theme.colors.error;
    if (ratio > 0.7) return '#faad14';
    return theme.colors.text.secondary;
  }};
  
  .count-current {
    font-weight: 600;
  }
`;

// 驗證規則接口
interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  validator?: (value: any) => Promise<string | null> | string | null;
  message?: string;
}

interface EnhancedFormFieldProps {
  name: string;
  label?: string;
  type?: 'input' | 'password' | 'email' | 'number' | 'select' | 'date' | 'textarea';
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  rules?: ValidationRule[];
  showCharacterCount?: boolean;
  maxLength?: number;
  realTimeValidation?: boolean;
  debounceMs?: number;
  children?: React.ReactNode;
  showPasswordStrength?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
}

export const EnhancedFormField: React.FC<EnhancedFormFieldProps> = ({
  name,
  label,
  type = 'input',
  placeholder,
  options = [],
  rules = [],
  showCharacterCount = false,
  maxLength,
  realTimeValidation = true,
  debounceMs = 300,
  children,
  showPasswordStrength = false,
  autoFocus = false,
  disabled = false
}) => {
  const [fieldValue, setFieldValue] = useState<any>('');
  const [validationStatus, setValidationStatus] = useState<'default' | 'success' | 'warning' | 'error' | 'validating'>('default');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [feedbackType, setFeedbackType] = useState<'success' | 'warning' | 'error' | 'info'>('info');
  const [showFeedback, setShowFeedback] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);
  
  const { isMobile } = useEnhancedResponsive();
  const form = Form.useFormInstance();

  // 防抖驗證
  const debounceTimer = React.useRef<NodeJS.Timeout>();
  
  const debounceValidation = useCallback((value: any) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
      validateField(value);
    }, debounceMs);
  }, [debounceMs]);

  // 密碼強度計算
  const calculatePasswordStrength = useCallback((password: string) => {
    if (!password) return 0;
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    return strength;
  }, []);

  // 字段驗證邏輯
  const validateField = useCallback(async (value: any) => {
    if (!realTimeValidation) return;
    
    setValidationStatus('validating');
    
    try {
      // 基本驗證
      for (const rule of rules) {
        if (rule.required && (!value || value === '')) {
          setValidationStatus('error');
          setFeedbackMessage('此字段為必填項');
          setFeedbackType('error');
          setShowFeedback(true);
          setShowAnimation(true);
          setTimeout(() => setShowAnimation(false), 600);
          return;
        }
        
        if (value && rule.minLength && value.toString().length < rule.minLength) {
          setValidationStatus('error');
          setFeedbackMessage(`最少需要 ${rule.minLength} 個字符`);
          setFeedbackType('error');
          setShowFeedback(true);
          setShowAnimation(true);
          setTimeout(() => setShowAnimation(false), 600);
          return;
        }
        
        if (value && rule.maxLength && value.toString().length > rule.maxLength) {
          setValidationStatus('error');
          setFeedbackMessage(`不能超過 ${rule.maxLength} 個字符`);
          setFeedbackType('error');
          setShowFeedback(true);
          setShowAnimation(true);
          setTimeout(() => setShowAnimation(false), 600);
          return;
        }
        
        if (value && rule.pattern && !rule.pattern.test(value.toString())) {
          setValidationStatus('error');
          setFeedbackMessage(rule.message || '格式不正確');
          setFeedbackType('error');
          setShowFeedback(true);
          setShowAnimation(true);
          setTimeout(() => setShowAnimation(false), 600);
          return;
        }
        
        if (rule.validator) {
          const result = await rule.validator(value);
          if (result) {
            setValidationStatus('error');
            setFeedbackMessage(result);
            setFeedbackType('error');
            setShowFeedback(true);
            setShowAnimation(true);
            setTimeout(() => setShowAnimation(false), 600);
            return;
          }
        }
      }
      
      // 密碼強度檢查
      if (type === 'password' && showPasswordStrength && value) {
        const strength = calculatePasswordStrength(value);
        setPasswordStrength(strength);
        
        if (strength < 2) {
          setValidationStatus('warning');
          setFeedbackMessage('密碼強度較弱');
          setFeedbackType('warning');
          setShowFeedback(true);
        } else if (strength < 4) {
          setValidationStatus('warning');
          setFeedbackMessage('密碼強度中等');
          setFeedbackType('warning');
          setShowFeedback(true);
        } else {
          setValidationStatus('success');
          setFeedbackMessage('密碼強度良好');
          setFeedbackType('success');
          setShowFeedback(true);
        }
      } else if (value) {
        // 通過驗證
        setValidationStatus('success');
        setFeedbackMessage('輸入正確');
        setFeedbackType('success');
        setShowFeedback(true);
      } else {
        // 清空狀態
        setValidationStatus('default');
        setShowFeedback(false);
      }
    } catch (error) {
      setValidationStatus('error');
      setFeedbackMessage('驗證過程出錯');
      setFeedbackType('error');
      setShowFeedback(true);
    }
  }, [rules, realTimeValidation, type, showPasswordStrength, calculatePasswordStrength]);

  // 處理值變化
  const handleValueChange = useCallback((value: any) => {
    setFieldValue(value);
    
    if (realTimeValidation) {
      debounceValidation(value);
    }
  }, [realTimeValidation, debounceValidation]);

  // 渲染表單控件
  const renderFormControl = () => {
    const commonProps = {
      placeholder,
      autoFocus,
      disabled,
      onChange: (e: any) => handleValueChange(e.target ? e.target.value : e)
    };
    
    switch (type) {
      case 'password':
        return (
          <Input.Password 
            {...commonProps}
            visibilityToggle
            autoComplete="current-password"
          />
        );
      
      case 'email':
        return (
          <Input 
            {...commonProps}
            type="email"
            autoComplete="email"
          />
        );
      
      case 'number':
        return (
          <InputNumber 
            {...commonProps}
            style={{ width: '100%' }}
            onChange={handleValueChange}
          />
        );
      
      case 'select':
        return (
          <Select 
            {...commonProps}
            showSearch
            optionFilterProp="children"
            onChange={handleValueChange}
          >
            {options.map(option => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        );
      
      case 'date':
        return (
          <DatePicker 
            {...commonProps}
            style={{ width: '100%' }}
            onChange={handleValueChange}
          />
        );
      
      case 'textarea':
        return (
          <Input.TextArea 
            {...commonProps}
            rows={4}
            maxLength={maxLength}
            showCount={showCharacterCount}
          />
        );
      
      default:
        return (
          <Input 
            {...commonProps}
            maxLength={maxLength}
          />
        );
    }
  };

  // 獲取反饋圖標
  const getFeedbackIcon = () => {
    switch (feedbackType) {
      case 'success': return <CheckCircleOutlined className="feedback-icon" />;
      case 'warning': return <ExclamationCircleOutlined className="feedback-icon" />;
      case 'error': return <ExclamationCircleOutlined className="feedback-icon" />;
      case 'info': return <InfoCircleOutlined className="feedback-icon" />;
      default: return null;
    }
  };

  return (
    <ValidationWrapper 
      status={validationStatus} 
      hasError={validationStatus === 'error'}
      showAnimation={showAnimation}
    >
      <Form.Item 
        name={name} 
        label={label}
        validateStatus={validationStatus === 'default' ? undefined : validationStatus}
        hasFeedback={false} // 我們使用自定義反饋
      >
        {children || renderFormControl()}
      </Form.Item>
      
      {/* 實時反饋消息 */}
      <RealtimeFeedback 
        type={feedbackType} 
        show={showFeedback}
        isMobile={isMobile}
      >
        {getFeedbackIcon()}
        <Text>{feedbackMessage}</Text>
      </RealtimeFeedback>
      
      {/* 密碼強度指示器 */}
      {type === 'password' && showPasswordStrength && fieldValue && (
        <PasswordStrengthIndicator strength={passwordStrength}>
          <div className="strength-bar">
            <div className="strength-fill" />
          </div>
          <div className="strength-text">
            {passwordStrength < 2 && '密碼強度: 弱'}
            {passwordStrength === 2 && '密碼強度: 中等'}
            {passwordStrength === 3 && '密碼強度: 良好'}
            {passwordStrength >= 4 && '密碼強度: 很強'}
          </div>
        </PasswordStrengthIndicator>
      )}
      
      {/* 字符計數器 */}
      {showCharacterCount && maxLength && (
        <CharacterCounter 
          current={fieldValue?.toString().length || 0}
          max={maxLength}
          isMobile={isMobile}
        >
          <span className="count-current">
            {fieldValue?.toString().length || 0}
          </span>
          /{maxLength}
        </CharacterCounter>
      )}
    </ValidationWrapper>
  );
};

// 表單驗證 Hook
export const useEnhancedFormValidation = () => {
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');
  
  const validateForm = useCallback(async (values: Record<string, any>, rules: Record<string, ValidationRule[]>) => {
    setFormStatus('validating');
    const errors: Record<string, string> = {};
    
    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = values[field];
      
      for (const rule of fieldRules) {
        if (rule.required && (!value || value === '')) {
          errors[field] = '此字段為必填項';
          break;
        }
        
        if (value && rule.minLength && value.toString().length < rule.minLength) {
          errors[field] = `最少需要 ${rule.minLength} 個字符`;
          break;
        }
        
        if (value && rule.maxLength && value.toString().length > rule.maxLength) {
          errors[field] = `不能超過 ${rule.maxLength} 個字符`;
          break;
        }
        
        if (value && rule.pattern && !rule.pattern.test(value.toString())) {
          errors[field] = rule.message || '格式不正確';
          break;
        }
        
        if (rule.validator) {
          const result = await rule.validator(value);
          if (result) {
            errors[field] = result;
            break;
          }
        }
      }
    }
    
    setFormErrors(errors);
    setFormStatus(Object.keys(errors).length === 0 ? 'valid' : 'invalid');
    
    return Object.keys(errors).length === 0;
  }, []);
  
  const clearFormErrors = useCallback(() => {
    setFormErrors({});
    setFormStatus('idle');
  }, []);
  
  return {
    formErrors,
    formStatus,
    validateForm,
    clearFormErrors,
    hasErrors: Object.keys(formErrors).length > 0,
    isValid: formStatus === 'valid'
  };
};

export default {
  EnhancedFormField,
  useEnhancedFormValidation
};
