import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 請求攔截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('請求攔截器 - 當前 token:', token ? '存在' : '不存在');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('請求攔截器 - 已添加 Authorization header');
    }
    
    console.log('發送請求:', {
      url: config.url,
      method: config.method,
      data: config.data,
      headers: config.headers
    });
    
    return config;
  },
  (error) => {
    console.error('請求攔截器錯誤:', error);
    return Promise.reject(error);
  }
);

// 響應攔截器
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('收到響應:', {
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('響應錯誤:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    if (error.response?.status === 401) {
      console.log('檢測到 401 錯誤，清除 token 並重定向到登入頁面');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance; 