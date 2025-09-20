import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';

const LoginContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: #f0f2f5;
`;

const LeftPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #1890ff;
  color: white;
  padding: 2rem;
`;

const RightPanel = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
`;

const LoginForm = styled(Form)`
  width: 100%;
  max-width: 400px;
  padding: 2rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  margin-bottom: 2rem;
  text-align: center;
  color: #1890ff;
`;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // 生成隨機驗證碼
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';
    for (let i = 0; i < 6; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captcha;
  };

  const [captcha, setCaptcha] = useState(generateCaptcha());

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      
      // 驗證碼檢查
      if (values.captcha !== captcha) {
        message.error('驗證碼錯誤');
        refreshCaptcha(); // 重新生成驗證碼
        return;
      }

      // 使用AuthContext的login方法
      await login(values.username, values.password);
      
      message.success('登入成功');
      navigate('/dashboard');
    } catch (error: any) {
      // 只在開發環境中記錄詳細錯誤
      if (process.env.NODE_ENV === 'development') {
        console.error('登入失敗:', error);
      }
      message.error(error.message || '登入失敗，請檢查用戶名和密碼');
      refreshCaptcha(); // 重新生成驗證碼
    } finally {
      setLoading(false);
    }
  };

  const refreshCaptcha = () => {
    setCaptcha(generateCaptcha());
  };

  return (
    <LoginContainer>
      <LeftPanel>
        <h1>律師事務所管理系統</h1>
        <p>專業、高效、安全的法律服務管理平台</p>
      </LeftPanel>
      <RightPanel>
        <LoginForm
          name="login"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Title>用戶登入</Title>
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '請輸入用戶名' },
              { pattern: /^[a-zA-Z]+$/, message: '用戶名只能包含英文字母' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用戶名"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '請輸入密碼' },
              { min: 8, message: '密碼至少8位' },
              { pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/, message: '密碼必須包含英文和數字' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密碼"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="captcha"
            rules={[{ required: true, message: '請輸入驗證碼' }]}
          >
            <Input
              prefix={<SafetyOutlined />}
              placeholder="驗證碼"
              size="large"
              suffix={
                <Button type="link" onClick={refreshCaptcha}>
                  {captcha}
                </Button>
              }
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登入
            </Button>
          </Form.Item>
        </LoginForm>
      </RightPanel>
    </LoginContainer>
  );
};

export { Login };
export default Login; 