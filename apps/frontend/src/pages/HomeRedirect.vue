<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

onMounted(() => {
  router.replace(auth.homeRoute);
});
</script>

<template>
  <div class="flex h-screen items-center justify-center bg-brand-neutral">
    <div class="text-brand-text">Carregando...</div>
  </div>
</template>
