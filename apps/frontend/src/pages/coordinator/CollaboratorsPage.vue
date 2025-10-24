<template>
  <div class="grid gap-8 lg:grid-cols-[400px,1fr]">
    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <h2 class="text-xl font-semibold text-brand-text">Cadastrar novo colaborador</h2>
      <p class="mt-1 text-sm text-brand-orange">
        Ao salvar, um tabuleiro será criado automaticamente a partir do template escolhido.
      </p>
      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <div>
          <label class="text-sm font-semibold text-brand-text" for="name">Nome completo</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          />
        </div>
        <div>
          <label class="text-sm font-semibold text-brand-text" for="email">E-mail</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          />
        </div>
        <div>
          <label class="text-sm font-semibold text-brand-text" for="password">Senha</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            minlength="6"
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          />
        </div>
        <div>
          <label class="text-sm font-semibold text-brand-text" for="template">Template do tabuleiro</label>
          <select
            id="template"
            v-model="form.templateId"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          >
            <option value="" disabled>Selecione um template</option>
            <option v-for="template in templates.templates" :key="template._id" :value="template._id">
              {{ template.name }}
            </option>
          </select>
        </div>
        <button
          type="submit"
          class="w-full rounded-xl bg-brand-gradient py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
          :disabled="loading"
        >
          {{ loading ? 'Cadastrando...' : 'Cadastrar colaborador' }}
        </button>
        <p v-if="successMessage" class="text-sm text-brand-orange">{{ successMessage }}</p>
        <p v-if="errorMessage" class="text-sm text-brand-red">{{ errorMessage }}</p>
      </form>
    </section>

    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold text-brand-text">Colaboradores cadastrados</h2>
        <button
          class="rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange"
          @click="boards.fetchBoards"
        >
          Atualizar lista
        </button>
      </div>
      <div class="mt-6 space-y-4">
        <article
          v-for="board in boards.boards"
          :key="board._id"
          class="rounded-2xl border border-brand-neutral bg-brand-neutral/60 p-4"
        >
          <header class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 class="text-lg font-semibold text-brand-text">{{ board.collaboratorId.name }}</h3>
              <p class="text-sm text-brand-orange">{{ board.collaboratorId.email }}</p>
            </div>
            <div class="rounded-full bg-brand-yellow px-4 py-1 text-xs font-semibold text-brand-text">
              {{ board.templateId.name }}
            </div>
        </header>
        <div class="mt-4 flex flex-wrap gap-2">
          <span
            v-for="stage in board.stages"
            :key="stage.id"
              class="rounded-full px-3 py-1 text-xs font-semibold text-white"
              :class="stageClass(stage.status)"
            >
              {{ stage.title }}
            </span>
          </div>
          <RouterLink
            class="mt-4 inline-flex items-center justify-center rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange transition hover:-translate-y-0.5"
            :to="{ name: 'coordinator-board', params: { boardId: board._id } }"
          >
            Ver tabuleiro
          </RouterLink>
        </article>
        <p v-if="!boards.boards.length" class="py-8 text-center text-brand-orange">
          Nenhum colaborador cadastrado ainda.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import api from '@/services/api';
import { useBoardStore } from '@/stores/boards';
import { useTemplateStore } from '@/stores/templates';

const boards = useBoardStore();
const templates = useTemplateStore();

templates.fetchTemplates();
boards.fetchBoards();

const form = reactive({
  name: '',
  email: '',
  password: '',
  templateId: ''
});

const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const submit = async () => {
  loading.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    await api.post('/api/users/collaborators', form);
    successMessage.value = 'Colaborador cadastrado com sucesso!';
    Object.assign(form, { name: '', email: '', password: '', templateId: '' });
    await boards.fetchBoards();
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message ?? 'Erro ao cadastrar colaborador.';
  } finally {
    loading.value = false;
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
