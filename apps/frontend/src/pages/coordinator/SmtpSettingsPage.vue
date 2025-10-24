<template>
  <div class="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-soft">
    <h2 class="text-2xl font-semibold text-brand-text">Configurar envio de e-mails</h2>
    <p class="mt-2 text-sm text-brand-orange">
      Defina aqui os dados do servidor SMTP para que as avaliações sejam enviadas automaticamente.
    </p>
    <form class="mt-8 grid gap-6 md:grid-cols-2" @submit.prevent="submit">
      <div class="md:col-span-1">
        <label class="text-sm font-semibold text-brand-text" for="host">Servidor (Host)</label>
        <input
          id="host"
          v-model="form.host"
          required
          class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          placeholder="smtp.seuservidor.com"
        />
      </div>
      <div class="md:col-span-1">
        <label class="text-sm font-semibold text-brand-text" for="port">Porta</label>
        <input
          id="port"
          v-model.number="form.port"
          type="number"
          required
          class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
        />
      </div>
      <div class="md:col-span-2 flex items-center gap-2">
        <input
          id="secure"
          v-model="form.secure"
          type="checkbox"
          class="h-4 w-4 rounded border-brand-orange text-brand-orange focus:ring-brand-orange"
        />
        <label class="text-sm font-semibold text-brand-text" for="secure">Conexão segura (SSL/TLS)</label>
      </div>
      <div class="md:col-span-1">
        <label class="text-sm font-semibold text-brand-text" for="user">Usuário</label>
        <input
          id="user"
          v-model="form.user"
          required
          class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
        />
      </div>
      <div class="md:col-span-1">
        <label class="text-sm font-semibold text-brand-text" for="pass">Senha</label>
        <input
          id="pass"
          v-model="form.pass"
          type="password"
          required
          class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          :placeholder="maskedPass || '********'"
        />
      </div>
      <div class="md:col-span-2">
        <label class="text-sm font-semibold text-brand-text" for="from">E-mail remetente</label>
        <input
          id="from"
          v-model="form.from"
          type="email"
          required
          class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none"
          placeholder="avaliacoes@sorri.com.br"
        />
      </div>
      <div class="md:col-span-2 flex items-center justify-between">
        <span class="text-sm text-brand-orange">{{ message }}</span>
        <button
          type="submit"
          class="rounded-xl bg-brand-gradient px-5 py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:opacity-70"
          :disabled="loading"
        >
          {{ loading ? 'Salvando...' : 'Salvar configurações' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';

import api from '@/services/api';

interface SmtpForm {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

const form = reactive<SmtpForm>({
  host: '',
  port: 587,
  secure: false,
  user: '',
  pass: '',
  from: ''
});

const maskedPass = ref('');
const loading = ref(false);
const message = ref('');

const loadSettings = async () => {
  const response = await api.get<SmtpForm & { maskedPass?: string }>('/api/settings/smtp');
  Object.assign(form, response.data);
  if (response.data.maskedPass) {
    maskedPass.value = response.data.maskedPass;
    form.pass = '';
  }
};

const submit = async () => {
  loading.value = true;
  message.value = '';
  try {
    await api.put('/api/settings/smtp', form);
    message.value = 'Configurações salvas com sucesso!';
    maskedPass.value = '********';
  } catch (error: any) {
    message.value = error?.response?.data?.message ?? 'Não foi possível salvar.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadSettings();
});
</script>
