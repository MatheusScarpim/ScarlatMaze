import { defineStore } from 'pinia';

import api, { setAuthToken } from '@/services/api';
import type { AvatarTraits } from '@/types/avatar';

interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: 'coordinator' | 'collaborator';
  avatar?: AvatarTraits;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface AuthState {
  token: string | null;
  currentUser: User | null;
  loading: boolean;
  error: string | null;
}

const STORAGE_KEY = 'sorri-auth';

const normalizeUser = (user: User): User => ({
  id: user.id ?? user._id ?? '',
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar
});

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    currentUser: null,
    loading: false,
    error: null
  }),
  getters: {
    isAuthenticated: (state) => !!state.token && !!state.currentUser,
    homeRoute: (state) =>
      state.currentUser?.role === 'coordinator' ? { name: 'coordinator-dashboard' } : { name: 'collaborator-board' }
  },
  actions: {
    initialize() {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return;
      }

      try {
        const parsed = JSON.parse(stored) as AuthResponse;
        this.token = parsed.token;
        this.currentUser = normalizeUser(parsed.user);
        setAuthToken(this.token);
      } catch (error) {
        console.warn('Failed to restore auth from storage', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    },
    async login(email: string, password: string) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.post<AuthResponse>('/api/auth/login', { email, password });
        this.token = response.data.token;
        this.currentUser = normalizeUser(response.data.user);
        setAuthToken(this.token);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
      } catch (error: any) {
        this.error = error?.response?.data?.message ?? 'Não foi possível entrar';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.token = null;
      this.currentUser = null;
      this.error = null;
      setAuthToken(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }
});
