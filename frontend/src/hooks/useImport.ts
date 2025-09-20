import { useState, useCallback, useMemo } from 'react';

export type ImportFormat = 'csv' | 'excel' | 'json' | 'txt';
export type ImportStatus = 'idle' | 'reading' | 'parsing' | 'validating' | 'importing' | 'completed' | 'error';

export interface ImportField {
  key: string;
  label: string;
  required: boolean;
  type: 'string' | 'number' | 'date' | 'boolean' | 'array' | 'object';
  validator?: (value: any) => boolean | string;
  transform?: (value: any) => any;
  defaultValue?: any;
}

export interface ImportConfig<T = any> {
  fields: ImportField[];
  allowPartialImport?: boolean;
  skipEmptyRows?: boolean;
  maxRows?: number;
  dateFormat?: string;
  numberFormat?: string;
  encoding?: string;
  delimiter?: string;
  quoteChar?: string;
}

export interface ImportOptions {
  format: ImportFormat;
  allowPartialImport?: boolean;
  skipEmptyRows?: boolean;
  maxRows?: number;
  dateFormat?: string;
  numberFormat?: string;
  encoding?: string;
  delimiter?: string;
  quoteChar?: string;
}

export interface ImportResult<T = any> {
  success: boolean;
  totalRows: number;
  importedRows: number;
  skippedRows: number;
  errorRows: number;
  data: T[];
  errors: ImportError[];
  warnings: string[];
  filename?: string;
  size?: number;
}

export interface ImportError {
  row: number;
  field: string;
  value: any;
  message: string;
  type: 'validation' | 'parsing' | 'transformation';
}

export interface UseImportOptions<T = any> {
  config?: ImportConfig<T>;
  onImportStart?: () => void;
  onImportProgress?: (progress: number) => void;
  onImportComplete?: (result: ImportResult<T>) => void;
  onImportError?: (error: Error) => void;
}

export interface UseImportReturn<T = any> {
  // 狀態
  isImporting: boolean;
  importStatus: ImportStatus;
  importProgress: number;
  lastImportResult?: ImportResult<T>;
  
  // 導入方法
  importFile: (file: File, options: ImportOptions) => Promise<ImportResult<T>>;
  importFromCSV: (file: File, options?: Partial<ImportOptions>) => Promise<ImportResult<T>>;
  importFromExcel: (file: File, options?: Partial<ImportOptions>) => Promise<ImportResult<T>>;
  importFromJSON: (file: File, options?: Partial<ImportOptions>) => Promise<ImportResult<T>>;
  importFromTXT: (file: File, options?: Partial<ImportOptions>) => Promise<ImportResult<T>>;
  
  // 配置管理
  updateImportConfig: (updates: Partial<ImportConfig<T>>) => void;
  addImportField: (field: ImportField) => void;
  removeImportField: (fieldKey: string) => void;
  updateImportField: (fieldKey: string, updates: Partial<ImportField>) => void;
  
  // 工具方法
  validateImportData: (data: any[]) => { isValid: boolean; errors: ImportError[]; warnings: string[] };
  transformImportData: (data: any[]) => T[];
  getFieldMapping: (headers: string[]) => Record<string, string>;
  parseCSV: (content: string, options: ImportOptions) => any[];
  parseJSON: (content: string) => any[];
  parseTXT: (content: string, options: ImportOptions) => any[];
  
  // 預覽和驗證
  previewFile: (file: File, options: ImportOptions) => Promise<{ headers: string[]; preview: any[]; totalRows: number }>;
  validateFile: (file: File, options: ImportOptions) => Promise<{ isValid: boolean; errors: ImportError[]; warnings: string[] }>;
}

export function useImport<T = any>(options: UseImportOptions<T> = {}): UseImportReturn<T> {
  const {
    config = { fields: [] },
    onImportStart,
    onImportProgress,
    onImportComplete,
    onImportError
  } = options;

  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<ImportStatus>('idle');
  const [importProgress, setImportProgress] = useState(0);
  const [lastImportResult, setLastImportResult] = useState<ImportResult<T>>();

  // 驗證導入數據
  const validateImportData = useCallback((data: any[]): { isValid: boolean; errors: ImportError[]; warnings: string[] } => {
    const errors: ImportError[] = [];
    const warnings: string[] = [];
    
    data.forEach((row, rowIndex) => {
      config.fields.forEach(field => {
        const value = row[field.key];
        
        // 檢查必填字段
        if (field.required && (value === null || value === undefined || value === '')) {
          errors.push({
            row: rowIndex + 1,
            field: field.key,
            value,
            message: `${field.label} 是必填字段`,
            type: 'validation'
          });
        }
        
        // 檢查類型
        if (value !== null && value !== undefined && value !== '') {
          let isValidType = true;
          
          switch (field.type) {
            case 'number':
              isValidType = !isNaN(Number(value));
              break;
            case 'date':
              isValidType = !isNaN(new Date(value).getTime());
              break;
            case 'boolean':
              isValidType = typeof value === 'boolean' || ['true', 'false', '0', '1'].includes(String(value).toLowerCase());
              break;
            case 'array':
              isValidType = Array.isArray(value);
              break;
            case 'object':
              isValidType = typeof value === 'object' && !Array.isArray(value);
              break;
          }
          
          if (!isValidType) {
            errors.push({
              row: rowIndex + 1,
              field: field.key,
              value,
              message: `${field.label} 類型不匹配，期望 ${field.type}`,
              type: 'validation'
            });
          }
        }
        
        // 自定義驗證
        if (field.validator && value !== null && value !== undefined && value !== '') {
          const validationResult = field.validator(value);
          if (validationResult !== true) {
            errors.push({
              row: rowIndex + 1,
              field: field.key,
              value,
              message: typeof validationResult === 'string' ? validationResult : `${field.label} 驗證失敗`,
              type: 'validation'
            });
          }
        }
      });
    });
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }, [config.fields]);

  // 轉換導入數據
  const transformImportData = useCallback((data: any[]): T[] => {
    return data.map(row => {
      const transformedRow: Record<string, any> = {};
      
      config.fields.forEach(field => {
        let value = row[field.key];
        
        // 應用默認值
        if ((value === null || value === undefined || value === '') && field.defaultValue !== undefined) {
          value = field.defaultValue;
        }
        
        // 應用轉換函數
        if (field.transform && value !== null && value !== undefined && value !== '') {
          value = field.transform(value);
        }
        
        // 類型轉換
        if (value !== null && value !== undefined && value !== '') {
          switch (field.type) {
            case 'number':
              value = Number(value);
              break;
            case 'date':
              value = new Date(value);
              break;
            case 'boolean':
              if (typeof value === 'string') {
                value = ['true', '1'].includes(value.toLowerCase());
              }
              break;
          }
        }
        
        transformedRow[field.key] = value;
      });
      
      return transformedRow as T;
    });
  }, [config.fields]);

  // 獲取字段映射
  const getFieldMapping = useCallback((headers: string[]): Record<string, string> => {
    const mapping: Record<string, string> = {};
    
    headers.forEach(header => {
      const field = config.fields.find(f => 
        f.label.toLowerCase() === header.toLowerCase() ||
        f.key.toLowerCase() === header.toLowerCase()
      );
      
      if (field) {
        mapping[header] = field.key;
      }
    });
    
    return mapping;
  }, [config.fields]);

  // 解析 CSV 內容
  const parseCSV = useCallback((content: string, options: ImportOptions): any[] => {
    const delimiter = options.delimiter || ',';
    const quoteChar = options.quoteChar || '"';
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(delimiter).map(header => 
      header.trim().replace(new RegExp(`^${quoteChar}|${quoteChar}$`, 'g'), '')
    );
    
    const data: any[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      
      const values = line.split(delimiter);
      const row: Record<string, any> = {};
      
      headers.forEach((header, index) => {
        let value = values[index] || '';
        value = value.trim().replace(new RegExp(`^${quoteChar}|${quoteChar}$`, 'g'), '');
        row[header] = value;
      });
      
      data.push(row);
    }
    
    return data;
  }, []);

  // 解析 JSON 內容
  const parseJSON = useCallback((content: string): any[] => {
    try {
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
      throw new Error('JSON 格式無效');
    }
  }, []);

  // 解析 TXT 內容
  const parseTXT = useCallback((content: string, options: ImportOptions): any[] => {
    const delimiter = options.delimiter || '\t';
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(delimiter).map(header => header.trim());
    
    const data: any[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      
      const values = line.split(delimiter);
      const row: Record<string, any> = {};
      
      headers.forEach((header, index) => {
        row[header] = (values[index] || '').trim();
      });
      
      data.push(row);
    }
    
    return data;
  }, []);

  // 通用導入方法
  const importFile = useCallback(async (file: File, options: ImportOptions): Promise<ImportResult<T>> => {
    setIsImporting(true);
    setImportStatus('reading');
    setImportProgress(0);
    onImportStart?.();

    try {
      const content = await file.text();
      setImportProgress(25);
      setImportStatus('parsing');
      
      let rawData: any[];
      
      switch (options.format) {
        case 'csv':
          rawData = parseCSV(content, options);
          break;
        case 'excel':
          // Excel 解析需要特殊處理，暫時使用 CSV 解析
          rawData = parseCSV(content, options);
          break;
        case 'json':
          rawData = parseJSON(content);
          break;
        case 'txt':
          rawData = parseTXT(content, options);
          break;
        default:
          throw new Error(`不支持的導入格式: ${options.format}`);
      }
      
      setImportProgress(50);
      setImportStatus('validating');
      
      // 驗證數據
      const validation = validateImportData(rawData);
      
      if (!validation.isValid && !options.allowPartialImport) {
        throw new Error(`數據驗證失敗: ${validation.errors.length} 個錯誤`);
      }
      
      setImportProgress(75);
      setImportStatus('importing');
      
      // 轉換數據
      const transformedData = transformImportData(rawData);
      
      // 計算統計信息
      const totalRows = rawData.length;
      const importedRows = transformedData.length;
      const skippedRows = totalRows - importedRows;
      const errorRows = validation.errors.length;
      
      const result: ImportResult<T> = {
        success: true,
        totalRows,
        importedRows,
        skippedRows,
        errorRows,
        data: transformedData,
        errors: validation.errors,
        warnings: validation.warnings,
        filename: file.name,
        size: file.size
      };
      
      setImportProgress(100);
      setImportStatus('completed');
      setLastImportResult(result);
      onImportComplete?.(result);
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '導入失敗';
      setImportStatus('error');
      const result: ImportResult<T> = {
        success: false,
        totalRows: 0,
        importedRows: 0,
        skippedRows: 0,
        errorRows: 0,
        data: [],
        errors: [{
          row: 0,
          field: 'general',
          value: null,
          message: errorMessage,
          type: 'parsing'
        }],
        warnings: []
      };
      setLastImportResult(result);
      onImportError?.(error as Error);
      return result;
    } finally {
      setIsImporting(false);
    }
  }, [parseCSV, parseJSON, parseTXT, validateImportData, transformImportData, onImportStart, onImportComplete, onImportError]);

  // 導入 CSV 文件
  const importFromCSV = useCallback(async (file: File, options: Partial<ImportOptions> = {}): Promise<ImportResult<T>> => {
    return importFile(file, { format: 'csv', ...options });
  }, [importFile]);

  // 導入 Excel 文件
  const importFromExcel = useCallback(async (file: File, options: Partial<ImportOptions> = {}): Promise<ImportResult<T>> => {
    return importFile(file, { format: 'excel', ...options });
  }, [importFile]);

  // 導入 JSON 文件
  const importFromJSON = useCallback(async (file: File, options: Partial<ImportOptions> = {}): Promise<ImportResult<T>> => {
    return importFile(file, { format: 'json', ...options });
  }, [importFile]);

  // 導入 TXT 文件
  const importFromTXT = useCallback(async (file: File, options: Partial<ImportOptions> = {}): Promise<ImportResult<T>> => {
    return importFile(file, { format: 'txt', ...options });
  }, [importFile]);

  // 更新導入配置
  const updateImportConfig = useCallback((updates: Partial<ImportConfig<T>>) => {
    // 這裡可以實現配置更新邏輯
    console.log('更新導入配置:', updates);
  }, []);

  // 添加導入字段
  const addImportField = useCallback((field: ImportField) => {
    // 這裡可以實現字段添加邏輯
    console.log('添加導入字段:', field);
  }, []);

  // 移除導入字段
  const removeImportField = useCallback((fieldKey: string) => {
    // 這裡可以實現字段移除邏輯
    console.log('移除導入字段:', fieldKey);
  }, []);

  // 更新導入字段
  const updateImportField = useCallback((fieldKey: string, updates: Partial<ImportField>) => {
    // 這裡可以實現字段更新邏輯
    console.log('更新導入字段:', fieldKey, updates);
  }, []);

  // 預覽文件
  const previewFile = useCallback(async (file: File, options: ImportOptions): Promise<{ headers: string[]; preview: any[]; totalRows: number }> => {
    const content = await file.text();
    let rawData: any[];
    
    switch (options.format) {
      case 'csv':
        rawData = parseCSV(content, options);
        break;
      case 'json':
        rawData = parseJSON(content);
        break;
      case 'txt':
        rawData = parseTXT(content, options);
        break;
      default:
        rawData = [];
    }
    
    const headers = rawData.length > 0 ? Object.keys(rawData[0]) : [];
    const preview = rawData.slice(0, 10); // 只預覽前 10 行
    
    return {
      headers,
      preview,
      totalRows: rawData.length
    };
  }, [parseCSV, parseJSON, parseTXT]);

  // 驗證文件
  const validateFile = useCallback(async (file: File, options: ImportOptions): Promise<{ isValid: boolean; errors: ImportError[]; warnings: string[] }> => {
    const content = await file.text();
    let rawData: any[];
    
    switch (options.format) {
      case 'csv':
        rawData = parseCSV(content, options);
        break;
      case 'json':
        rawData = parseJSON(content);
        break;
      case 'txt':
        rawData = parseTXT(content, options);
        break;
      default:
        rawData = [];
    }
    
    return validateImportData(rawData);
  }, [parseCSV, parseJSON, parseTXT, validateImportData]);

  return {
    isImporting,
    importStatus,
    importProgress,
    lastImportResult,
    importFile,
    importFromCSV,
    importFromExcel,
    importFromJSON,
    importFromTXT,
    updateImportConfig,
    addImportField,
    removeImportField,
    updateImportField,
    validateImportData,
    transformImportData,
    getFieldMapping,
    parseCSV,
    parseJSON,
    parseTXT,
    previewFile,
    validateFile
  };
}

export default useImport;
