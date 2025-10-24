<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-brand-gradient p-6">
    <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
      <div class="mb-8 text-center">
        <div class="text-3xl font-bold text-brand-text">Sorri Comunidade</div>
        <p class="mt-2 text-sm text-brand-orange">
          Conecte-se para acompanhar os tabuleiros com carinho e sorrisos.
        </p>
      </div>
      <form class="space-y-5" @submit.prevent="submit">
        <div>
          <label class="block text-sm font-semibold text-brand-text" for="email">E-mail</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
            placeholder="voce@sorri.com.br"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-brand-text" for="password"
            >Senha</label
          >
          <input
            id="password"
            v-model="password"
            type="password"
            required
            class="mt-2 w-full rounded-xl border border-brand-neutral bg-brand-neutral px-4 py-3 text-brand-text focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
            placeholder="Sua senha"
          />
        </div>
        <button
          type="submit"
          class="w-full rounded-xl bg-brand-gradient py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
          :disabled="auth.loading"
        >
          {{ auth.loading ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>
      <p v-if="auth.error" class="mt-4 text-center text-sm text-brand-red">{{ auth.error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');

const submit = async () => {
  try {
    await auth.login(email.value, password.value);
    const redirect = (route.query.redirect as string) ?? undefined;
    if (redirect) {
      router.push(redirect);
    } else {
      router.push(auth.homeRoute);
    }
  } catch (error) {
    console.warn('login failed', error);
  }
};
</script>
