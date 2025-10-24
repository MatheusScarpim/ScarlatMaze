<template>
  <div class="flex min-h-screen bg-brand-neutral">
    <aside class="hidden w-72 flex-shrink-0 flex-col bg-white shadow-soft md:flex">
      <div class="bg-brand-gradient p-6 text-white">
        <div class="text-2xl font-bold tracking-wide">Sorri Comunidade</div>
        <p class="mt-2 text-sm text-white/80">Cuidando de quem cuida.</p>
      </div>
      <nav class="flex-1 space-y-1 p-4">
        <RouterLink
          v-for="item in navigation"
          :key="item.to.name"
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-4 py-3 text-brand-text transition hover:bg-brand-neutral"
          :class="{
            'bg-brand-neutral font-semibold text-brand-red shadow-soft': isActive(item.to.name)
          }"
        >
          <component :is="item.icon" class="h-5 w-5" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
      <div class="border-t border-brand-neutral p-4">
        <button
          class="w-full rounded-xl border border-brand-orange py-3 font-semibold text-brand-orange transition hover:bg-brand-orange hover:text-white"
          @click="handleLogout"
        >
          Sair
        </button>
      </div>
    </aside>

    <main class="flex w-full flex-1 flex-col">
      <header class="bg-white p-4 shadow-soft md:hidden">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-lg font-semibold text-brand-text">Sorri Comunidade</h1>
            <p class="text-sm text-brand-orange">
              {{ auth.currentUser?.role === 'coordinator' ? 'Coordenação' : 'Colaborador' }}
            </p>
          </div>
          <button
            class="rounded-xl border border-brand-orange px-3 py-2 text-sm font-semibold text-brand-orange"
            @click="handleLogout"
          >
            Sair
          </button>
        </div>
      </header>
      <section class="flex-1 p-4 md:p-8">
        <RouterView />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ChartBarIcon,
  ClipboardDocumentListIcon,
  EnvelopeIcon,
  StarIcon,
  UsersIcon
} from '@heroicons/vue/24/outline';

import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

interface NavItem {
  label: string;
  to: { name: string };
  icon: any;
}

const navigation = computed<NavItem[]>(() => {
  if (auth.currentUser?.role === 'coordinator') {
    return [
      { label: 'Visão Geral', to: { name: 'coordinator-dashboard' }, icon: ChartBarIcon },
      { label: 'Colaboradores', to: { name: 'coordinator-collaborators' }, icon: UsersIcon },
      { label: 'Templates', to: { name: 'coordinator-templates' }, icon: ClipboardDocumentListIcon },
      { label: 'Avaliações', to: { name: 'coordinator-evaluations' }, icon: StarIcon },
      { label: 'Configurar E-mail', to: { name: 'coordinator-smtp' }, icon: EnvelopeIcon }
    ];
  }

  return [
    { label: 'Meu Tabuleiro', to: { name: 'collaborator-board' }, icon: ClipboardDocumentListIcon }
  ];
});

const handleLogout = () => {
  auth.logout();
  router.push({ name: 'login' });
};

const isActive = (name: string) => route.name === name;
</script>
