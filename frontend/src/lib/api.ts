/**
 * MindMintra API Client
 * Handles communication with the FastAPI backend.
 */

const API_BASE_URL = "http://127.0.0.1:8000";

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("mindmintra_token");
  
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(error.detail || "Request failed");
  }

  return response.json();
}

export const api = {
  auth: {
    login: (data: any) => request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    register: (data: any) => request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    getMe: () => request<any>("/users/me"),
  },
  chat: {
    getConversations: () => request<any[]>("/chat/conversations"),
    getMessages: (id: string) => request<any[]>("/chat/conversations/" + id),
    sendMessage: (content: string, conversationId?: string) => 
      request("/chat/message", { method: "POST", body: JSON.stringify({ content, conversation_id: conversationId }) }),
    deleteConversation: (id: string) => request("/chat/conversations/" + id, { method: "DELETE" }),
  },
  mood: {
    log: (data: { score: number; label: string; note?: string }) => 
      request("/mood/log", { method: "POST", body: JSON.stringify(data) }),
    getToday: () => request<any>("/mood/today"),
    getHistory: (limit = 30) => request<any[]>("/mood/history?limit=" + limit),
    getWeekly: () => request<any[]>("/mood/weekly"),
  },
  journal: {
    getEntries: () => request<any[]>("/journal/entries"),
    createEntry: (data: { content: string; mood_at_time?: number; tags?: string[] }) => 
      request("/journal/entry", { method: "POST", body: JSON.stringify(data) }),
    editEntry: (id: string, data: { content: string; mood_at_time?: number; tags?: string[] }) => 
      request("/journal/entries/" + id, { method: "PUT", body: JSON.stringify(data) }),
    deleteEntry: (id: string) => request("/journal/entries/" + id, { method: "DELETE" }),
  },
  analytics: {
    getOverview: () => request<any>("/analytics/overview"),
    getTrends: (days = 30) => request<any[]>("/analytics/trends?days=" + days),
    getHeatmap: () => request<any>("/analytics/heatmap"),
    getInsights: () => request<any[]>("/analytics/insights"),
  },
  recommendations: {
    getDaily: () => request<any[]>("/recommendations/daily"),
  },
  wellness: {
    log: (data: { type: string; value: number | string; meta?: any }) => 
      request("/wellness/log", { method: "POST", body: JSON.stringify(data) }),
    getToday: () => request<any>("/wellness/today"),
    getHistory: (limit = 30) => request<any[]>("/wellness/history?limit=" + limit),
  },
  reports: {
    generate: () => request("/reports/generate", { method: "POST" }),
    getPdf: (id: string) => fetch(`${API_BASE_URL}/reports/${id}/pdf`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("mindmintra_token")}` }
    }).then(res => res.blob()),
  },
  voice: {
    transcribe: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const token = localStorage.getItem("mindmintra_token");
      return fetch(`${API_BASE_URL}/voice/transcript`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      }).then(res => res.json() as Promise<any>);
    }
  }
};
