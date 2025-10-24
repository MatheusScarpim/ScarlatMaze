<template>
  <div class="space-y-8">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold text-brand-text">
          {{ isEdit ? 'Editar colaborador' : 'Cadastrar colaborador' }}
        </h2>
        <p class="text-sm text-brand-orange">
          {{
            isEdit
              ? 'Atualize os dados cadastrais e o avatar do colaborador selecionado.'
              : 'Ao salvar, um tabuleiro sera criado automaticamente a partir do template escolhido.'
          }}
        </p>
      </div>
      <RouterLink
        :to="{ name: 'coordinator-collaborators' }"
        class="inline-flex items-center justify-center rounded-xl border border-brand-orange px-4 py-2 text-sm font-semibold text-brand-orange transition hover:bg-brand-orange/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
      >
        Voltar para colaboradores
      </RouterLink>
    </header>

    <section class="rounded-3xl bg-white p-6 shadow-soft">
      <div v-if="loading" class="py-16 text-center text-brand-text">Carregando colaborador...</div>
      <form v-else class="space-y-6" @submit.prevent="submit">
        <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <section
            class="rounded-2xl border border-brand-neutral/60 bg-brand-neutral/30 p-4 sm:p-6"
          >
            <p class="text-sm font-semibold text-brand-text">Dados do colaborador</p>
            <p class="mt-1 text-xs text-brand-text/70">
              {{
                isEdit
                  ? 'Revise ou ajuste as informacoes basicas do colaborador.'
                  : 'Informe as credenciais iniciais e o template que sera usado na trilha.'
              }}
            </p>
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label class="text-sm font-semibold text-brand-text" for="name"
                  >Nome completo</label
                >
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-white px-4 py-3 text-brand-text shadow-inner focus:border-brand-orange focus:outline-none"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="text-sm font-semibold text-brand-text" for="email">E-mail</label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-white px-4 py-3 text-brand-text shadow-inner focus:border-brand-orange focus:outline-none"
                />
              </div>
              <div v-if="!isEdit">
                <label class="text-sm font-semibold text-brand-text" for="password"
                  >Senha provisoria</label
                >
                <input
                  id="password"
                  v-model="form.password"
                  type="password"
                  required
                  minlength="6"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-white px-4 py-3 text-brand-text shadow-inner focus:border-brand-orange focus:outline-none"
                />
              </div>
              <div v-else class="sm:col-span-2">
                <label class="text-sm font-semibold text-brand-text" for="password"
                  >Nova senha (opcional)</label
                >
                <input
                  id="password"
                  v-model="form.password"
                  type="password"
                  minlength="6"
                  placeholder="Deixe em branco para manter a atual"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-white px-4 py-3 text-brand-text shadow-inner focus:border-brand-orange focus:outline-none"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="text-sm font-semibold text-brand-text" for="template"
                  >Template do tabuleiro</label
                >
                <template v-if="!isEdit">
                  <select
                    id="template"
                    v-model="form.templateId"
                    required
                    class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-white px-4 py-3 text-brand-text shadow-inner focus:border-brand-orange focus:outline-none"
                  >
                    <option value="" disabled>Selecione um template</option>
                    <option
                      v-for="template in templates.templates"
                      :key="template._id"
                      :value="template._id"
                    >
                      {{ template.name }}
                    </option>
                  </select>
                </template>
                <div
                  v-else
                  class="mt-2 rounded-xl border border-dashed border-brand-neutral/60 bg-brand-neutral/20 px-4 py-3 text-sm text-brand-text/70"
                >
                  <p class="font-semibold text-brand-text">
                    Template atual: {{ currentTemplateName || 'Nao informado' }}
                  </p>
                  <p class="mt-1 text-xs">
                    A troca de template nao esta disponivel nesta etapa. Crie um novo colaborador
                    para usar outro modelo.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            class="flex flex-col gap-4 rounded-2xl border border-brand-neutral/60 bg-white p-4 sm:p-6"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-semibold text-brand-text">Avatar do colaborador</p>
                <p class="text-xs text-brand-text/70">
                  Ajuste o visual que aparecera nos tabuleiros e relatorios.
                </p>
              </div>
              <button
                type="button"
                class="text-xs font-semibold text-brand-orange underline-offset-2 transition hover:underline"
                @click="resetAvatar"
              >
                Resetar
              </button>
            </div>

            <div class="flex flex-col items-center gap-3">
              <div
                class="rounded-2xl border border-brand-neutral/60 bg-brand-neutral/20 p-3 shadow-inner"
              >
                <CollaboratorAvatar
                  :avatar="form.avatar"
                  label="Pre-visualizacao do avatar"
                  size="104"
                />
              </div>
              <span class="text-center text-xs text-brand-text/60">
                Combine as opcoes para representar o colaborador.
              </span>
            </div>

            <div class="grid gap-3">
              <div>
                <label class="text-xs font-semibold uppercase text-brand-text/70" for="avatar-skin">
                  Tom de pele
                </label>
                <select
                  id="avatar-skin"
                  v-model="form.avatar.skinTone"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-brand-neutral/20 px-3 py-2 text-sm text-brand-text focus:border-brand-orange focus:outline-none"
                >
                  <option v-for="tone in avatarSkinTones" :key="tone" :value="tone">
                    {{ skinToneLabels[tone] }}
                  </option>
                </select>
              </div>
              <div>
                <label
                  class="text-xs font-semibold uppercase text-brand-text/70"
                  for="avatar-hair-color"
                >
                  Cor do cabelo
                </label>
                <select
                  id="avatar-hair-color"
                  v-model="form.avatar.hairColor"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-brand-neutral/20 px-3 py-2 text-sm text-brand-text focus:border-brand-orange focus:outline-none"
                >
                  <option v-for="color in avatarHairColors" :key="color" :value="color">
                    {{ hairColorLabels[color] }}
                  </option>
                </select>
              </div>
              <div>
                <label
                  class="text-xs font-semibold uppercase text-brand-text/70"
                  for="avatar-hair-style"
                >
                  Estilo do cabelo
                </label>
                <select
                  id="avatar-hair-style"
                  v-model="form.avatar.hairStyle"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-brand-neutral/20 px-3 py-2 text-sm text-brand-text focus:border-brand-orange focus:outline-none"
                >
                  <option v-for="style in avatarHairStyles" :key="style" :value="style">
                    {{ hairStyleLabels[style] }}
                  </option>
                </select>
              </div>
              <div>
                <label
                  class="text-xs font-semibold uppercase text-brand-text/70"
                  for="avatar-accessory"
                >
                  Acessorio
                </label>
                <select
                  id="avatar-accessory"
                  v-model="form.avatar.accessory"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-brand-neutral/20 px-3 py-2 text-sm text-brand-text focus:border-brand-orange focus:outline-none"
                >
                  <option v-for="item in avatarAccessories" :key="item" :value="item">
                    {{ accessoryLabels[item] }}
                  </option>
                </select>
              </div>
              <div>
                <label
                  class="text-xs font-semibold uppercase text-brand-text/70"
                  for="avatar-outfit"
                >
                  Cor da roupa
                </label>
                <select
                  id="avatar-outfit"
                  v-model="form.avatar.outfitColor"
                  class="mt-2 w-full rounded-xl border border-brand-neutral/60 bg-brand-neutral/20 px-3 py-2 text-sm text-brand-text focus:border-brand-orange focus:outline-none"
                >
                  <option v-for="color in avatarOutfitColors" :key="color" :value="color">
                    {{ outfitLabels[color] }}
                  </option>
                </select>
              </div>
            </div>
          </section>
        </div>

        <div class="space-y-3">
          <p
            v-if="successMessage"
            class="rounded-xl border border-brand-green/40 bg-brand-green/10 px-4 py-3 text-sm text-brand-green"
          >
            {{ successMessage }}
          </p>
          <p
            v-if="errorMessage"
            class="rounded-xl border border-brand-red/40 bg-brand-red/10 px-4 py-3 text-sm text-brand-red"
          >
            {{ errorMessage }}
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            class="rounded-xl border border-brand-neutral/60 px-4 py-2 text-sm font-semibold text-brand-text transition hover:bg-brand-neutral/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
            @click="handleCancel"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="saving || (isEdit ? false : !form.templateId)"
            class="inline-flex items-center justify-center rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-orange"
          >
            {{
              saving
                ? isEdit
                  ? 'Salvando...'
                  : 'Cadastrando...'
                : isEdit
                  ? 'Salvar alteracoes'
                  : 'Cadastrar colaborador'
            }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import CollaboratorAvatar from '@/components/CollaboratorAvatar.vue';
import api from '@/services/api';
import { useBoardStore } from '@/stores/boards';
import { useTemplateStore } from '@/stores/templates';
import {
  avatarAccessories,
  avatarDefaults,
  avatarHairColors,
  avatarHairStyles,
  avatarOutfitColors,
  avatarSkinTones,
  type AvatarAccessory,
  type AvatarHairColor,
  type AvatarHairStyle,
  type AvatarOutfitColor,
  type AvatarSkinTone
} from '@/types/avatar';

const route = useRoute();
const router = useRouter();
const boards = useBoardStore();
const templates = useTemplateStore();

const isEdit = computed(() => route.name === 'coordinator-collaborators-edit');
const boardId = computed(() => (route.params.boardId as string) ?? '');

const form = reactive({
  name: '',
  email: '',
  password: '',
  templateId: '',
  avatar: { ...avatarDefaults }
});

const saving = ref(false);
const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');
const currentTemplateName = ref('');
const collaboratorId = ref('');

const resetAvatar = () => {
  Object.assign(form.avatar, avatarDefaults);
};

const skinToneLabels: Record<AvatarSkinTone, string> = {
  fair: 'Muito claro',
  light: 'Claro',
  medium: 'Medio',
  dark: 'Escuro'
};

const hairColorLabels: Record<AvatarHairColor, string> = {
  blonde: 'Loiro',
  brown: 'Castanho',
  black: 'Preto',
  red: 'Ruivo'
};

const hairStyleLabels: Record<AvatarHairStyle, string> = {
  short: 'Curto',
  long: 'Longo',
  curly: 'Cacheado',
  braids: 'Trancas'
};

const accessoryLabels: Record<AvatarAccessory, string> = {
  none: 'Sem acessorio',
  glasses: 'Oculos',
  earrings: 'Brincos'
};

const outfitLabels: Record<AvatarOutfitColor, string> = {
  sunrise: 'Laranja por do sol',
  teal: 'Verde agua',
  violet: 'Violeta',
  slate: 'Azul petroleo'
};

templates.fetchTemplates();

const loadCollaborator = async () => {
  if (!isEdit.value || !boardId.value) {
    return;
  }

  loading.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    const board = await boards.fetchBoardById(boardId.value);
    if (!board) {
      errorMessage.value = 'Tabuleiro do colaborador nao encontrado.';
      return;
    }

    collaboratorId.value = board.collaboratorId._id;
    form.name = board.collaboratorId.name;
    form.email = board.collaboratorId.email;
    form.password = '';
    form.templateId = board.templateId._id;
    currentTemplateName.value = board.templateId.name;
    Object.assign(form.avatar, { ...avatarDefaults, ...(board.collaboratorId.avatar ?? {}) });
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message ?? 'Erro ao carregar colaborador.';
  } finally {
    loading.value = false;
  }
};

watch(
  () => ({ edit: isEdit.value, id: boardId.value }),
  ({ edit, id }) => {
    if (edit && id) {
      loadCollaborator();
    } else if (!edit) {
      collaboratorId.value = '';
      currentTemplateName.value = '';
      successMessage.value = '';
      errorMessage.value = '';
      Object.assign(form, { name: '', email: '', password: '', templateId: '' });
      resetAvatar();
    }
  },
  { immediate: true }
);

watch(
  () => templates.templates,
  (items) => {
    if (!isEdit.value && !form.templateId && items.length) {
      form.templateId = items[0]._id;
    }
  },
  { immediate: true }
);

const submit = async () => {
  if (saving.value) {
    return;
  }

  saving.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    if (isEdit.value) {
      if (!collaboratorId.value) {
        throw new Error('Missing collaborator id');
      }

      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        avatar: { ...form.avatar }
      };

      if (form.password) {
        payload.password = form.password;
      }

      await api.patch(`/api/users/collaborators/${collaboratorId.value}`, payload);
      successMessage.value = 'Colaborador atualizado com sucesso!';
      form.password = '';
    } else {
      await api.post('/api/users/collaborators', {
        name: form.name,
        email: form.email,
        password: form.password,
        templateId: form.templateId,
        avatar: { ...form.avatar }
      });
      successMessage.value = 'Colaborador cadastrado com sucesso!';
      Object.assign(form, { name: '', email: '', password: '', templateId: form.templateId });
      resetAvatar();
    }

    await boards.fetchBoards();
  } catch (error: any) {
    const defaultMessage = isEdit.value
      ? 'Erro ao atualizar colaborador.'
      : 'Erro ao cadastrar colaborador.';
    errorMessage.value = error?.response?.data?.message ?? defaultMessage;
  } finally {
    saving.value = false;
  }
};

const handleCancel = () => {
  router.push({ name: 'coordinator-collaborators' });
};
</script>
