import type {
  User,
  LawyerProfile,
  ClientProfile,
  Appointment,
  LegalCase,
  FeePhase,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  VerificationHistoryRecord,
} from '../../shared/types';

const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(data?.error || `请求失败 (${res.status})`);
  }
  return data as T;
}

export const authApi = {
  login: (data: LoginRequest) => request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: RegisterRequest) => request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request<{ user: User; profile?: LawyerProfile | ClientProfile }>('/auth/me'),
};

export const lawyerApi = {
  list: (params?: { area?: string; region?: string; feeType?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return request<Array<{ user: User; profile: LawyerProfile }>>(`/lawyers${qs}`);
  },
  get: (id: string) => request<{ user: User; profile: LawyerProfile }>(`/lawyers/${id}`),
  updateProfile: (data: Partial<LawyerProfile>) =>
    request<LawyerProfile>('/lawyers/profile', { method: 'PUT', body: JSON.stringify(data) }),
  verify: (licenseImage: string) =>
    request<LawyerProfile>('/lawyers/verify', { method: 'POST', body: JSON.stringify({ licenseImage }) }),
};

export const appointmentApi = {
  list: () => request<Appointment[]>('/appointments'),
  get: (id: string) => request<Appointment>(`/appointments/${id}`),
  create: (data: Partial<Appointment>) =>
    request<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Appointment>) =>
    request<Appointment>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

export const caseApi = {
  list: () => request<LegalCase[]>('/cases'),
  history: () => request<{ appointments: Appointment[]; cases: LegalCase[] }>('/cases/history'),
  get: (id: string) => request<LegalCase>(`/cases/${id}`),
  create: (data: Partial<LegalCase>) =>
    request<LegalCase>('/cases', { method: 'POST', body: JSON.stringify(data) }),
  createFromAppointment: (appointmentId: string, title?: string) =>
    request<LegalCase>('/cases/from-appointment', { method: 'POST', body: JSON.stringify({ appointmentId, title }) }),
  update: (id: string, data: Partial<LegalCase>) =>
    request<LegalCase>(`/cases/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  accept: (id: string) => request<LegalCase>(`/cases/${id}/accept`, { method: 'PUT' }),
  addNode: (id: string, data: { title: string; date?: string; description?: string }) =>
    request<LegalCase>(`/cases/${id}/nodes`, { method: 'POST', body: JSON.stringify(data) }),
  updateNode: (caseId: string, nodeId: string, data: any) =>
    request<LegalCase>(`/cases/${caseId}/nodes/${nodeId}`, { method: 'PUT', body: JSON.stringify(data) }),
  addPhase: (caseId: string, data: Partial<FeePhase>) =>
    request<LegalCase>(`/cases/${caseId}/phases`, { method: 'POST', body: JSON.stringify(data) }),
  updatePhase: (caseId: string, phaseId: string, data: Partial<FeePhase>) =>
    request<LegalCase>(`/cases/${caseId}/phases/${phaseId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePhase: (caseId: string, phaseId: string) =>
    request<LegalCase>(`/cases/${caseId}/phases/${phaseId}`, { method: 'DELETE' }),
  addPayment: (id: string, data: { amount: number; paidAt?: string; remark?: string; phaseId?: string }) =>
    request<LegalCase>(`/cases/${id}/payments`, { method: 'POST', body: JSON.stringify(data) }),
  updatePayment: (id: string, data: { totalFee?: number; paymentStatus?: string }) =>
    request<LegalCase>(`/cases/${id}/payment`, { method: 'PUT', body: JSON.stringify(data) }),
  addRecord: (id: string, data: { content: string }) =>
    request<LegalCase>(`/cases/${id}/records`, { method: 'POST', body: JSON.stringify(data) }),
  exportFinance: (caseId: string) => `${BASE_URL}/cases/${caseId}/export-finance`,
};

export const adminApi = {
  pendingVerifications: () =>
    request<Array<{ user: User; profile: LawyerProfile }>>('/admin/pending-verifications'),
  verifyLawyer: (userId: string, action: 'approve' | 'reject', reason?: string) =>
    request<LawyerProfile>(`/admin/verify/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ action, reason }),
    }),
  getVerificationHistory: () => request<VerificationHistoryRecord[]>('/admin/verification-history'),
  getLawyerVerificationHistory: (lawyerUserId: string) =>
    request<VerificationHistoryRecord[]>(`/admin/verification-history/${lawyerUserId}`),
  getDashboardStats: () => request<{
    pendingVerifications: number;
    totalLawyers: number;
    verifiedLawyers: number;
    rejectedLawyers: number;
    recentHistory: VerificationHistoryRecord[];
  }>('/admin/dashboard-stats'),
};

export const uploadApi = {
  file: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ url: string; name: string; filename: string }>('/upload', {
      method: 'POST',
      body: form,
    });
  },
};
