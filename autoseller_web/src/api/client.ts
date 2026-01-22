const API_BASE_URL = 'http://localhost:18001';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `HTTP error! status: ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  // Customers
  getCustomers: (params?: { temperature?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.temperature) searchParams.set('temperature', params.temperature);
    if (params?.search) searchParams.set('search', params.search);
    const query = searchParams.toString();
    return request<import('../types').Customer[]>(`/customers${query ? `?${query}` : ''}`);
  },

  getCustomer: (id: number) =>
    request<import('../types').Customer>(`/customers/${id}`),

  // Products
  getProducts: (params?: { category?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.search) searchParams.set('search', params.search);
    const query = searchParams.toString();
    return request<import('../types').Product[]>(`/products${query ? `?${query}` : ''}`);
  },

  getProduct: (id: number) =>
    request<import('../types').Product>(`/products/${id}`),

  // Strategies
  getStrategies: (params?: { is_active?: boolean; automation_level?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.is_active !== undefined) searchParams.set('is_active', String(params.is_active));
    if (params?.automation_level) searchParams.set('automation_level', params.automation_level);
    const query = searchParams.toString();
    return request<import('../types').Strategy[]>(`/strategies${query ? `?${query}` : ''}`);
  },

  getStrategy: (id: number) =>
    request<import('../types').Strategy>(`/strategies/${id}`),

  // Conversations
  getConversations: (params?: { customer_id?: number; stage?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.customer_id) searchParams.set('customer_id', String(params.customer_id));
    if (params?.stage) searchParams.set('stage', params.stage);
    const query = searchParams.toString();
    return request<import('../types').Conversation[]>(`/conversations${query ? `?${query}` : ''}`);
  },

  getConversation: (id: number) =>
    request<import('../types').Conversation>(`/conversations/${id}`),

  createConversation: (data: { customer_id: number; strategy_id?: number; product_ids: number[] }) =>
    request<import('../types').Conversation>('/conversations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  startCall: (id: number) =>
    request<import('../types').Conversation>(`/conversations/${id}/start`, { method: 'POST' }),

  endCall: (id: number) =>
    request<import('../types').Conversation>(`/conversations/${id}/end`, { method: 'POST' }),

  getCue: (id: number, customer_message: string) =>
    request<import('../types').CueResponse>(`/conversations/${id}/cue`, {
      method: 'POST',
      body: JSON.stringify({ conversation_id: id, customer_message }),
    }),

  // Dashboard
  getDailyBriefing: () =>
    request<import('../types').DailyBriefing>('/dashboard/briefing'),

  getDashboardStats: () =>
    request<import('../types').DashboardStats>('/dashboard/stats'),

  getSmartActions: () =>
    request<import('../types').SmartAction[]>('/dashboard/actions'),

  // Personas
  getPersonas: () =>
    request<import('../types').Persona[]>('/personas'),

  getPersona: (id: string) =>
    request<import('../types').Persona>(`/personas/${id}`),

  // Config
  getAutomationLevels: () =>
    request<import('../types').AutomationLevelConfig[]>('/config/automation-levels'),

  getSimulatedResponses: () =>
    request<string[]>('/config/simulated-responses'),

  getDemoMessages: () =>
    request<import('../types').DemoMessage[]>('/config/demo-messages'),

  getMenuItems: () =>
    request<import('../types').MenuItem[]>('/config/menu-items'),

  // Agent
  agentChat: (data: import('../types').AgentChatRequest) =>
    request<import('../types').AgentChatResponse>('/agent/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  analyzeIntent: (intent: string) =>
    request<import('../types').IntentAnalysisResponse>('/agent/analyze-intent', {
      method: 'POST',
      body: JSON.stringify({ intent }),
    }),
};

export default api;
