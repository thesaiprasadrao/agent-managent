import axios from 'axios';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,  
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,  
});
api.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔗 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);
api.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }
    return response;
  },
  (error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error(`❌ API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data);
    }
    if (!error.response) {
      console.error('Network Error:', error.message);
      throw new Error('Network error. Please check your connection and try again.');
    }
    if (error.response.status === 401) {
      console.warn('Unauthorized request detected');
    }
    return Promise.reject(error);
  }
);
export const loginAdmin = async (credentials) => {
  try {
    const response = await api.post('/api/auth/login', credentials);
    return {
      success: true,
      user: response.data.user,
      message: response.data.message
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
    throw new Error(errorMessage);
  }
};
export const logoutAdmin = async () => {
  try {
    const response = await api.post('/api/auth/logout');
    return {
      success: true,
      message: response.data.message
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Logout failed. Please try again.';
    throw new Error(errorMessage);
  }
};
export const getCurrentUser = async () => {
  try {
    const response = await api.get('/api/auth/me');
    return {
      success: true,
      user: response.data.user
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to get user information.';
    throw new Error(errorMessage);
  }
};
export const verifyAuth = async () => {
  try {
    const response = await api.get('/api/auth/verify');
    return {
      success: true,
      authenticated: response.data.authenticated,
      role: response.data.role
    };
  } catch (error) {
    return {
      success: false,
      authenticated: false,
      role: null
    };
  }
};
export const healthCheck = async () => {
  try {
    const response = await api.get('/api/health');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Server health check failed.';
    throw new Error(errorMessage);
  }
};
export const distributeTasks = async () => {
  try {
    const response = await api.post('/api/tasks/distribute');
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to distribute tasks. Please try again.';
    throw new Error(errorMessage);
  }
};
export const getTaskStats = async () => {
  try {
    const response = await api.get('/api/tasks/stats');
    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to get task statistics.';
    throw new Error(errorMessage);
  }
};
export const getAllTasksForExport = async () => {
  try {
    const response = await api.get('/api/tasks/export');
    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to get tasks for export.';
    throw new Error(errorMessage);
  }
};
export const fixTaskTimestamps = async () => {
  try {
    const response = await api.post('/api/tasks/fix-timestamps');
    return {
      success: true,
      message: response.data.message,
      data: response.data.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fix task timestamps.';
    throw new Error(errorMessage);
  }
};
export const fixTaskStatus = async () => {
  try {
    const response = await api.post('/api/tasks/fix-status');
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to fix task status.';
    throw new Error(errorMessage);
  }
};
export const getAgentDashboard = async () => {
  try {
    const response = await api.get('/api/agents/dashboard');
    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to get agent dashboard data.';
    throw new Error(errorMessage);
  }
};
export const getAgentTasks = async (agentId, params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const url = `/api/agents/${agentId}/tasks${queryParams ? `?${queryParams}` : ''}`;
    const response = await api.get(url);
    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to get agent tasks.';
    throw new Error(errorMessage);
  }
};
export const updateTaskStatus = async (taskId, status) => {
  try {
    const response = await api.put(`/api/tasks/${taskId}/status`, { status });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to update task status.';
    throw new Error(errorMessage);
  }
};
export const handleApiError = (error) => {
  if (error.response) {
    return error.response.data?.message || 'An error occurred. Please try again.';
  } else if (error.request) {
    return 'Network error. Please check your connection and try again.';
  } else {
    return error.message || 'An unexpected error occurred.';
  }
};
export default api;
