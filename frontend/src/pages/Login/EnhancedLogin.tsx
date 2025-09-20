import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Space, Typography, Card, Divider } from 'antd';
import { UserOutlined, LockOutlined, SafetyOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { theme } from '../../styles/theme';
import { useEnhancedResponsive } from '../../components/common/EnhancedResponsive';
import { EnhancedLoading } from '../../components/common/EnhancedLoadingStates';
import { useErrorHandler, ErrorType, showErrorMessage } from '../../components/common/EnhancedErrorHandling';
import { EnhancedForm } from '../../components/common/EnhancedForm';

const { Title, Text } = Typography;

// 響應式登入容器
const LoginContainer = styled.div<{ isMobile: boolean }>`
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  align-items: center;
  justify-content: center;
  padding: ${props => props.isMobile ? theme.spacing.md : theme.spacing.xl};
`;

// 登入卡片
const LoginCard = styled(Card)<{ isMobile: boolean }>`
  width: 100%;
  max-width: ${props => props.isMobile ? '100%' : '400px'};
  border-radius: ${theme.borderRadius.large};
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  border: none;
  
  .ant-card-body {
    padding: ${props => props.isMobile ? theme.spacing.xl : '48px'};
  }
`;

// 品牌標題
const BrandTitle = styled(Title)`
  text-align: center;
  margin-bottom: ${theme.spacing.xl} !important;
  
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  
  font-weight: 700;
  font-size: clamp(24px, 5vw, 32px) !important;
`;

// 驗證碼容器
const CaptchaContainer = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
  align-items: center;
`;

const CaptchaDisplay = styled.div`
  background: linear-gradient(135deg, #f8fafc, #e2e8f0);
  border: 2px solid ${theme.colors.background.light};
  border-radius: ${theme.borderRadius.medium};
  padding: ${theme.spacing.md};
  font-family: 'Courier New', monospace;
  font-weight: 600;
  font-size: 18px;
  color: ${theme.colors.text.primary};
  letter-spacing: 4px;
  text-align: center;
  min-width: 120px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
    transform: scale(1.05);
  }
`;

// 表單樣式
const StyledFormItem = styled(Form.Item)`
  .ant-input-affix-wrapper {
    border-radius: ${theme.borderRadius.medium};
    border: 2px solid transparent;
    background: ${theme.colors.background.light};
    padding: ${theme.spacing.sm} ${theme.spacing.md};
    font-size: 16px;
    transition: all 0.3s ease;
    
    &:hover, &:focus-within {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .ant-input {
      background: transparent;
      border: none;
      font-size: 16px;
      
      &::placeholder {
        color: ${theme.colors.text.secondary};
      }
    }
    
    .anticon {
      color: #667eea;
    }
  }
`;

const SubmitButton = styled(Button)`
  width: 100%;
  height: 48px;
  border-radius: ${theme.borderRadius.medium};
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-size: 16px;
  font-weight: 600;
  
  &:hover {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &.ant-btn-loading {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
`;

interface LoginFormData {
  username: string;
  password: string;
  captcha: string;
}

export const EnhancedLogin: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isMobile } = useEnhancedResponsive();
  const { error, handleError, clearError } = useErrorHandler({
    maxRetries: 3,
    retryCondition: (error) => error.type === ErrorType.NETWORK
  });

  // 生成驗證碼
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // 初始化驗證碼
  useEffect(() => {
    setCaptcha(generateCaptcha());
  }, []);

  // 刷新驗證碼
  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
    form.setFieldValue('captcha', '');
    clearError();
  };

  // 處理登入
  const handleLogin = async (values: LoginFormData) => {
    try {
      setLoading(true);
      clearError();
      
      // 驗證碼檢查
      if (values.captcha !== captcha) {
        handleError(new Error('驗證碼錯誤'), { action: 'captcha_validation' });
        refreshCaptcha();
        return;
      }

      // 執行登入
      await login(values.username, values.password);
      
      // 登入成功
      navigate('/dashboard');
    } catch (error: any) {
      const errorInfo = handleError(error, { 
        action: 'login',
        username: values.username 
      });
      
      // 根據錯誤類型顯示不同消息
      if (errorInfo.type === ErrorType.AUTHENTICATION) {
        showErrorMessage({
          type: ErrorType.AUTHENTICATION,
          message: '用戶名或密碼錯誤',
          timestamp: new Date()
        });
      } else if (errorInfo.type === ErrorType.NETWORK) {
        showErrorMessage({
          type: ErrorType.NETWORK,
          message: '網絡連接失敗，請檢查網絡設置',
          timestamp: new Date()
        });
      }
      
      refreshCaptcha();
    } finally {
      setLoading(false);
    }
  };

  // 表單驗證規則
  const validationRules = {
    username: [
      { required: true, message: '請輸入用戶名' },
      { min: 3, message: '用戶名至少3個字符' },
      { pattern: /^[a-zA-Z0-9_]+$/, message: '用戶名只能包含字母、數字和下劃線' }
    ],
    password: [
      { required: true, message: '請輸入密碼' },
      { min: 6, message: '密碼至少6個字符' }
    ],
    captcha: [
      { required: true, message: '請輸入驗證碼' },
      { len: 6, message: '驗證碼長度為6位' }
    ]
  };

  return (
    <LoginContainer isMobile={isMobile}>
      <LoginCard isMobile={isMobile}>
        <BrandTitle level={1}>律師事務所管理系統</BrandTitle>
        
        <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: '32px', fontSize: '16px' }}>
          歡迎回來，請登入您的帳戶
        </Text>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleLogin}
          validateTrigger="onBlur"
          size="large"
        >
          <StyledFormItem
            name="username"
            rules={validationRules.username}
          >
            <Input
              id="login-username"
              prefix={<UserOutlined />}
              placeholder="請輸入用戶名"
              autoComplete="username"
              disabled={loading}
            />
          </StyledFormItem>

          <StyledFormItem
            name="password"
            rules={validationRules.password}
          >
            <Input.Password
              id="login-password"
              prefix={<LockOutlined />}
              placeholder="請輸入密碼"
              autoComplete="current-password"
              disabled={loading}
            />
          </StyledFormItem>

          <StyledFormItem
            name="captcha"
            rules={validationRules.captcha}
            extra={
              <Text type="secondary" style={{ fontSize: '12px' }}>
                點擊驗證碼可刷新
              </Text>
            }
          >
            <CaptchaContainer>
              <Input
                id="login-captcha"
                prefix={<SafetyOutlined />}
                placeholder="請輸入驗證碼"
                disabled={loading}
                style={{ flex: 1 }}
              />
              <CaptchaDisplay onClick={refreshCaptcha} title="點擊刷新驗證碼">
                {captcha}
              </CaptchaDisplay>
              <Button 
                type="text" 
                icon={<ReloadOutlined />} 
                onClick={refreshCaptcha}
                disabled={loading}
                size="small"
              />
            </CaptchaContainer>
          </StyledFormItem>

          <SubmitButton
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={loading}
          >
            {loading ? '登入中...' : '登入'}
          </SubmitButton>
        </Form>

        <Divider style={{ margin: '24px 0' }}>
          <Text type="secondary">安全登入</Text>
        </Divider>

        <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            忘記密碼？請聯繫系統管理員
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            © 2025 律師事務所管理系統. 版權所有.
          </Text>
        </Space>
      </LoginCard>
    </LoginContainer>
  );
};

export default EnhancedLogin;
