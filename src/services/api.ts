import { User, Scan, Article, Notification, AuditLog, SystemLog, ChatSession, ThreatStats, ScanType, SavedLogin } from '../types';

const API_BASE = ''; // Express endpoints are self-hosted on the same domain/port

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json'
  };
  const token = localStorage.getItem('securai_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = data?.error || `API Error: ${response.status} ${response.statusText}`;
    throw new Error(error);
  }

  return data as T;
}

export const api = {
  // Authentication
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await handleResponse<{ token: string; user: User }>(res);
    localStorage.setItem('securai_token', data.token);
    return data;
  },

  async register(username: string, email: string, password: string, organization?: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, organization })
    });
    const data = await handleResponse<{ token: string; user: User }>(res);
    localStorage.setItem('securai_token', data.token);
    return data;
  },

  async getCurrentUser(): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<{ user: User }>(res);
  },

  logout(): void {
    localStorage.removeItem('securai_token');
  },

  // User profile update
  async updateProfile(username: string, email: string, organization?: string, newPassword?: string): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/api/user/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ username, email, organization, newPassword })
    });
    return handleResponse<{ user: User }>(res);
  },

  // Statistics
  async getStats(): Promise<ThreatStats> {
    const res = await fetch(`${API_BASE}/api/stats`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<ThreatStats>(res);
  },

  // Notifications
  async getNotifications(): Promise<Notification[]> {
    const res = await fetch(`${API_BASE}/api/notifications`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<Notification[]>(res);
  },

  async readAllNotifications(): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/notifications/read-all`, {
      method: 'POST',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async readNotification(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/notifications/${id}/read`, {
      method: 'POST',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Scans History
  async getScans(): Promise<Scan[]> {
    const res = await fetch(`${API_BASE}/api/scans`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<Scan[]>(res);
  },

  async deleteScan(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/scans/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Scanning triggers
  async scanUrl(url: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/url`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ url })
    });
    return handleResponse<Scan>(res);
  },

  async scanEmail(emailText: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/email`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ emailText })
    });
    return handleResponse<Scan>(res);
  },

  async scanPassword(password: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ password })
    });
    return handleResponse<Scan>(res);
  },

  async scanMalware(fileName: string, fileSize: string, mimeType?: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/malware`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ fileName, fileSize, mimeType })
    });
    return handleResponse<Scan>(res);
  },

  async scanPdf(fileName: string, fileSize: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/pdf`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ fileName, fileSize })
    });
    return handleResponse<Scan>(res);
  },

  async scanImage(fileName: string, fileSize: string, mimeType?: string, base64Image?: string): Promise<Scan> {
    const res = await fetch(`${API_BASE}/api/scan/image`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ fileName, fileSize, mimeType, base64Image })
    });
    return handleResponse<Scan>(res);
  },

  // Awareness Hub
  async getArticles(): Promise<Article[]> {
    const res = await fetch(`${API_BASE}/api/articles`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<Article[]>(res);
  },

  async getArticleById(id: string): Promise<Article> {
    const res = await fetch(`${API_BASE}/api/articles/${id}`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<Article>(res);
  },

  async createArticle(article: Omit<Article, 'id' | 'createdAt'>): Promise<Article> {
    const res = await fetch(`${API_BASE}/api/articles`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(article)
    });
    return handleResponse<Article>(res);
  },

  async updateArticle(id: string, article: Partial<Omit<Article, 'id' | 'createdAt'>>): Promise<Article> {
    const res = await fetch(`${API_BASE}/api/articles/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(article)
    });
    return handleResponse<Article>(res);
  },

  async deleteArticle(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/articles/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Chat Assistant
  async getSessions(): Promise<ChatSession[]> {
    const res = await fetch(`${API_BASE}/api/assistant/sessions`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<ChatSession[]>(res);
  },

  async createSession(title?: string): Promise<ChatSession> {
    const res = await fetch(`${API_BASE}/api/assistant/sessions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ title })
    });
    return handleResponse<ChatSession>(res);
  },

  async sendChatMessage(sessionId: string, text: string): Promise<ChatSession> {
    const res = await fetch(`${API_BASE}/api/assistant/sessions/${sessionId}/message`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ text })
    });
    return handleResponse<ChatSession>(res);
  },

  async deleteSession(sessionId: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/assistant/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Admin Panels
  async getAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch(`${API_BASE}/api/admin/audit-logs`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<AuditLog[]>(res);
  },

  async getSystemLogs(): Promise<SystemLog[]> {
    const res = await fetch(`${API_BASE}/api/admin/system-logs`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<SystemLog[]>(res);
  },

  // Saved Logins & Work Vault
  async getSavedLogins(): Promise<SavedLogin[]> {
    const res = await fetch(`${API_BASE}/api/logins`, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse<SavedLogin[]>(res);
  },

  async addSavedLogin(data: Omit<SavedLogin, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<SavedLogin> {
    const res = await fetch(`${API_BASE}/api/logins`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<SavedLogin>(res);
  },

  async updateSavedLogin(id: string, data: Partial<Omit<SavedLogin, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<SavedLogin> {
    const res = await fetch(`${API_BASE}/api/logins/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<SavedLogin>(res);
  },

  async deleteSavedLogin(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/api/logins/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean }>(res);
  }
};
