const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface RequestOptions extends RequestInit {
  token?: string;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; user: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: (token: string) =>
    request<any>('/api/auth/profile', { token }),
};

// Users API
export const usersApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    return request<any>(`/api/users?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/users/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/users', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/users/${id}`, {
      method: 'DELETE',
      token,
    }),

  resetPassword: (token: string, id: string, newPassword: string) =>
    request<any>(`/api/users/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
      token,
    }),
};

// Organizations API
export const organizationsApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string; serviceType?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.serviceType) searchParams.set('serviceType', params.serviceType);
    return request<any>(`/api/organizations?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/organizations/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/organizations', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/organizations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/organizations/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Cases API
export const casesApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; status?: string; serviceType?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.status) searchParams.set('status', params.status);
    if (params?.serviceType) searchParams.set('serviceType', params.serviceType);
    return request<any>(`/api/cases?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/cases/${id}`, { token }),

  getStatistics: (token: string) =>
    request<any>('/api/cases/statistics', { token }),

  create: (token: string, data: any) =>
    request<any>('/api/cases', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/cases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  updateStatus: (token: string, id: string, status: string) =>
    request<any>(`/api/cases/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
      token,
    }),

  assign: (token: string, id: string, organizationId: string) =>
    request<any>(`/api/cases/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ organizationId }),
      token,
    }),

  close: (token: string, id: string) =>
    request<any>(`/api/cases/${id}/close`, {
      method: 'PUT',
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/cases/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Medical Organizations API
export const medicalOrganizationsApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string; type?: string; vaccine?: string; service?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.type) searchParams.set('type', params.type);
    if (params?.vaccine) searchParams.set('vaccine', params.vaccine);
    if (params?.service) searchParams.set('service', params.service);
    return request<any>(`/api/medical-organizations?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/medical-organizations/${id}`, { token }),

  getTypes: (token: string) =>
    request<any>('/api/medical-organizations/types', { token }),

  create: (token: string, data: any) =>
    request<any>('/api/medical-organizations', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/medical-organizations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/medical-organizations/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Categories API
export const categoriesApi = {
  getTree: (token: string) =>
    request<any>('/api/categories', { token }),

  getById: (token: string, id: string) =>
    request<any>(`/api/categories/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/categories/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Articles API
export const articlesApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string; categoryId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.categoryId) searchParams.set('categoryId', params.categoryId);
    return request<any>(`/api/articles?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/articles/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/articles', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/articles/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Chatbot Rules API
export const chatbotRulesApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string; isEnabled?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.isEnabled !== undefined) searchParams.set('isEnabled', String(params.isEnabled));
    return request<any>(`/api/chatbot-rules?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/chatbot-rules/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/chatbot-rules', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  update: (token: string, id: string, data: any) =>
    request<any>(`/api/chatbot-rules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  toggle: (token: string, id: string) =>
    request<any>(`/api/chatbot-rules/${id}/toggle`, {
      method: 'PUT',
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/chatbot-rules/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Measurements API
export const measurementsApi = {
  getUsers: (token: string, params?: { page?: number; limit?: number; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    return request<any>(`/api/measurements/users?${searchParams}`, { token });
  },

  getByUser: (token: string, userId: string, type?: string) => {
    const searchParams = new URLSearchParams();
    if (type) searchParams.set('type', type);
    return request<any>(`/api/measurements/users/${userId}?${searchParams}`, { token });
  },

  create: (token: string, data: any) =>
    request<any>('/api/measurements', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/measurements/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// BSRS API
export const bsrsApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    return request<any>(`/api/bsrs?${searchParams}`, { token });
  },

  getById: (token: string, id: string) =>
    request<any>(`/api/bsrs/${id}`, { token }),

  create: (token: string, data: any) =>
    request<any>('/api/bsrs', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<any>(`/api/bsrs/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Audit Logs API
export const auditLogsApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; action?: string; userId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.action) searchParams.set('action', params.action);
    if (params?.userId) searchParams.set('userId', params.userId);
    return request<any>(`/api/audit-logs?${searchParams}`, { token });
  },
};

// Dashboard API
export const dashboardApi = {
  getStatistics: (token: string) =>
    request<any>('/api/dashboard/statistics', { token }),

  getSatisfaction: (token: string) =>
    request<any>('/api/dashboard/satisfaction', { token }),

  getServiceDays: (token: string) =>
    request<any>('/api/dashboard/service-days', { token }),
};
