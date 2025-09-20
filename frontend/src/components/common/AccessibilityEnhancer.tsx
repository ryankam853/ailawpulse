import React, { useEffect, useCallback, ReactNode } from 'react';
import { Button, message, Tooltip } from 'antd';
import { 
  EyeOutlined,
  FontSizeOutlined,
  KeyOutlined,
  SettingOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';

// 無障礙性設定
interface AccessibilitySettings {
  highContrast: boolean;
  largeFonts: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  reducedMotion: boolean;
}

const AccessibilityPanel = styled.div<{ visible: boolean }>`
  position: fixed;
  top: 50%;
  right: ${props => props.visible ? '0' : '-320px'};
  transform: translateY(-50%);
  width: 300px;
  background: white;
  box-shadow: ${theme.shadows.large};
  border-radius: ${theme.borderRadius.large} 0 0 ${theme.borderRadius.large};
  z-index: 1001;
  transition: right 0.3s ease;
  padding: ${theme.spacing.lg};
  
  .accessibility-title {
    font-size: ${theme.typography.fontSize.lg};
    font-weight: bold;
    margin-bottom: ${theme.spacing.md};
    color: ${theme.colors.text.primary};
    display: flex;
    align-items: center;
    gap: ${theme.spacing.sm};
  }
  
  .accessibility-option {
    margin-bottom: ${theme.spacing.md};
    padding: ${theme.spacing.sm};
    border: 1px solid ${theme.colors.background.light};
    border-radius: ${theme.borderRadius.medium};
    cursor: pointer;
    transition: background-color 0.2s ease;
    
    &:hover {
      background: ${theme.colors.background.light};
    }
    
    &.active {
      background: ${theme.colors.primary}10;
      border-color: ${theme.colors.primary};
    }
    
    .option-title {
      font-weight: 500;
      margin-bottom: 4px;
    }
    
    .option-description {
      font-size: ${theme.typography.fontSize.sm};
      color: ${theme.colors.text.secondary};
    }
  }
`;

const AccessibilityToggle = styled(Button)<{ visible: boolean }>`
  position: fixed;
  top: 50%;
  right: ${props => props.visible ? '300px' : '0'};
  transform: translateY(-50%);
  z-index: 1002;
  border-radius: ${theme.borderRadius.large} 0 0 ${theme.borderRadius.large};
  transition: right 0.3s ease;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover, &:focus {
    right: ${props => props.visible ? '300px' : '10px'};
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

// 焦點管理 Hook
export const useFocusManagement = () => {
  const trapFocus = useCallback((container: HTMLElement) => {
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

// ARIA 標籤增強器組件
export const AriaEnhancer: React.FC<{
  children: ReactNode;
  label?: string;
  description?: string;
  role?: string;
  level?: number;
  expanded?: boolean;
  selected?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  live?: 'off' | 'polite' | 'assertive';
}> = ({
  children,
  label,
  description,
  role,
  level,
  expanded,
  selected,
  disabled,
  required,
  invalid,
  live
}) => {
  const ariaProps: Record<string, any> = {};
  
  if (label) ariaProps['aria-label'] = label;
  if (description) ariaProps['aria-describedby'] = `desc-${Date.now()}`;
  if (role) ariaProps['role'] = role;
  if (level) ariaProps['aria-level'] = level;
  if (expanded !== undefined) ariaProps['aria-expanded'] = expanded;
  if (selected !== undefined) ariaProps['aria-selected'] = selected;
  if (disabled) ariaProps['aria-disabled'] = true;
  if (required) ariaProps['aria-required'] = true;
  if (invalid) ariaProps['aria-invalid'] = true;
  if (live) ariaProps['aria-live'] = live;
  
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

// 鍵盤導航增強器
export const KeyboardNavigationEnhancer: React.FC<{
  children: ReactNode;
  onEnterKey?: () => void;
  onSpaceKey?: () => void;
  onArrowKeys?: (direction: 'up' | 'down' | 'left' | 'right') => void;
}> = ({ children, onEnterKey, onSpaceKey, onArrowKeys }) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Enter':
        if (onEnterKey) {
          e.preventDefault();
          onEnterKey();
        }
        break;
      case ' ':
        if (onSpaceKey) {
          e.preventDefault();
          onSpaceKey();
        }
        break;
      case 'ArrowUp':
        if (onArrowKeys) {
          e.preventDefault();
          onArrowKeys('up');
        }
        break;
      case 'ArrowDown':
        if (onArrowKeys) {
          e.preventDefault();
          onArrowKeys('down');
        }
        break;
      case 'ArrowLeft':
        if (onArrowKeys) {
          e.preventDefault();
          onArrowKeys('left');
        }
        break;
      case 'ArrowRight':
        if (onArrowKeys) {
          e.preventDefault();
          onArrowKeys('right');
        }
        break;
    }
  };
  
  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      {children}
    </div>
  );
};

// 主要無障礙性增強器組件
export const AccessibilityEnhancer: React.FC<{
  children: ReactNode;
  enablePanel?: boolean;
}> = ({ children, enablePanel = true }) => {
  const [panelVisible, setPanelVisible] = React.useState(false);
  const [settings, setSettings] = React.useState<AccessibilitySettings>({
    highContrast: false,
    largeFonts: false,
    screenReader: false,
    keyboardNavigation: true,
    reducedMotion: false
  });
  
  // 應用無障礙性設定
  useEffect(() => {
    const root = document.documentElement;
    
    // 高對比度
    if (settings.highContrast) {
      root.style.setProperty('--text-color', '#000000');
      root.style.setProperty('--background-color', '#ffffff');
      root.setAttribute('data-high-contrast', 'true');
    } else {
      root.removeAttribute('data-high-contrast');
    }
    
    // 大字體
    if (settings.largeFonts) {
      root.style.fontSize = '120%';
      root.setAttribute('data-large-fonts', 'true');
    } else {
      root.style.fontSize = '';
      root.removeAttribute('data-large-fonts');
    }
    
    // 減少動畫
    if (settings.reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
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
      // Alt + A: 打開無障礙性面板
      if (e.altKey && e.key === 'a') {
        e.preventDefault();
        setPanelVisible(!panelVisible);
        message.info(panelVisible ? '關閉無障礙性面板' : '打開無障礙性面板');
      }
      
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
  }, [panelVisible, settings]);
  
  const toggleSetting = (key: keyof AccessibilitySettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    
    const messages = {
      highContrast: settings.highContrast ? '關閉高對比度' : '開啟高對比度',
      largeFonts: settings.largeFonts ? '關閉大字體' : '開啟大字體',
      screenReader: settings.screenReader ? '關閉螢幕閱讀器支援' : '開啟螢幕閱讀器支援',
      keyboardNavigation: settings.keyboardNavigation ? '關閉鍵盤導航' : '開啟鍵盤導航',
      reducedMotion: settings.reducedMotion ? '關閉減少動畫' : '開啟減少動畫'
    };
    
    message.info(messages[key]);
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
      
      {/* 無障礙性控制面板 */}
      {enablePanel && (
        <>
          <AccessibilityToggle
            visible={panelVisible}
            onClick={() => setPanelVisible(!panelVisible)}
            icon={<SettingOutlined />}
            aria-label="無障礙性設定"
            title="無障礙性設定 (Alt+A)"
          />
          
          <AccessibilityPanel visible={panelVisible}>
            <div className="accessibility-title">
              <SettingOutlined />
              無障礙性設定
            </div>
            
            <Tooltip title="提高文字與背景的對比度 (Alt+H)">
              <div
                className={`accessibility-option ${settings.highContrast ? 'active' : ''}`}
                onClick={() => toggleSetting('highContrast')}
                role="switch"
                aria-checked={settings.highContrast}
                tabIndex={0}
              >
                <div className="option-title">
                  <EyeOutlined /> 高對比度
                </div>
                <div className="option-description">
                  提高文字可讀性
                </div>
              </div>
            </Tooltip>
            
            <Tooltip title="增大字體大小 (Alt+L)">
              <div
                className={`accessibility-option ${settings.largeFonts ? 'active' : ''}`}
                onClick={() => toggleSetting('largeFonts')}
                role="switch"
                aria-checked={settings.largeFonts}
                tabIndex={0}
              >
                <div className="option-title">
                  <FontSizeOutlined /> 大字體
                </div>
                <div className="option-description">
                  增大文字顯示
                </div>
              </div>
            </Tooltip>
            
            <div
              className={`accessibility-option ${settings.screenReader ? 'active' : ''}`}
              onClick={() => toggleSetting('screenReader')}
              role="switch"
              aria-checked={settings.screenReader}
              tabIndex={0}
            >
              <div className="option-title">
                <SettingOutlined /> 螢幕閱讀器
              </div>
              <div className="option-description">
                優化螢幕閱讀器體驗
              </div>
            </div>
            
            <div
              className={`accessibility-option ${settings.keyboardNavigation ? 'active' : ''}`}
              onClick={() => toggleSetting('keyboardNavigation')}
              role="switch"
              aria-checked={settings.keyboardNavigation}
              tabIndex={0}
            >
              <div className="option-title">
                <KeyOutlined /> 鍵盤導航
              </div>
              <div className="option-description">
                顯示焦點指示器
              </div>
            </div>
            
            <div
              className={`accessibility-option ${settings.reducedMotion ? 'active' : ''}`}
              onClick={() => toggleSetting('reducedMotion')}
              role="switch"
              aria-checked={settings.reducedMotion}
              tabIndex={0}
            >
              <div className="option-title">
                減少動畫
              </div>
              <div className="option-description">
                減少不必要的動畫效果
              </div>
            </div>
          </AccessibilityPanel>
        </>
      )}
    </>
  );
};

export default AccessibilityEnhancer;
