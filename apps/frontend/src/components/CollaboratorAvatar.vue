<template>
  <div :class="wrapperClass" :style="wrapperStyle" role="img" :aria-label="ariaLabel">
    <svg class="avatar-figure" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="22" y="44" width="36" height="28" rx="12" :fill="palette.outfitColor" />
      <circle cx="40" cy="30" r="18" :fill="palette.skinTone" />

      <g :fill="palette.hairColor">
        <template v-if="normalized.hairStyle === 'short'">
          <path d="M22 28c2-11 12-18 18-18s16 7 18 18c-4-6-10-9-18-9s-14 3-18 9z" />
        </template>
        <template v-else-if="normalized.hairStyle === 'long'">
          <path d="M20 34c2-13 12-22 20-22s18 9 20 22c-1 10-5 24-20 24s-19-14-20-24z" />
        </template>
        <template v-else-if="normalized.hairStyle === 'curly'">
          <path
            d="M22 32c1-10 10-18 18-18s17 8 18 18c-2-3-6-6-10-6s-8 3-8 6c0-3-4-6-8-6s-8 3-10 6z"
          />
        </template>
        <template v-else>
          <path
            d="M20 36c3-10 11-22 20-22s17 12 20 22c-5-4-11-6-20-6s-15 2-20 6z"
          />
          <path
            d="M22 52c4-8 12-14 18-14s14 6 18 14c-6-4-12-6-18-6s-12 2-18 6z"
          />
        </template>
      </g>

      <g :fill="featureColor" v-if="normalized.accessory === 'earrings'">
        <circle cx="24" cy="36" r="2.2" />
        <circle cx="56" cy="36" r="2.2" />
      </g>

      <g stroke-width="2" stroke-linecap="round" v-else-if="normalized.accessory === 'glasses'">
        <rect x="25" y="30" width="12" height="10" rx="4" :stroke="featureColor" />
        <rect x="43" y="30" width="12" height="10" rx="4" :stroke="featureColor" />
        <line x1="37" y1="35" x2="43" y2="35" :stroke="featureColor" />
        <line x1="23" y1="34" x2="25" y2="34" :stroke="featureColor" />
        <line x1="55" y1="34" x2="57" y2="34" :stroke="featureColor" />
      </g>

      <path
        d="M32 39c2 2 5 3 8 3s6-1 8-3"
        stroke="#0F172A"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        opacity="0.6"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import {
  avatarPalette,
  ensureAvatar,
  type AvatarTraits
} from '@/types/avatar';

const props = withDefaults(
  defineProps<{
    avatar?: Partial<AvatarTraits> | null;
    size?: string | number;
    label?: string;
    variant?: 'default' | 'minimal';
  }>(),
  {
    avatar: null,
    size: 72,
    label: 'Avatar do colaborador',
    variant: 'default'
  }
);

const normalized = computed(() => ensureAvatar(props.avatar));

const wrapperClass = computed(() => [
  'avatar-wrapper',
  props.variant === 'minimal' ? 'avatar-wrapper--minimal' : ''
]);

const wrapperStyle = computed(() => {
  const sizeValue = typeof props.size === 'number' ? `${props.size}px` : props.size;
  return {
    width: sizeValue,
    height: sizeValue
  };
});

const palette = computed(() => ({
  skinTone: avatarPalette.skinTone[normalized.value.skinTone],
  hairColor: avatarPalette.hairColor[normalized.value.hairColor],
  outfitColor: avatarPalette.outfitColor[normalized.value.outfitColor]
}));

const featureColor = computed(() => {
  if (normalized.value.accessory === 'none') {
    return 'transparent';
  }
  return avatarPalette.accessory[normalized.value.accessory];
});

const ariaLabel = computed(() => props.label);
</script>

<style scoped>
.avatar-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 20%;
  background: linear-gradient(145deg, rgba(243, 108, 33, 0.08), rgba(17, 24, 39, 0.08));
  overflow: hidden;
}

.avatar-wrapper--minimal {
  background: transparent;
  border-radius: 50%;
  box-shadow: none;
}

.avatar-figure {
  width: 100%;
  height: 100%;
}
</style>
