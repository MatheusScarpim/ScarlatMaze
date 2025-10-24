<template>
  <div class="space-y-8">
    <header class="rounded-3xl bg-white p-6 shadow-soft">
      <h2 class="text-2xl font-semibold text-brand-text">{{ boardTitle }}</h2>
      <p class="text-sm text-brand-orange">{{ boardIntroText }}</p>
    </header>

    <section v-if="board" class="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <article class="rounded-3xl bg-white p-6 shadow-soft">
        <header class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-lg font-semibold text-brand-text">Etapas do caminho</h3>
            <p class="text-xs text-brand-text/70">
              {{ completedStages }} de {{ totalStages }} concluidas - {{ boardProgress }}% completo
            </p>
          </div>
          <div v-if="totalStages" class="flex items-center gap-3">
            <span class="text-sm font-semibold text-brand-text">{{ boardProgress }}%</span>
            <div class="h-2 w-24 overflow-hidden rounded-full bg-brand-neutral">
              <div
                class="h-full rounded-full bg-brand-yellow transition-[width] duration-500 ease-out"
                :style="{ width: boardProgress + '%' }"
              />
            </div>
          </div>
        </header>

        <div class="mt-6 overflow-x-auto pb-2">
          <div class="board-simple mx-auto" :style="boardStyle">
            <button
              v-for="(stage, index) in board.stages"
              :key="stage.id"
              type="button"
              :class="cellClasses(stage, index)"
              :style="cellStyle(index)"
              :data-start="index === 0"
              :data-finish="index === board.stages.length - 1"
              :title="cellTooltip(stage, index)"
              :aria-pressed="index === selectedStageIndex"
              @click="selectStage(index)"
            >
              <span class="board-cell-number">{{ index + 1 }}</span>
              <small class="board-cell-caption">{{ statusLabel(stage.status) }}</small>

              <span class="sr-only">
                {{ stage.title }} - {{ statusLabel(stage.status) }} - entrega em {{ shortDate(stage.deadlineAt) }}
              </span>

              <Transition name="token-pop">
                <div v-if="index === tokenIndex" class="board-token" aria-hidden="true">
                  <span class="board-token-body"></span>
                  <span class="board-token-shadow"></span>
                </div>
              </Transition>
            </button>
          </div>
        </div>
      </article>

      <aside class="rounded-3xl bg-white p-6 shadow-soft">
        <header class="flex items-start justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase text-brand-text/60">Etapa selecionada</p>
            <h3 class="mt-1 text-lg font-semibold text-brand-text">
              {{ selectedStage?.title || 'Selecione uma casa' }}
            </h3>
          </div>
          <span
            v-if="selectedStage"
            class="rounded-full px-3 py-1 text-xs font-semibold text-white"
            :class="statusBadge(selectedStage.status)"
          >
            {{ statusLabel(selectedStage.status) }}
          </span>
        </header>

        <section v-if="selectedStage" class="mt-6 space-y-4 text-sm text-brand-text/80">
          <p>{{ selectedStage.description || 'Sem descricao para esta etapa.' }}</p>

          <div class="space-y-3 rounded-2xl bg-brand-neutral/30 p-4 text-xs font-medium">
            <div class="flex items-center justify-between">
              <span class="text-brand-text/70">Prazo</span>
              <span class="text-brand-text">{{ formatDate(selectedStage.deadlineAt) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-brand-text/70">Avaliacao</span>
              <span class="text-brand-text">
                {{
                  selectedStage.requiresEvaluation
                    ? 'Sera necessario enviar para avaliacao.'
                    : 'Sem avaliacao obrigatoria.'
                }}
              </span>
            </div>
            <div v-if="selectedStage.rating" class="flex items-center justify-between">
              <span class="text-brand-text/70">Nota recebida</span>
              <span class="text-brand-text">{{ ratingStars(selectedStage.rating) }}</span>
            </div>
            <div v-if="selectedStage.evaluatedAt" class="flex items-center justify-between">
              <span class="text-brand-text/70">Avaliada em</span>
              <span class="text-brand-text">{{ formatDate(selectedStage.evaluatedAt) }}</span>
            </div>
          </div>
        </section>

        <p v-else class="mt-6 text-sm text-brand-text/70">
          Clique em uma casa do tabuleiro para ver mais detalhes por aqui.
        </p>
      </aside>
    </section>

    <p v-else-if="boards.loading" class="rounded-3xl bg-white p-6 text-center text-brand-text shadow-soft">
      Carregando tabuleiro...
    </p>
    <p v-else class="rounded-3xl bg-white p-6 text-center text-brand-orange shadow-soft">
      Nenhum tabuleiro encontrado.
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import type { StageInstance } from '@/stores/boards';
import { useBoardStore } from '@/stores/boards';

const MAX_COLUMNS = 10;

const boards = useBoardStore();
const route = useRoute();
const selectedStageIndex = ref(0);
const hasInitializedSelection = ref(false);
const lastBoardId = ref<string | null>(null);

const boardIdFromRoute = computed(() => {
  const param = route.params.boardId;
  return typeof param === 'string' && param.length ? param : null;
});

const loadBoard = async () => {
  if (boardIdFromRoute.value) {
    await boards.fetchBoardById(boardIdFromRoute.value);
  } else {
    await boards.fetchBoards();
  }
};

onMounted(() => {
  loadBoard();
});

watch(boardIdFromRoute, () => {
  loadBoard();
});

const board = computed(() => {
  if (boardIdFromRoute.value) {
    return boards.selectedBoard;
  }
  return boards.boards[0] ?? null;
});

const totalStages = computed(() => board.value?.stages.length ?? 0);
const completedStages = computed(
  () => board.value?.stages.filter((stage) => stage.status === 'done').length ?? 0
);
const boardProgress = computed(() => {
  if (!totalStages.value) return 0;
  return Math.round((completedStages.value / totalStages.value) * 100);
});

const columns = computed(() => {
  if (!totalStages.value) return 1;
  return Math.min(MAX_COLUMNS, totalStages.value);
});

const rows = computed(() => {
  if (!columns.value) return 0;
  return Math.ceil((totalStages.value || 1) / columns.value);
});

const cellPositions = computed(() => {
  const positions: Array<{ row: number; column: number }> = [];
  if (!columns.value) return positions;

  for (let index = 0; index < totalStages.value; index += 1) {
    const rowIndex = Math.floor(index / columns.value);
    const offset = index % columns.value;
    const row = rowIndex + 1;
    const reverse = rowIndex % 2 === 1;
    const column = reverse ? columns.value - offset : offset + 1;
    positions.push({ row, column });
  }

  return positions;
});

const cellStyle = (index: number) => {
  const position = cellPositions.value[index];
  if (!position) return {};
  return {
    gridColumnStart: position.column,
    gridRowStart: position.row
  };
};

const boardStyle = computed(() => ({
  '--board-columns': (columns.value || 1).toString(),
  '--board-rows': (rows.value || 1).toString(),
  '--cell-size': 'clamp(64px, min(7vw, 6rem), 96px)',
  gridTemplateColumns: `repeat(${columns.value || 1}, var(--cell-size))`,
  gridAutoRows: 'var(--cell-size)'
}));

const selectStage = (index: number) => {
  selectedStageIndex.value = index;
};

const selectedStage = computed(() => board.value?.stages[selectedStageIndex.value]);

const activeStageIndex = computed(() => {
  if (!board.value) return -1;
  const inProgress = board.value.stages.findIndex((stage) => stage.status === 'in_progress');
  if (inProgress !== -1) return inProgress;
  const pending = board.value.stages.findIndex((stage) => stage.status === 'pending');
  if (pending !== -1) return pending;
  const expired = board.value.stages.findIndex((stage) => stage.status === 'expired');
  if (expired !== -1) return expired;
  return board.value.stages.length ? board.value.stages.length - 1 : -1;
});

watch(
  board,
  (value) => {
    const newId = value?._id ?? null;
    if (newId !== lastBoardId.value) {
      lastBoardId.value = newId;
      hasInitializedSelection.value = false;
      selectedStageIndex.value = 0;
    }

    if (!value || !value.stages.length) {
      selectedStageIndex.value = 0;
      hasInitializedSelection.value = false;
      return;
    }

    if (!hasInitializedSelection.value) {
      const fallbackIndex = activeStageIndex.value !== -1 ? activeStageIndex.value : 0;
      selectedStageIndex.value = fallbackIndex;
      hasInitializedSelection.value = true;
      return;
    }

    if (selectedStageIndex.value >= value.stages.length) {
      selectedStageIndex.value = value.stages.length - 1;
    }
  },
  { immediate: true }
);

const tokenIndex = computed(() => {
  if (!board.value?.stages.length) return -1;
  return Math.min(selectedStageIndex.value, board.value.stages.length - 1);
});

const cellTone = (status: StageInstance['status']) => {
  switch (status) {
    case 'done':
      return 'board-cell--done';
    case 'in_progress':
      return 'board-cell--progress';
    case 'expired':
      return 'board-cell--expired';
    case 'pending':
    default:
      return 'board-cell--pending';
  }
};

const cellClasses = (stage: StageInstance, index: number) => {
  const classes = ['board-cell', cellTone(stage.status)];
  if (index === selectedStageIndex.value) classes.push('board-cell--selected');
  if (index === activeStageIndex.value) classes.push('board-cell--active');
  return classes;
};

const statusLabel = (status: StageInstance['status']) => {
  switch (status) {
    case 'pending':
      return 'Pendente';
    case 'in_progress':
      return 'Em andamento';
    case 'done':
      return 'Concluida';
    default:
      return 'Vencida';
  }
};

const cellTooltip = (stage: StageInstance, index: number) =>
  `${index + 1}. ${stage.title} - ${statusLabel(stage.status)} - entrega em ${shortDate(stage.deadlineAt)}`;

const statusBadge = (status: StageInstance['status']) => {
  switch (status) {
    case 'done':
      return 'bg-brand-yellow text-brand-text';
    case 'in_progress':
      return 'bg-brand-orange';
    case 'pending':
      return 'bg-[#b0b0b0]';
    case 'expired':
    default:
      return 'bg-brand-red';
  }
};

const ratingStars = (rating: number) => '*'.repeat(Math.max(0, Math.min(rating, 5)));

const shortDate = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short'
  }).format(new Date(value));

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));

const boardIntroText = computed(() => {
  if (!board.value) {
    return 'Avance casa a casa e acompanhe as entregas da trilha.';
  }
  if (boardIdFromRoute.value && board.value.collaboratorId?.name) {
    return `Acompanhando o tabuleiro de ${board.value.collaboratorId.name}.`;
  }
  return 'Avance casa a casa e acompanhe as entregas da trilha.';
});

const boardTitle = computed(() => {
  if (boardIdFromRoute.value && board.value?.collaboratorId?.name) {
    return `Tabuleiro de ${board.value.collaboratorId.name}`;
  }
  return 'Meu tabuleiro de progresso';
});
</script>

<style scoped>
.board-simple {
  --cell-gap: clamp(10px, 1.6vw, 24px);
  position: relative;
  display: grid;
  gap: var(--cell-gap);
  place-content: center;
  place-items: center;
  width: 100%;
  min-height: clamp(320px, 46vh, 560px);
  padding: clamp(28px, 5vw, 64px);
  border: 3px solid #222;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(51, 51, 51, 0.04), rgba(243, 108, 33, 0.08));
}

.board-cell {
  position: relative;
  width: var(--cell-size);
  height: var(--cell-size);
  border-radius: 10px;
  border: 2px solid #222;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #222;
  font-weight: 700;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.board-cell:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(17, 17, 26, 0.15);
}

.board-cell:focus-visible {
  outline: 2px solid #f36c21;
  outline-offset: 2px;
}

.board-cell--selected {
  box-shadow: 0 10px 24px rgba(243, 108, 33, 0.25);
  transform: translateY(-4px);
}

.board-cell--active {
  border-color: #f36c21;
}

.board-cell--pending {
  background: #e7e7e7;
}

.board-cell--progress {
  background: #ffd4b5;
}

.board-cell--done {
  background: #ffe784;
}

.board-cell--expired {
  background: #ffb3b3;
}

.board-cell-number {
  font-size: clamp(0.95rem, 1.6vw, 1.1rem);
  line-height: 1;
}

.board-cell-caption {
  font-size: clamp(0.6rem, 1vw, 0.7rem);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(34, 34, 34, 0.65);
}

.board-cell[data-start='true']::before,
.board-cell[data-finish='true']::after {
  position: absolute;
  top: 50%;
  transform-origin: center;
  font-size: clamp(0.55rem, 1vw, 0.75rem);
  font-weight: 800;
  letter-spacing: 0.1em;
  line-height: 1;
}

.board-cell[data-start='true']::before {
  content: 'INICIO';
  left: -1.9rem;
  transform: translateY(-50%) rotate(-90deg);
  color: #e30613;
}

.board-cell[data-finish='true']::after {
  content: 'FIM';
  right: -1.6rem;
  transform: translateY(-50%) rotate(90deg);
  color: #0f172a;
}

.board-token {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translate(-50%, -100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  pointer-events: none;
}

.board-token-body {
  display: inline-flex;
  width: clamp(20px, 3vw, 28px);
  height: clamp(20px, 3vw, 28px);
  border-radius: 9999px;
  background: linear-gradient(135deg, #fdd400 0%, #f36c21 70%, #e30613 100%);
  box-shadow: 0 6px 16px rgba(227, 6, 19, 0.25);
}

.board-token-shadow {
  width: clamp(16px, 2.6vw, 22px);
  height: 5px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.22);
  filter: blur(2px);
  opacity: 0.6;
}

.token-pop-enter-active {
  animation: tokenBounce 0.45s ease-out;
}

.token-pop-leave-active {
  opacity: 0;
  transition: opacity 0.2s ease-out;
}

@keyframes tokenBounce {
  0% {
    transform: translate(-50%, -70%) translateY(12px);
    opacity: 0;
  }
  45% {
    transform: translate(-50%, -70%) translateY(-10px);
    opacity: 1;
  }
  70% {
    transform: translate(-50%, -70%) translateY(4px);
  }
  100% {
    transform: translate(-50%, -70%) translateY(0);
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
