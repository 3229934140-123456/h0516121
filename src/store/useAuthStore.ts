import { create } from 'zustand';
import type { User, LawyerProfile, ClientProfile, RegisterRequest } from '../../shared/types';
import { authApi } from '../lib/api';

interface AuthState {
  token: string | null;
  user: User | null;
  profile: LawyerProfile | ClientProfile | null;
  isLoading: boolean;
  error: string | null;

  setAuth: (token: string, user: User, profile?: LawyerProfile | ClientProfile) => void;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: null,
  profile: null,
  isLoading: false,
  error: null,

  setAuth: (token, user, profile) => {
    localStorage.setItem('token', token);
    set({ token, user, profile: profile ?? null });
  },

  login: async (phone, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.login({ phone, password });
      localStorage.setItem('token', res.token);
      set({ token: res.token, user: res.user, profile: res.profile ?? null, isLoading: false });
    } catch (e: any) {
      set({ error: e.message || '登录失败', isLoading: false });
      throw e;
    }
  },

  register: async (data: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.register(data);
      localStorage.setItem('token', res.token);
      set({ token: res.token, user: res.user, profile: res.profile ?? null, isLoading: false });
    } catch (e: any) {
      set({ error: e.message || '注册失败', isLoading: false });
      throw e;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, profile: null });
  },

  fetchMe: async () => {
    if (!localStorage.getItem('token')) return;
    set({ isLoading: true });
    try {
      const res = await authApi.me();
      set({ user: res.user, profile: res.profile ?? null, isLoading: false });
    } catch {
      localStorage.removeItem('token');
      set({ token: null, user: null, profile: null, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
