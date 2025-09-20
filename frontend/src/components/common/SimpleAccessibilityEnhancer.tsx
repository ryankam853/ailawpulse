import React, { useEffect, ReactNode } from 'react';
import { Button, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

// 簡化的無障礙性設定
interface AccessibilitySettings {
  highContrast: boolean;
  largeFonts: boolean;
  keyboardNavigation: boolean;
}

const AccessibilityToggle = styled(Button)<{ visible: boolean }>`
  position: fixed;
  top: 50%;
  right: ${props => props.visible ? '20px' : '0'};
  transform: translateY(-50%);
  z-index: 1000;
  border-radius: ${theme.borderRadius.large} 0 0 ${theme.borderRadius.large};
  transition: right 0.3s ease;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${theme.shadows.medium};
  
  &:hover, &:focus {
    right: ${props => props.visible ? '20px' : '10px'};
  }
`;

// Skip Links組件
const SkipLinks = styled.div`
  position: absolute;
  top: -100px;
  left: 0;
  z-index: 2000;
  
  a {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    background: ${theme.colors.primary};
    color: white;
    padding: ${theme.spacing.sm} ${theme.spacing.md};
    text-decoration: none;
    border-radius: ${theme.borderRadius.medium};
    font-weight: 500;
    
    &:focus {
      top: 110px;
    }
  }
`;

// 主要無障礙性增強器組件（簡化版）
interface SimpleAccessibilityEnhancerProps {
  children: ReactNode;
  enablePanel?: boolean;
}

export const SimpleAccessibilityEnhancer: React.FC<SimpleAccessibilityEnhancerProps> = ({ 
  children, 
  enablePanel = true 
}) => {
  const [settings, setSettings] = React.useState<AccessibilitySettings>({
    highContrast: false,
    largeFonts: false,
    keyboardNavigation: true,
  });

  // 應用無障礙性設定
  useEffect(() => {
    const root = document.documentElement;
    
    // 高對比度
    if (settings.highContrast) {
      root.setAttribute('data-high-contrast', 'true');
    } else {
      root.removeAttribute('data-high-contrast');
    }
    
    // 大字體
    if (settings.largeFonts) {
      root.setAttribute('data-large-fonts', 'true');
    } else {
      root.removeAttribute('data-large-fonts');
    }
    
    // 鍵盤導航指示器
    if (settings.keyboardNavigation) {
      root.setAttribute('data-keyboard-nav', 'true');
    } else {
      root.removeAttribute('data-keyboard-nav');
    }
  }, [settings]);

  // 鍵盤快捷鍵
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Alt + H: 高對比度
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        setSettings(prev => ({ ...prev, highContrast: !prev.highContrast }));
        message.info(settings.highContrast ? '關閉高對比度' : '開啟高對比度');
      }
      
      // Alt + L: 大字體
      if (e.altKey && e.key === 'l') {
        e.preventDefault();
        setSettings(prev => ({ ...prev, largeFonts: !prev.largeFonts }));
        message.info(settings.largeFonts ? '關閉大字體' : '開啟大字體');
      }
    };
    
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [settings]);

  const toggleHighContrast = () => {
    setSettings(prev => ({ ...prev, highContrast: !prev.highContrast }));
    message.info(settings.highContrast ? '關閉高對比度' : '開啟高對比度');
  };

  return (
    <>
      {/* Skip Links */}
      <SkipLinks>
        <a href="#main-content">跳至主要內容</a>
        <a href="#navigation">跳至導航</a>
        <a href="#footer">跳至頁腳</a>
      </SkipLinks>
      
      {/* 主要內容 */}
      <div id="main-content" role="main">
        {children}
      </div>
      
      {/* 簡化的無障礙性控制 */}
      {enablePanel && (
        <AccessibilityToggle
          visible={true}
          onClick={toggleHighContrast}
          icon={<SettingOutlined />}
          aria-label="無障礙性設定 - 切換高對比度"
          title="無障礙性設定 (Alt+H: 高對比度, Alt+L: 大字體)"
        />
      )}
    </>
  );
};

// ARIA 標籤增強器組件（保持簡單）
export const AriaEnhancer: React.FC<{
  children: ReactNode;
  label?: string;
  description?: string;
  role?: string;
  level?: number;
}> = ({ children, label, description, role, level }) => {
  const ariaProps: Record<string, string> = {};
  
  if (label) ariaProps['aria-label'] = label;
  if (description) ariaProps['aria-describedby'] = `desc-${Date.now()}`;
  if (role) ariaProps['role'] = role;
  if (level) ariaProps['aria-level'] = level.toString();
  
  return (
    <div {...ariaProps}>
      {children}
      {description && (
        <div id={ariaProps['aria-describedby']} className="sr-only">
          {description}
        </div>
      )}
    </div>
  );
};

// 鍵盤導航增強器（簡化）
export const KeyboardNavigationEnhancer: React.FC<{
  children: ReactNode;
  onEnterKey?: () => void;
}> = ({ children, onEnterKey }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onEnterKey) {
      e.preventDefault();
      onEnterKey();
    }
  };
  
  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      {children}
    </div>
  );
};

// 焦點管理 Hook（簡化）
export const useFocusManagement = () => {
  const trapFocus = React.useCallback((container: HTMLElement) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            lastFocusable.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            firstFocusable.focus();
            e.preventDefault();
          }
        }
      }
    };
    
    container.addEventListener('keydown', handleTabKey);
    return () => container.removeEventListener('keydown', handleTabKey);
  }, []);
  
  return { trapFocus };
};

export default SimpleAccessibilityEnhancer;
