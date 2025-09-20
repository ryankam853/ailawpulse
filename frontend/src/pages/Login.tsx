import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../styles/theme';

const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background:
    linear-gradient(to bottom right, rgba(26,26,26,0.85) 0%, rgba(224,224,224,0.5) 100%),
    url('/assets/metal-bg.jpg') center/cover no-repeat;
  padding: ${theme.spacing.lg};
`;

const LoginCard = styled.div`
  background: ${theme.effects.metalGradient};
  padding: ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.metal};
  width: 100%;
  max-width: 400px;
  border: ${theme.borders.metal};
`;

const Title = styled.h1`
  color: ${theme.colors.text.light};
  font-family: ${theme.typography.fontFamily.secondary};
  font-size: ${theme.typography.fontSize.xxl};
  text-align: center;
  margin-bottom: ${theme.spacing.xl};
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md};
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.xs};
`;

const Label = styled.label`
  color: ${theme.colors.text.light};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const Input = styled.input`
  background: rgb(245, 246, 250);
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px 12px;
  color: rgb(44, 62, 80);
  font-size: 16px;
  font-weight: 400;
  display: inline-block;
  width: 100%;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #4a90e2;
    box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.2);
  }

  &::placeholder {
    color: #999;
  }

  &:disabled {
    background: ${theme.colors.background.dark};
    cursor: not-allowed;
  }
`;

const Button = styled.button`
  background: ${theme.effects.chromeGradient};
  border: ${theme.borders.metal};
  border-radius: ${theme.borderRadius.medium};
  padding: ${theme.spacing.md};
  color: ${theme.colors.text.primary};
  font-size: ${theme.typography.fontSize.md};
  font-weight: ${theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: ${theme.transitions.fast};
  margin-top: ${theme.spacing.md};

  &:hover {
    background: ${theme.effects.metalGradient};
    color: ${theme.colors.text.light};
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(1px);
  }

  &:disabled {
    background: ${theme.colors.background.dark};
    cursor: not-allowed;
    transform: none;
  }
`;

const ErrorMessage = styled.div`
  color: ${theme.colors.error};
  background: ${theme.colors.error}10;
  padding: ${theme.spacing.sm};
  border-radius: ${theme.borderRadius.small};
  margin-bottom: ${theme.spacing.sm};
  font-size: ${theme.typography.fontSize.sm};
  border: 1px solid ${theme.colors.error}30;
`;

const RememberMeGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xs};
  margin-top: ${theme.spacing.xs};
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: ${theme.colors.metal.medium};
`;

const RememberMeLabel = styled.label`
  color: ${theme.colors.text.light};
  font-size: ${theme.typography.fontSize.sm};
  cursor: pointer;
`;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // 檢查是否有保存的登入狀態
    const savedUsername = localStorage.getItem('rememberedUsername');
    if (savedUsername) {
      setFormData(prev => ({
        ...prev,
        username: savedUsername,
        rememberMe: true
      }));
    }
  }, []);

  const validateForm = () => {
    const errors: { username?: string; password?: string } = {};
    
    if (!formData.username.trim()) {
      errors.username = '請輸入用戶名';
    }
    
    if (!formData.password) {
      errors.password = '請輸入密碼';
    } else if (formData.password.length < 6) {
      errors.password = '密碼長度至少為6個字符';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // 清除對應字段的驗證錯誤
    if (validationErrors[name as keyof typeof validationErrors]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      await login(formData.username, formData.password);
      
      // 如果選擇記住用戶名，保存到本地存儲
      if (formData.rememberMe) {
        localStorage.setItem('rememberedUsername', formData.username);
      } else {
        localStorage.removeItem('rememberedUsername');
      }

      navigate('/dashboard');
    } catch (error) {
      console.error('登入失敗:', error);
      setError('用戶名或密碼錯誤');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <Title>律師事務所管理系統</Title>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="username">用戶名</Label>
            <Input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="請輸入用戶名"
              autoComplete="username"
              disabled={isLoading}
            />
            {validationErrors.username && (
              <ErrorMessage>{validationErrors.username}</ErrorMessage>
            )}
          </InputGroup>

          <InputGroup>
            <Label htmlFor="password">密碼</Label>
            <Input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="請輸入密碼"
              autoComplete="current-password"
              disabled={isLoading}
            />
            {validationErrors.password && (
              <ErrorMessage>{validationErrors.password}</ErrorMessage>
            )}
          </InputGroup>

          <RememberMeGroup>
            <Checkbox
              type="checkbox"
              id="rememberMe"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              disabled={isLoading}
            />
            <RememberMeLabel htmlFor="rememberMe">記住用戶名</RememberMeLabel>
          </RememberMeGroup>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? '登入中...' : '登入'}
          </Button>
        </Form>
      </LoginCard>
    </LoginContainer>
  );
}; 