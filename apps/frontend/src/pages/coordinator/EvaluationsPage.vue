<template>
  <div class="rounded-3xl bg-white p-6 shadow-soft">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-brand-text">Avaliações recebidas</h2>
        <p class="text-sm text-brand-orange">
          Acompanhe as notas enviadas pelos coordenadores diretamente do e-mail.
        </p>
      </div>
      <button
        class="rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange"
        @click="fetchEvaluations"
      >
        Atualizar
      </button>
    </div>
    <div class="mt-6 overflow-hidden rounded-2xl border border-brand-neutral">
      <table class="min-w-full divide-y divide-brand-neutral">
        <thead class="bg-brand-neutral/60 text-left text-sm font-semibold text-brand-text">
          <tr>
            <th class="px-4 py-3">Colaborador</th>
            <th class="px-4 py-3">Etapa</th>
            <th class="px-4 py-3">Nota</th>
            <th class="px-4 py-3">Data</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-brand-neutral bg-white text-sm text-brand-text">
          <tr v-for="evaluation in evaluations" :key="evaluation.id" class="hover:bg-brand-neutral/40">
            <td class="px-4 py-4">
              <div class="flex items-center gap-3">
                <CollaboratorAvatar
                  v-if="evaluation.collaborator"
                  :avatar="evaluation.collaborator.avatar"
                  :label="`Avatar de ${evaluation.collaborator.name}`"
                  size="48"
                />
                <div>
                  <div class="font-semibold text-brand-text">{{ evaluation.collaborator?.name }}</div>
                  <div class="text-xs text-brand-orange">{{ evaluation.collaborator?.email }}</div>
                </div>
              </div>
            </td>
            <td class="px-4 py-4">{{ evaluation.title }}</td>
            <td class="px-4 py-4">
              <span class="rounded-full bg-brand-yellow px-3 py-1 text-xs font-semibold text-brand-text">
                {{ '⭐'.repeat(evaluation.rating) }}
              </span>
            </td>
            <td class="px-4 py-4">
              {{ formatDate(evaluation.evaluatedAt) }}
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!evaluations.length" class="py-6 text-center text-brand-orange">
        Nenhuma avaliação registrada ainda.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

import CollaboratorAvatar from '@/components/CollaboratorAvatar.vue';
import api from '@/services/api';
import type { AvatarTraits } from '@/types/avatar';

interface Evaluation {
  id: string;
  title: string;
  rating: number;
  evaluatedAt: string;
  collaborator?: {
    id?: string;
    name: string;
    email: string;
    avatar?: AvatarTraits;
  };
}

const evaluations = ref<Evaluation[]>([]);

const fetchEvaluations = async () => {
  const response = await api.get<Evaluation[]>('/api/evaluations');
  evaluations.value = response.data;
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));
};

onMounted(() => {
  fetchEvaluations();
});
</script>
