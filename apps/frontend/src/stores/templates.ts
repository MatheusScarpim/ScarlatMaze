import { defineStore } from 'pinia';

import api from '@/services/api';

export interface StageTemplate {
  order: number;
  title: string;
  description?: string;
  deadlineHours: number;
  requiresEvaluation: boolean;
}

export interface BoardTemplate {
  _id: string;
  name: string;
  description?: string;
  stages: StageTemplate[];
}

interface TemplateState {
  templates: BoardTemplate[];
  loading: boolean;
}

export const useTemplateStore = defineStore('templates', {
  state: (): TemplateState => ({
    templates: [],
    loading: false
  }),
  actions: {
    async fetchTemplates() {
      this.loading = true;
      try {
        const response = await api.get<BoardTemplate[]>('/api/templates');
        this.templates = response.data;
      } finally {
        this.loading = false;
      }
    },
    async createTemplate(payload: Omit<BoardTemplate, '_id'>) {
      const response = await api.post<BoardTemplate>('/api/templates', payload);
      this.templates.unshift(response.data);
    },
    async updateTemplate(id: string, payload: Partial<BoardTemplate>) {
      const response = await api.put<BoardTemplate>(`/api/templates/${id}`, payload);
      const index = this.templates.findIndex((template) => template._id === id);
      if (index !== -1) {
        this.templates[index] = response.data;
      }
    },
    async deleteTemplate(id: string) {
      await api.delete(`/api/templates/${id}`);
      this.templates = this.templates.filter((template) => template._id !== id);
    }
  }
});
