import { defineStore } from 'pinia';

import api from '@/services/api';
import type { AvatarTraits } from '@/types/avatar';

export interface StageInstance {
  id: string;
  boardInstanceId: string;
  order: number;
  title: string;
  description?: string;
  deadlineAt: string;
  status: 'pending' | 'in_progress' | 'done' | 'expired';
  requiresEvaluation: boolean;
  rating?: number;
  evaluatedAt?: string;
}

export interface BoardInstance {
  _id: string;
  collaboratorId: {
    _id: string;
    name: string;
    email: string;
    avatar?: AvatarTraits;
  };
  coordinatorId: {
    _id: string;
    name: string;
    email: string;
    avatar?: AvatarTraits;
  };
  templateId: {
    _id: string;
    name: string;
    description?: string;
  };
  stages: StageInstance[];
  createdAt: string;
}

interface BoardState {
  boards: BoardInstance[];
  loading: boolean;
  selectedBoard: BoardInstance | null;
}

export const useBoardStore = defineStore('boards', {
  state: (): BoardState => ({
    boards: [],
    loading: false,
    selectedBoard: null
  }),
  getters: {
    totalCollaborators: (state) => state.boards.length,
    overallProgress: (state) => {
      if (!state.boards.length) return 0;
      const totalStages = state.boards.reduce((acc, board) => acc + board.stages.length, 0);
      const completedStages = state.boards.reduce(
        (acc, board) => acc + board.stages.filter((stage) => stage.status === 'done').length,
        0
      );
      return Math.round((completedStages / totalStages) * 100);
    }
  },
  actions: {
    async fetchBoards() {
      this.loading = true;
      try {
        const response = await api.get<BoardInstance[]>('/api/boards');
        this.boards = response.data;
        const currentId = this.selectedBoard?._id;
        if (currentId) {
          const found = this.boards.find((board) => board._id === currentId);
          this.selectedBoard = found ?? this.boards[0] ?? null;
        } else {
          this.selectedBoard = this.boards[0] ?? null;
        }
      } finally {
        this.loading = false;
      }
    },
    async updateStageStatus(boardId: string, stageId: string, status: StageInstance['status']) {
      await api.patch(`/api/boards/${boardId}/stages/${stageId}`, { status });
      await this.fetchBoards();
    },
    async fetchBoardById(boardId: string) {
      this.loading = true;
      try {
        const response = await api.get<BoardInstance>(`/api/boards/${boardId}`);
        this.selectedBoard = response.data;
        return response.data;
      } finally {
        this.loading = false;
      }
    }
  }
});
