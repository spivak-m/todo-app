<template>
  <v-card>
    <template #prepend>
      <v-checkbox-btn
        :model-value="props.todo.is_done"
        color="orange-darken-2"
        tabindex="-1"
        @update:model-value="toggleItem"
        :disabled="isTogglePending || !!removeDelayTimer || isRemovePending"
      />
    </template>

    <template #item>
      <v-card-title>{{ props.todo.title }}</v-card-title>
      <v-card-subtitle v-if="props.todo.description">{{ props.todo.description }}</v-card-subtitle>
    </template>

    <template #append>
      <v-btn
        icon="mdi-pencil"
        flat
        variant="plain"
        @click="editItem"
        v-tooltip:bottom-end="'Редактировать'"
        :disabled="isTogglePending || !!removeDelayTimer || isRemovePending"
      />

      <v-btn
        flat
        variant="plain"
        :icon="removeDelayTimer ? 'mdi-close' : 'mdi-trash-can'"
        :loading="isRemovePending"
        :disabled="isTogglePending"
        @click="onRemoveClick"
        v-tooltip:bottom-end="removeDelayTimer ? 'Отменить удаление' : 'Удалить'"
      />
    </template>
  </v-card>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { useTodosStore } from '@/stores/todos';
  import { useToastsStore } from '@/stores/toasts';
  import type { Todo } from 'shared';

  interface Props {
    todo: Todo
  }

  interface Emits {
    edit: [number]
  }

  const REMOVE_TIMEOUT = 3000

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const todosStore = useTodosStore()
  const toastsStore = useToastsStore()

  function editItem() {
    emit('edit', props.todo.id);
  }

  // Переключение состояния тодошки

  const isTogglePending = ref(false)

  async function toggleItem() {
    try {
      isTogglePending.value = true;
      await todosStore.toggleTodo(props.todo.id);
    } catch(e) {
      toastsStore.add({ message: 'Возникла ошибка', type: 'error'});
    } finally {
      isTogglePending.value = false;
    }
  }

  // Удаление тодошки

  const removeDelayTimer = ref<number | null>(null);
  const isRemovePending = ref(false)

  function clearRemoveDelayTimer() {
    if(!removeDelayTimer.value) return;
    clearTimeout(removeDelayTimer.value);
    removeDelayTimer.value = null;
  }

  function onRemoveClick() {
    if(removeDelayTimer.value) {
      clearRemoveDelayTimer();
    } else {
      removeDelayTimer.value = window.setTimeout(removeTodo, REMOVE_TIMEOUT);
    }
  }

  async function removeTodo() {
    clearRemoveDelayTimer();
    try {
      isRemovePending.value = true;
      await todosStore.removeTodo(props.todo.id);
      toastsStore.add({ message: 'Запись удалена', type: 'success'});
    } catch(e) {
      toastsStore.add({ message: 'Ошибка при удалении', type: 'error'});
    } finally {
      isRemovePending.value = false;
    }
  }

  onBeforeUnmount(() => {
    if (removeDelayTimer.value) {
      clearRemoveDelayTimer();
      void todosStore.removeTodo(props.todo.id)
        .then(() => {
          toastsStore.add({ message: 'Запись удалена', type: 'success'});
        }).catch(() => {
          toastsStore.add({ message: 'Ошибка при удалении', type: 'error' });
        });
    }
  })
</script>

<style lang="sass">
.todos-item
  width: 100%
  min-width: 1px
  display: flex
  align-items: center

.todos-item_main
  flex-grow: 1
  min-width: 1px
  margin-right: 12px

.todos-item_actions
  display: flex
  align-items: center
  gap: 10px
</style>
