<template>
  <div class="space-y-8">
    <header class="rounded-3xl bg-white p-6 shadow-soft">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-brand-text">Bem-vindo(a), {{ auth.currentUser?.name }}!</h2>
          <p class="text-sm text-brand-orange">
            Acompanhe o progresso dos colaboradores e envie sorrisos pelo caminho.
          </p>
        </div>
        <RouterLink
          :to="{ name: 'coordinator-collaborators-new' }"
          class="rounded-xl border border-brand-orange px-5 py-3 font-semibold text-brand-orange transition hover:bg-brand-orange hover:text-white"
        >
          + Novo colaborador
        </RouterLink>
      </div>
    </header>

    <section class="grid gap-4 md:grid-cols-3">
      <div class="rounded-3xl bg-white p-6 shadow-soft">
        <h3 class="text-sm font-semibold text-brand-orange">Colaboradores ativos</h3>
        <p class="mt-4 text-3xl font-bold text-brand-text">{{ boards.totalCollaborators }}</p>
      </div>
      <div class="rounded-3xl bg-white p-6 shadow-soft">
        <h3 class="text-sm font-semibold text-brand-orange">Progresso geral</h3>
        <div class="mt-4">
          <div class="text-3xl font-bold text-brand-text">{{ boards.overallProgress }}%</div>
          <div class="mt-3 h-2 rounded-full bg-brand-neutral">
            <div
              class="h-full rounded-full bg-brand-gradient"
              :style="{ width: `${boards.overallProgress}%` }"
            />
          </div>
        </div>
      </div>
      <div class="rounded-3xl bg-white p-6 shadow-soft">
        <h3 class="text-sm font-semibold text-brand-orange">Avaliações pendentes</h3>
        <p class="mt-4 text-3xl font-bold text-brand-text">
          {{ pendingEvaluations }}
        </p>
      </div>
    </section>

    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <div class="mb-6 flex items-center justify-between">
        <h3 class="text-xl font-semibold text-brand-text">Tabuleiros dos colaboradores</h3>
        <button
          class="rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange transition hover:bg-brand-orange hover:text-white"
          @click="boards.fetchBoards"
        >
          Atualizar
        </button>
      </div>

      <div v-if="boards.loading" class="py-8 text-center text-brand-orange">
        Carregando tabuleiros...
      </div>

      <div v-else class="space-y-4">
        <div v-for="board in boards.boards" :key="board._id" class="rounded-2xl border border-brand-neutral bg-brand-neutral/60 p-5">
          <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h4 class="text-lg font-semibold text-brand-text">
                {{ board.collaboratorId.name }}
              </h4>
              <p class="text-sm text-brand-orange">{{ board.templateId.name }}</p>
            </div>
            <div class="text-sm text-brand-text/70">
              Criado em {{ formatDate(board.createdAt) }}
            </div>
          </div>
          <div class="mt-4 space-y-3">
            <div
              v-for="stage in board.stages"
              :key="stage.id"
              class="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-soft md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold text-brand-text">{{ stage.title }}</span>
                  <span class="rounded-full px-2 py-0.5 text-xs font-semibold text-white" :class="stageClass(stage.status)">
                    {{ stageStatusText(stage.status) }}
                  </span>
                </div>
                <p class="text-xs text-brand-orange">
                  Prazo: {{ formatDate(stage.deadlineAt) }}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <select
                  class="rounded-xl border border-brand-neutral bg-brand-neutral px-3 py-2 text-xs text-brand-text focus:border-brand-orange focus:outline-none"
                  :value="stage.status"
                  @change="updateStage(board._id, stage.id, ($event.target as HTMLSelectElement).value as StageInstance['status'])"
                >
                  <option value="pending">Pendente</option>
                  <option value="in_progress">Em andamento</option>
                  <option value="done">Concluída</option>
                  <option value="expired">Vencida</option>
                </select>
                <span v-if="stage.rating" class="rounded-full bg-brand-yellow px-2 py-1 text-xs font-semibold text-brand-text">
                  ⭐ {{ stage.rating }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <p v-if="!boards.boards.length" class="py-8 text-center text-brand-orange">
          Nenhum tabuleiro cadastrado ainda. Que tal criar o primeiro?
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';

import { useAuthStore } from '@/stores/auth';
import { useBoardStore, type StageInstance } from '@/stores/boards';

const auth = useAuthStore();
const boards = useBoardStore();

onMounted(() => {
  boards.fetchBoards();
});

const pendingEvaluations = computed(
  () =>
    boards.boards.reduce(
      (acc, board) =>
        acc + board.stages.filter((stage) => stage.status === 'expired' && stage.requiresEvaluation).length,
      0
    )
);

const updateStage = async (boardId: string, stageId: string, status: StageInstance['status']) => {
  await boards.updateStageStatus(boardId, stageId, status);
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));

const stageStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Pendente';
    case 'in_progress':
      return 'Em andamento';
    case 'done':
      return 'Concluída';
    case 'expired':
    default:
      return 'Vencida';
  }
};

const stageClass = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-[#B0B0B0]';
    case 'in_progress':
      return 'bg-brand-orange';
    case 'done':
      return 'bg-brand-yellow text-brand-text';
    case 'expired':
    default:
      return 'bg-brand-red';
  }
};
</script>
