import { useCallback } from 'react';

interface ApiConfig {
  baseURL?: string;
  headers?: Record<string, string>;
  timeout?: number;
}

interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}

interface UseApiReturn {
  get: <T = any>(url: string, config?: ApiConfig) => Promise<ApiResponse<T>>;
  post: <T = any>(url: string, data?: any, config?: ApiConfig) => Promise<ApiResponse<T>>;
  put: <T = any>(url: string, data?: any, config?: ApiConfig) => Promise<ApiResponse<T>>;
  delete: <T = any>(url: string, config?: ApiConfig) => Promise<ApiResponse<T>>;
  patch: <T = any>(url: string, data?: any, config?: ApiConfig) => Promise<ApiResponse<T>>;
}

export function useApi(baseConfig: ApiConfig = {}): UseApiReturn {
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const getFullUrl = useCallback((url: string) => {
    if (url.startsWith('http')) {
      return url;
    }
    const baseURL = baseConfig.baseURL || 'http://localhost:3000/api';
    return `${baseURL}${url.startsWith('/') ? url : `/${url}`}`;
  }, [baseConfig.baseURL]);

  const createRequest = useCallback(async (
    url: string,
    options: RequestInit = {},
    config: ApiConfig = {}
  ): Promise<ApiResponse> => {
    const fullUrl = getFullUrl(url);
    const authHeaders = getAuthHeaders();
    
    const requestConfig: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...baseConfig.headers,
        ...config.headers,
        ...options.headers,
      } as Record<string, string>,
      ...options,
    };

    const response = await fetch(fullUrl, requestConfig);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
    };
  }, [getFullUrl, getAuthHeaders, baseConfig]);

  const get = useCallback(<T = any>(url: string, config?: ApiConfig) => {
    return createRequest(url, { method: 'GET' }, config) as Promise<ApiResponse<T>>;
  }, [createRequest]);

  const post = useCallback(<T = any>(url: string, data?: any, config?: ApiConfig) => {
    return createRequest(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }, config) as Promise<ApiResponse<T>>;
  }, [createRequest]);

  const put = useCallback(<T = any>(url: string, data?: any, config?: ApiConfig) => {
    return createRequest(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }, config) as Promise<ApiResponse<T>>;
  }, [createRequest]);

  const delete_ = useCallback(<T = any>(url: string, config?: ApiConfig) => {
    return createRequest(url, { method: 'DELETE' }, config) as Promise<ApiResponse<T>>;
  }, [createRequest]);

  const patch = useCallback(<T = any>(url: string, data?: any, config?: ApiConfig) => {
    return createRequest(url, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }, config) as Promise<ApiResponse<T>>;
  }, [createRequest]);

  return {
    get,
    post,
    put,
    delete: delete_,
    patch,
  };
}
