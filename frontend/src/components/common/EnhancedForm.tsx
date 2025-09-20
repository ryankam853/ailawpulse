import React, { useState, useEffect, ReactNode } from 'react';
import {
  Form,
  FormProps,
  Button,
  Space,
  Card,
  Typography,
  Divider,
  Row,
  Col,
  Affix,
  message,
  Spin
} from 'antd';
import { 
  SaveOutlined, 
  ReloadOutlined, 
  CloseOutlined,
  CheckOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import { theme } from '../../styles/theme';
import { useResponsive } from './ResponsiveLayout';

const { Title, Text } = Typography;

const FormContainer = styled(Card)<{ sticky?: boolean }>`
  border-radius: ${theme.borderRadius.large};
  box-shadow: ${theme.shadows.medium};
  
  .ant-card-body {
    padding: ${theme.spacing.xl};
    
    @media (max-width: 768px) {
      padding: ${theme.spacing.lg};
    }
  }
`;

const FormHeader = styled.div`
  margin-bottom: ${theme.spacing.xl};
  text-align: center;
`;

const FormTitle = styled(Title)`
  color: ${theme.colors.text.primary};
  margin-bottom: ${theme.spacing.sm} !important;
`;

const FormSubtitle = styled(Text)`
  color: ${theme.colors.text.secondary};
  font-size: ${theme.typography.fontSize.md};
`;

const FormSection = styled.div`
  margin-bottom: ${theme.spacing.xl};
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: ${theme.spacing.lg};
  
  h4 {
    margin: 0;
    color: ${theme.colors.text.primary};
    font-weight: 600;
  }
  
  .section-icon {
    margin-right: ${theme.spacing.sm};
    color: ${theme.colors.primary};
  }
`;

const FormActions = styled.div<{ sticky?: boolean; isMobile?: boolean }>`
  ${props => props.sticky && !props.isMobile ? `
    position: sticky;
    bottom: 0;
    background: white;
    padding: ${theme.spacing.lg};
    border-top: 1px solid ${theme.colors.background.light};
    border-radius: 0 0 ${theme.borderRadius.large} ${theme.borderRadius.large};
    z-index: 10;
  ` : `
    margin-top: ${theme.spacing.xl};
    padding-top: ${theme.spacing.lg};
    border-top: 1px solid ${theme.colors.background.light};
  `}
  
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  @media (max-width: 768px) {
    flex-direction: column-reverse;
    gap: ${theme.spacing.md};
    
    .ant-space {
      width: 100%;
      
      .ant-space-item {
        flex: 1;
        
        button {
          width: 100%;
        }
      }
    }
  }
`;

const FormStatus = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.text.secondary};
`;

const ProgressIndicator = styled.div<{ progress: number }>`
  width: 100%;
  height: 4px;
  background: ${theme.colors.background.light};
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: ${theme.spacing.lg};
  
  &::after {
    content: '';
    display: block;
    width: ${props => props.progress}%;
    height: 100%;
    background: linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.secondary});
    transition: width 0.3s ease;
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: ${theme.borderRadius.large};
`;

interface FormSection {
  key: string;
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
  required?: boolean;
}

interface EnhancedFormProps extends Omit<FormProps, 'onFinish' | 'autoSave'> {
  title?: string;
  subtitle?: string;
  sections?: FormSection[];
  children?: ReactNode;
  loading?: boolean;
  showProgress?: boolean;
  stickyActions?: boolean;
  onSubmit?: (values: any) => Promise<void> | void;
  onReset?: () => void;
  onCancel?: () => void;
  submitText?: string;
  resetText?: string;
  cancelText?: string;
  showReset?: boolean;
  showCancel?: boolean;
  autoSave?: boolean;
  autoSaveInterval?: number;
  onAutoSave?: (values: any) => void;
  validationMode?: 'onChange' | 'onBlur' | 'onSubmit';
}

export const EnhancedForm: React.FC<EnhancedFormProps> = ({
  title,
  subtitle,
  sections,
  children,
  loading = false,
  showProgress = false,
  stickyActions = false,
  onSubmit,
  onReset,
  onCancel,
  submitText = "儲存",
  resetText = "重設",
  cancelText = "取消",
  showReset = true,
  showCancel = false,
  autoSave = false,
  autoSaveInterval = 30000,
  onAutoSave,
  validationMode = 'onChange',
  form,
  ...formProps
}) => {
  const [formInstance] = Form.useForm(form);
  const [submitting, setSubmitting] = useState(false);
  const [formProgress, setFormProgress] = useState(0);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const { isMobile } = useResponsive();

  // 計算表單完成度
  useEffect(() => {
    if (!showProgress) return;

    const fieldsError = formInstance.getFieldsError();
    const fieldsValue = formInstance.getFieldsValue();
    
    const totalFields = Object.keys(fieldsValue).length;
    const filledFields = Object.values(fieldsValue).filter(value => 
      value !== undefined && value !== '' && value !== null
    ).length;
    
    const progress = totalFields > 0 ? (filledFields / totalFields) * 100 : 0;
    setFormProgress(progress);
  }, [formInstance, showProgress]);

  // 自動儲存
  useEffect(() => {
    if (!autoSave || !onAutoSave) return;

    const interval = setInterval(() => {
      const values = formInstance.getFieldsValue();
      const hasErrors = formInstance.getFieldsError().some(({ errors }) => errors.length > 0);
      
      if (!hasErrors && Object.values(values).some(value => value !== undefined && value !== '')) {
        onAutoSave(values);
        setLastSaved(new Date());
      }
    }, autoSaveInterval);

    return () => clearInterval(interval);
  }, [autoSave, onAutoSave, autoSaveInterval, formInstance]);

  const handleSubmit = async (values: any) => {
    if (!onSubmit) return;

    setSubmitting(true);
    try {
      await onSubmit(values);
      message.success('儲存成功！');
      setLastSaved(new Date());
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('表單提交錯誤:', error);
      }
      message.error('儲存失敗，請重試');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    formInstance.resetFields();
    setFormProgress(0);
    if (onReset) {
      onReset();
    }
  };

  const renderFormContent = () => {
    if (sections) {
      return sections.map((section) => (
        <FormSection key={section.key}>
          {section.title && (
            <>
              <SectionTitle>
                {section.icon && <span className="section-icon">{section.icon}</span>}
                <h4>{section.title}</h4>
                {section.required && <Text type="danger">*</Text>}
              </SectionTitle>
              <Divider style={{ margin: `0 0 ${theme.spacing.lg} 0` }} />
            </>
          )}
          {section.children}
        </FormSection>
      ));
    }

    return children;
  };

  const formActions = (
    <FormActions sticky={stickyActions} isMobile={isMobile}>
      <FormStatus>
        {showProgress && (
          <Text type="secondary">
            完成度: {Math.round(formProgress)}%
          </Text>
        )}
        {lastSaved && (
          <Text type="secondary">
            最後儲存: {lastSaved.toLocaleTimeString()}
          </Text>
        )}
      </FormStatus>
      
      <Space size="middle">
        {showCancel && onCancel && (
          <Button 
            icon={<CloseOutlined />}
            onClick={onCancel}
            disabled={submitting}
          >
            {cancelText}
          </Button>
        )}
        
        {showReset && (
          <Button 
            icon={<ReloadOutlined />}
            onClick={handleReset}
            disabled={submitting}
          >
            {resetText}
          </Button>
        )}
        
        <Button
          type="primary"
          icon={submitting ? <Spin size="small" /> : <SaveOutlined />}
          htmlType="submit"
          loading={submitting}
          disabled={loading}
        >
          {submitText}
        </Button>
      </Space>
    </FormActions>
  );

  return (
    <FormContainer>
      {loading && (
        <LoadingOverlay>
          <Spin size="large" tip="載入中..." />
        </LoadingOverlay>
      )}
      
      {(title || subtitle) && (
        <FormHeader>
          {title && <FormTitle level={2}>{title}</FormTitle>}
          {subtitle && <FormSubtitle>{subtitle}</FormSubtitle>}
        </FormHeader>
      )}
      
      {showProgress && (
        <ProgressIndicator progress={formProgress} />
      )}
      
      <Form
        form={formInstance}
        layout="vertical"
        onFinish={handleSubmit}
        validateTrigger={validationMode}
        scrollToFirstError={{ behavior: 'smooth', block: 'center' }}
        {...formProps}
      >
        {renderFormContent()}
        
        {stickyActions && !isMobile ? (
          <Affix offsetBottom={0}>
            {formActions}
          </Affix>
        ) : (
          formActions
        )}
      </Form>
    </FormContainer>
  );
};

// 表單欄位包裝器組件
export const FormFieldGroup: React.FC<{
  children: ReactNode;
  title?: string;
  description?: string;
  required?: boolean;
  columns?: 1 | 2 | 3 | 4;
}> = ({ children, title, description, required, columns = 1 }) => {
  const colSpan = 24 / columns;
  
  return (
    <div style={{ marginBottom: theme.spacing.lg }}>
      {title && (
        <div style={{ marginBottom: theme.spacing.md }}>
          <Title level={5} style={{ margin: 0 }}>
            {title}
            {required && <Text type="danger"> *</Text>}
          </Title>
          {description && (
            <Text type="secondary" style={{ fontSize: theme.typography.fontSize.sm }}>
              {description}
            </Text>
          )}
        </div>
      )}
      
      <Row gutter={[16, 16]}>
        {React.Children.map(children, (child, index) => (
          <Col span={colSpan} xs={24} sm={colSpan} key={index}>
            {child}
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default EnhancedForm;
