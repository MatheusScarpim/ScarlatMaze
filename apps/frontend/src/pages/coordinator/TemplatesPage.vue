<template>
  <div class="grid gap-8 lg:grid-cols-[420px,1fr]">
    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold text-brand-text">
          {{ editing ? 'Editar template' : 'Novo template' }}
        </h2>
        <button
          v-if="editing"
          class="text-sm font-semibold text-brand-orange underline"
          @click="resetForm"
        >
          Criar novo
        </button>
      </div>
      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <div>
          <label class="text-sm font-semibold text-brand-text" for="name">Nome</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          />
        </div>
        <div>
          <label class="text-sm font-semibold text-brand-text" for="description">Descrição</label>
          <textarea
            id="description"
            v-model="form.description"
            rows="3"
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          ></textarea>
        </div>

        <div class="space-y-4">
          <h3 class="text-sm font-semibold text-brand-text">Etapas</h3>
          <div
            v-for="(stage, index) in form.stages"
            :key="index"
            class="rounded-2xl border border-brand-neutral bg-brand-neutral/60 p-4"
          >
            <div class="flex items-center justify-between">
              <span class="text-sm font-semibold text-brand-orange">Etapa {{ index + 1 }}</span>
              <button
                v-if="form.stages.length > 1"
                type="button"
                class="text-xs font-semibold text-brand-red"
                @click="removeStage(index)"
              >
                Remover
              </button>
            </div>
            <div class="mt-2 space-y-3">
              <input
                v-model.number="stage.order"
                type="number"
                min="1"
                placeholder="Ordem"
                class="w-full rounded-xl border border-brand-neutral bg-white px-4 py-2 text-brand-text focus:border-brand-orange focus:outline-none"
              />
              <input
                v-model="stage.title"
                type="text"
                placeholder="Título"
                class="w-full rounded-xl border border-brand-neutral bg-white px-4 py-2 text-brand-text focus:border-brand-orange focus:outline-none"
              />
              <textarea
                v-model="stage.description"
                rows="2"
                placeholder="Descrição"
                class="w-full rounded-xl border border-brand-neutral bg-white px-4 py-2 text-brand-text focus:border-brand-orange focus:outline-none"
              ></textarea>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="text-xs font-semibold text-brand-text">Prazo (horas)</label>
                  <input
                    v-model.number="stage.deadlineHours"
                    type="number"
                    min="1"
                    class="mt-1 w-full rounded-xl border border-brand-neutral bg-white px-3 py-2 text-brand-text focus:border-brand-orange focus:outline-none"
                  />
                </div>
                <label class="mt-4 flex items-center gap-2 text-xs font-semibold text-brand-text">
                  <input v-model="stage.requiresEvaluation" type="checkbox" class="rounded border-brand-orange text-brand-orange focus:ring-brand-orange" />
                  Requer avaliação?
                </label>
              </div>
            </div>
          </div>
          <button
            type="button"
            class="w-full rounded-xl border border-dashed border-brand-orange px-4 py-3 text-sm font-semibold text-brand-orange"
            @click="addStage"
          >
            + Adicionar etapa
          </button>
        </div>

        <button
          type="submit"
          class="w-full rounded-xl bg-brand-gradient py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
        >
          {{ editing ? 'Salvar alterações' : 'Criar template' }}
        </button>
      </form>
    </section>

    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <header class="flex items-center justify-between">
        <h2 class="text-xl font-semibold text-brand-text">Templates existentes</h2>
        <button
          class="rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange"
          @click="templates.fetchTemplates"
        >
          Atualizar
        </button>
      </header>
      <div class="mt-6 space-y-4">
        <article
          v-for="template in templates.templates"
          :key="template._id"
          class="rounded-2xl border border-brand-neutral bg-brand-neutral/60 p-4"
        >
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-lg font-semibold text-brand-text">{{ template.name }}</h3>
              <p class="text-sm text-brand-orange">{{ template.description }}</p>
            </div>
            <div class="flex gap-2">
              <button
                class="rounded-xl border border-brand-orange px-3 py-1 text-xs font-semibold text-brand-orange"
                @click="editTemplate(template)"
              >
                Editar
              </button>
              <button
                class="rounded-xl border border-brand-red px-3 py-1 text-xs font-semibold text-brand-red"
                @click="removeTemplate(template._id)"
              >
                Excluir
              </button>
            </div>
          </div>
          <ul class="mt-4 space-y-2 text-sm text-brand-text">
            <li
              v-for="stage in template.stages"
              :key="stage.order"
              class="flex items-center justify-between rounded-xl bg-white px-3 py-2"
            >
              <span class="font-semibold text-brand-orange">#{{ stage.order }} - {{ stage.title }}</span>
              <span class="text-xs text-brand-text/70">
                {{ stage.deadlineHours }}h •
                {{ stage.requiresEvaluation ? 'Com avaliação' : 'Sem avaliação' }}
              </span>
            </li>
          </ul>
        </article>
        <p v-if="!templates.templates.length" class="py-8 text-center text-brand-orange">
          Nenhum template cadastrado ainda. Comece criando um novo.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import type { BoardTemplate, StageTemplate } from '@/stores/templates';
import { useTemplateStore } from '@/stores/templates';

const templates = useTemplateStore();
templates.fetchTemplates();

const createStage = (order: number): StageTemplate => ({
  order,
  title: '',
  description: '',
  deadlineHours: 24,
  requiresEvaluation: false
});

const form = reactive<{
  id: string | null;
  name: string;
  description: string;
  stages: StageTemplate[];
}>({
  id: null,
  name: '',
  description: '',
  stages: [createStage(1)]
});

const editing = ref(false);

const addStage = () => {
  form.stages.push(createStage(form.stages.length + 1));
};

const removeStage = (index: number) => {
  form.stages.splice(index, 1);
  form.stages.forEach((stage, idx) => {
    stage.order = idx + 1;
  });
};

const resetForm = () => {
  editing.value = false;
  form.id = null;
  form.name = '';
  form.description = '';
  form.stages = [createStage(1)];
};

const editTemplate = (template: BoardTemplate) => {
  editing.value = true;
  form.id = template._id;
  form.name = template.name;
  form.description = template.description ?? '';
  form.stages = template.stages.map((stage) => ({ ...stage }));
};

const submit = async () => {
  const payload = {
    name: form.name,
    description: form.description,
    stages: form.stages
  };

  if (editing.value && form.id) {
    await templates.updateTemplate(form.id, payload);
  } else {
    await templates.createTemplate(payload);
  }

  resetForm();
};

const removeTemplate = async (id: string) => {
  if (confirm('Tem certeza que deseja excluir este template?')) {
    await templates.deleteTemplate(id);
  }
};
</script>
