import { useState, useCallback, useMemo } from 'react';

export type ExportFormat = 'csv' | 'excel' | 'json' | 'pdf' | 'txt';
export type ExportStatus = 'idle' | 'preparing' | 'exporting' | 'completed' | 'error';

export interface ExportField {
  key: string;
  label: string;
  visible: boolean;
  transform?: (value: any, row: any) => any;
  format?: (value: any) => string;
}

export interface ExportConfig<T = any> {
  fields: ExportField[];
  filename?: string;
  sheetName?: string;
  includeHeaders?: boolean;
  dateFormat?: string;
  numberFormat?: string;
  customStyles?: Record<string, any>;
  maxRowsPerFile?: number;
  compression?: boolean;
}

export interface ExportOptions {
  format: ExportFormat;
  filename?: string;
  includeHeaders?: boolean;
  dateFormat?: string;
  numberFormat?: string;
  customStyles?: Record<string, any>;
  maxRowsPerFile?: number;
  compression?: boolean;
}

export interface UseExportOptions<T = any> {
  data?: T[];
  config?: ExportConfig<T>;
  onExportStart?: () => void;
  onExportProgress?: (progress: number) => void;
  onExportComplete?: (result: ExportResult) => void;
  onExportError?: (error: Error) => void;
}

export interface ExportResult {
  success: boolean;
  filename?: string;
  url?: string;
  blob?: Blob;
  size?: number;
  format: ExportFormat;
  rowsExported: number;
  error?: string;
}

export interface UseExportReturn<T = any> {
  // 狀態
  isExporting: boolean;
  exportStatus: ExportStatus;
  exportProgress: number;
  lastExportResult?: ExportResult;
  
  // 導出方法
  exportData: (options: ExportOptions) => Promise<ExportResult>;
  exportToCSV: (options?: Partial<ExportOptions>) => Promise<ExportResult>;
  exportToExcel: (options?: Partial<ExportOptions>) => Promise<ExportResult>;
  exportToJSON: (options?: Partial<ExportOptions>) => Promise<ExportResult>;
  exportToPDF: (options?: Partial<ExportResult>) => Promise<ExportResult>;
  exportToTXT: (options?: Partial<ExportOptions>) => Promise<ExportResult>;
  
  // 配置管理
  updateExportConfig: (updates: Partial<ExportConfig<T>>) => void;
  toggleFieldVisibility: (fieldKey: string) => void;
  setFieldTransform: (fieldKey: string, transform: (value: any, row: any) => any) => void;
  
  // 工具方法
  getExportableData: () => T[];
  getVisibleFields: () => ExportField[];
  validateExportData: () => { isValid: boolean; errors: string[] };
  generateFilename: (format: ExportFormat) => string;
  downloadFile: (blob: Blob, filename: string) => void;
  
  // 批量導出
  exportMultipleFormats: (formats: ExportFormat[], options?: Partial<ExportOptions>) => Promise<ExportResult[]>;
  exportWithPagination: (options: ExportOptions & { pageSize: number }) => Promise<ExportResult[]>;
}

export function useExport<T = any>(options: UseExportOptions<T> = {}): UseExportReturn<T> {
  const {
    data = [],
    config = { fields: [] },
    onExportStart,
    onExportProgress,
    onExportComplete,
    onExportError
  } = options;

  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');
  const [exportProgress, setExportProgress] = useState(0);
  const [lastExportResult, setLastExportResult] = useState<ExportResult>();

  // 獲取可導出的數據
  const getExportableData = useCallback((): T[] => {
    return data.filter((item, index) => {
      // 這裡可以添加數據驗證邏輯
      return item !== null && item !== undefined;
    });
  }, [data]);

  // 獲取可見字段
  const getVisibleFields = useCallback((): ExportField[] => {
    return config.fields.filter(field => field.visible);
  }, [config.fields]);

  // 驗證導出數據
  const validateExportData = useCallback((): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (!data || data.length === 0) {
      errors.push('沒有數據可以導出');
    }
    
    if (!config.fields || config.fields.length === 0) {
      errors.push('沒有配置導出字段');
    }
    
    const visibleFields = getVisibleFields();
    if (visibleFields.length === 0) {
      errors.push('沒有可見的導出字段');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }, [data, config.fields, getVisibleFields]);

  // 生成文件名
  const generateFilename = useCallback((format: ExportFormat): string => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const baseName = config.filename || 'export';
    return `${baseName}_${timestamp}.${format}`;
  }, [config.filename]);

  // 下載文件
  const downloadFile = useCallback((blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }, []);

  // 轉換數據為 CSV 格式
  const convertToCSV = useCallback((data: T[], fields: ExportField[]): string => {
    const visibleFields = fields.filter(field => field.visible);
    
    // 生成表頭
    const headers = visibleFields.map(field => field.label).join(',');
    
    // 生成數據行
    const rows = data.map(row => {
      return visibleFields.map(field => {
        let value = (row as any)[field.key];
        
        // 應用轉換函數
        if (field.transform) {
          value = field.transform(value, row);
        }
        
        // 應用格式化函數
        if (field.format) {
          value = field.format(value);
        }
        
        // 處理特殊字符
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        
        return value || '';
      }).join(',');
    });
    
    return [headers, ...rows].join('\n');
  }, []);

  // 轉換數據為 JSON 格式
  const convertToJSON = useCallback((data: T[], fields: ExportField[]): string => {
    const visibleFields = fields.filter(field => field.visible);
    
    const transformedData = data.map(row => {
      const transformedRow: Record<string, any> = {};
      
      visibleFields.forEach(field => {
        let value = (row as any)[field.key];
        
        if (field.transform) {
          value = field.transform(value, row);
        }
        
        if (field.format) {
          value = field.format(value);
        }
        
        transformedRow[field.label] = value;
      });
      
      return transformedRow;
    });
    
    return JSON.stringify(transformedData, null, 2);
  }, []);

  // 轉換數據為 TXT 格式
  const convertToTXT = useCallback((data: T[], fields: ExportField[]): string => {
    const visibleFields = fields.filter(field => field.visible);
    
    const lines: string[] = [];
    
    // 添加表頭
    const header = visibleFields.map(field => field.label).join('\t');
    lines.push(header);
    
    // 添加數據行
    data.forEach(row => {
      const rowData = visibleFields.map(field => {
        let value = (row as any)[field.key];
        
        if (field.transform) {
          value = field.transform(value, row);
        }
        
        if (field.format) {
          value = field.format(value);
        }
        
        return value || '';
      });
      
      lines.push(rowData.join('\t'));
    });
    
    return lines.join('\n');
  }, []);

  // 通用導出方法
  const exportData = useCallback(async (options: ExportOptions): Promise<ExportResult> => {
    const validation = validateExportData();
    if (!validation.isValid) {
      const error = new Error(validation.errors.join(', '));
      onExportError?.(error);
      return {
        success: false,
        format: options.format,
        rowsExported: 0,
        error: error.message
      };
    }

    setIsExporting(true);
    setExportStatus('preparing');
    setExportProgress(0);
    onExportStart?.();

    try {
      const exportableData = getExportableData();
      const visibleFields = getVisibleFields();
      const filename = options.filename || generateFilename(options.format);
      
      setExportStatus('exporting');
      setExportProgress(25);

      let result: ExportResult;
      
      switch (options.format) {
        case 'csv':
          result = await exportToCSV({ ...options, filename });
          break;
        case 'excel':
          result = await exportToExcel({ ...options, filename });
          break;
        case 'json':
          result = await exportToJSON({ ...options, filename });
          break;
        case 'pdf':
          result = await exportToPDF({ ...options, filename });
          break;
        case 'txt':
          result = await exportToTXT({ ...options, filename });
          break;
        default:
          throw new Error(`不支持的導出格式: ${options.format}`);
      }

      setExportProgress(100);
      setExportStatus('completed');
      setLastExportResult(result);
      onExportComplete?.(result);
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '導出失敗';
      setExportStatus('error');
      const result: ExportResult = {
        success: false,
        format: options.format,
        rowsExported: 0,
        error: errorMessage
      };
      setLastExportResult(result);
      onExportError?.(error as Error);
      return result;
    } finally {
      setIsExporting(false);
    }
  }, [validateExportData, getExportableData, getVisibleFields, generateFilename, onExportStart, onExportComplete, onExportError]);

  // 導出為 CSV
  const exportToCSV = useCallback(async (options: Partial<ExportOptions> = {}): Promise<ExportResult> => {
    const exportableData = getExportableData();
    const visibleFields = getVisibleFields();
    const filename = options.filename || generateFilename('csv');
    
    const csvContent = convertToCSV(exportableData, visibleFields);
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    const result: ExportResult = {
      success: true,
      filename,
      blob,
      size: blob.size,
      format: 'csv',
      rowsExported: exportableData.length
    };
    
    downloadFile(blob, filename);
    return result;
  }, [getExportableData, getVisibleFields, generateFilename, convertToCSV, downloadFile]);

  // 導出為 Excel
  const exportToExcel = useCallback(async (options: Partial<ExportOptions> = {}): Promise<ExportResult> => {
    // 這裡需要集成 Excel 庫，如 xlsx 或 exceljs
    // 暫時返回 CSV 格式作為替代
    console.warn('Excel 導出功能需要集成 Excel 庫，暫時使用 CSV 格式');
    return exportToCSV(options);
  }, [exportToCSV]);

  // 導出為 JSON
  const exportToJSON = useCallback(async (options: Partial<ExportOptions> = {}): Promise<ExportResult> => {
    const exportableData = getExportableData();
    const visibleFields = getVisibleFields();
    const filename = options.filename || generateFilename('json');
    
    const jsonContent = convertToJSON(exportableData, visibleFields);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    
    const result: ExportResult = {
      success: true,
      filename,
      blob,
      size: blob.size,
      format: 'json',
      rowsExported: exportableData.length
    };
    
    downloadFile(blob, filename);
    return result;
  }, [getExportableData, getVisibleFields, generateFilename, convertToJSON, downloadFile]);

  // 導出為 PDF
  const exportToPDF = useCallback(async (options: Partial<ExportOptions> = {}): Promise<ExportResult> => {
    // 這裡需要集成 PDF 庫，如 jsPDF 或 html2pdf
    console.warn('PDF 導出功能需要集成 PDF 庫');
    throw new Error('PDF 導出功能尚未實現');
  }, []);

  // 導出為 TXT
  const exportToTXT = useCallback(async (options: Partial<ExportOptions> = {}): Promise<ExportResult> => {
    const exportableData = getExportableData();
    const visibleFields = getVisibleFields();
    const filename = options.filename || generateFilename('txt');
    
    const txtContent = convertToTXT(exportableData, visibleFields);
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
    
    const result: ExportResult = {
      success: true,
      filename,
      blob,
      size: blob.size,
      format: 'txt',
      rowsExported: exportableData.length
    };
    
    downloadFile(blob, filename);
    return result;
  }, [getExportableData, getVisibleFields, generateFilename, convertToTXT, downloadFile]);

  // 更新導出配置
  const updateExportConfig = useCallback((updates: Partial<ExportConfig<T>>) => {
    // 這裡可以實現配置更新邏輯
    console.log('更新導出配置:', updates);
  }, []);

  // 切換字段可見性
  const toggleFieldVisibility = useCallback((fieldKey: string) => {
    // 這裡可以實現字段可見性切換邏輯
    console.log('切換字段可見性:', fieldKey);
  }, []);

  // 設置字段轉換函數
  const setFieldTransform = useCallback((fieldKey: string, transform: (value: any, row: any) => any) => {
    // 這裡可以實現字段轉換函數設置邏輯
    console.log('設置字段轉換函數:', fieldKey, transform);
  }, []);

  // 批量導出多種格式
  const exportMultipleFormats = useCallback(async (formats: ExportFormat[], options: Partial<ExportOptions> = {}): Promise<ExportResult[]> => {
    const results: ExportResult[] = [];
    
    for (const format of formats) {
      try {
        const result = await exportData({ ...options, format });
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          format,
          rowsExported: 0,
          error: error instanceof Error ? error.message : '導出失敗'
        });
      }
    }
    
    return results;
  }, [exportData]);

  // 分頁導出
  const exportWithPagination = useCallback(async (options: ExportOptions & { pageSize: number }): Promise<ExportResult[]> => {
    const { pageSize, ...exportOptions } = options;
    const exportableData = getExportableData();
    const totalPages = Math.ceil(exportableData.length / pageSize);
    const results: ExportResult[] = [];
    
    for (let page = 0; page < totalPages; page++) {
      const startIndex = page * pageSize;
      const endIndex = startIndex + pageSize;
      const pageData = exportableData.slice(startIndex, endIndex);
      
      // 創建臨時配置用於分頁導出
      const tempConfig = { ...config };
      const filename = `${exportOptions.filename || 'export'}_page_${page + 1}`;
      
      try {
        const result = await exportData({ ...exportOptions, filename });
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          format: exportOptions.format,
          rowsExported: 0,
          error: error instanceof Error ? error.message : '導出失敗'
        });
      }
    }
    
    return results;
  }, [exportData, getExportableData, config]);

  return {
    isExporting,
    exportStatus,
    exportProgress,
    lastExportResult,
    exportData,
    exportToCSV,
    exportToExcel,
    exportToJSON,
    exportToPDF,
    exportToTXT,
    updateExportConfig,
    toggleFieldVisibility,
    setFieldTransform,
    getExportableData,
    getVisibleFields,
    validateExportData,
    generateFilename,
    downloadFile,
    exportMultipleFormats,
    exportWithPagination
  };
}

export default useExport;
