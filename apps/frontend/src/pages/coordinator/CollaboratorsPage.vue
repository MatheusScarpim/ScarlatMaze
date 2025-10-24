<template>
  <div class="space-y-8">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold text-brand-text">Colaboradores</h2>
        <p class="text-sm text-brand-orange">
          Acompanhe os colaboradores cadastrados e acesse rapidamente seus tabuleiros.
        </p>
      </div>
      <RouterLink
        :to="{ name: 'coordinator-collaborators-new' }"
        class="inline-flex items-center justify-center rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-orange/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
      >
        + Novo colaborador
      </RouterLink>
    </header>

    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <div v-if="boards.loading" class="py-16 text-center text-brand-text">
        Carregando colaboradores...
      </div>
      <template v-else>
        <div v-if="collaboratorCards.length" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <RouterLink
            :to="{ name: 'coordinator-collaborators-new' }"
            class="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-brand-orange/60 bg-brand-neutral/20 p-6 text-center text-brand-orange transition hover:-translate-y-1 hover:border-brand-orange hover:bg-brand-orange/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
          >
            <span
              class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/10 text-3xl font-bold"
            >
              +
            </span>
            <p class="text-lg font-semibold">Cadastrar novo colaborador</p>
            <p class="text-xs font-medium text-brand-orange/80">
              Abra a pagina de cadastro para criar um novo colaborador.
            </p>
          </RouterLink>
          <article
            v-for="card in collaboratorCards"
            :key="card.board._id"
            class="flex flex-col gap-4 rounded-2xl border border-brand-neutral/40 bg-brand-neutral/20 p-5 shadow-inner transition hover:-translate-y-1 hover:shadow-soft"
          >
            <div class="flex items-center gap-4">
              <CollaboratorAvatar
                :avatar="card.board.collaboratorId.avatar ?? avatarDefaults"
                :label="`Avatar de ${card.board.collaboratorId.name}`"
                size="64"
              />
              <div class="space-y-1">
                <h3 class="text-lg font-semibold text-brand-text">
                  {{ card.board.collaboratorId.name }}
                </h3>
                <p class="text-xs text-brand-text/70">
                  {{ card.board.collaboratorId.email }}
                </p>
                <p class="text-xs font-medium text-brand-text/60">
                  Template: <span class="text-brand-text">{{ card.board.templateId.name }}</span>
                </p>
              </div>
            </div>

            <div class="rounded-2xl bg-white/70 p-4 text-xs font-semibold text-brand-text/70">
              <div class="flex items-center justify-between">
                <span>Total de etapas</span>
                <span class="text-brand-text">{{ card.totalStages }}</span>
              </div>
              <div class="mt-2 grid grid-cols-3 gap-2 text-center">
                <div class="rounded-xl bg-brand-neutral/30 px-2 py-1">
                  <p class="text-[0.65rem] uppercase tracking-wide">Concluidas</p>
                  <p class="text-sm text-brand-text">{{ card.completedStages }}</p>
                </div>
                <div class="rounded-xl bg-brand-yellow/40 px-2 py-1">
                  <p class="text-[0.65rem] uppercase tracking-wide">Em curso</p>
                  <p class="text-sm text-brand-text">{{ card.inProgressStages }}</p>
                </div>
                <div class="rounded-xl bg-brand-neutral/30 px-2 py-1">
                  <p class="text-[0.65rem] uppercase tracking-wide">Pendentes</p>
                  <p class="text-sm text-brand-text">{{ card.pendingStages }}</p>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <div
                class="flex items-center justify-between text-xs font-semibold text-brand-text/80"
              >
                <span>Progresso do tabuleiro</span>
                <span>{{ card.progress }}%</span>
              </div>
              <div class="h-2 w-full rounded-full bg-brand-neutral/40">
                <div
                  class="h-full rounded-full bg-brand-yellow transition-[width] duration-500 ease-out"
                  :style="{ width: card.progress + '%' }"
                />
              </div>
            </div>

            <div class="mt-auto flex flex-wrap gap-3 pt-2">
              <RouterLink
                :to="{ name: 'coordinator-board', params: { boardId: card.board._id } }"
                class="inline-flex flex-1 items-center justify-center rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange transition hover:bg-brand-orange/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
              >
                Ver tabuleiro
              </RouterLink>
              <RouterLink
                :to="{
                  name: 'coordinator-collaborators-edit',
                  params: { boardId: card.board._id }
                }"
                class="inline-flex flex-1 items-center justify-center rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-orange/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
              >
                Editar colaborador
              </RouterLink>
            </div>
          </article>
        </div>
        <div v-else class="space-y-6 py-12 text-center text-brand-orange">
          <p>Nenhum colaborador cadastrado ainda.</p>
          <RouterLink
            :to="{ name: 'coordinator-collaborators-new' }"
            class="inline-flex items-center justify-center rounded-xl bg-brand-orange px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-orange/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
          >
            Cadastrar primeiro colaborador
          </RouterLink>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import CollaboratorAvatar from '@/components/CollaboratorAvatar.vue';
import { useBoardStore } from '@/stores/boards';
import { avatarDefaults } from '@/types/avatar';

const boards = useBoardStore();

boards.fetchBoards();

const collaboratorCards = computed(() =>
  boards.boards.map((board) => {
    const totalStages = board.stages.length;
    const completedStages = board.stages.filter((stage) => stage.status === 'done').length;
    const inProgressStages = board.stages.filter((stage) => stage.status === 'in_progress').length;
    const pendingStages = board.stages.filter((stage) => stage.status === 'pending').length;
    const progress = totalStages ? Math.round((completedStages / totalStages) * 100) : 0;

    return {
      board,
      totalStages,
      completedStages,
      inProgressStages,
      pendingStages,
      progress
    };
  })
);
</script>
