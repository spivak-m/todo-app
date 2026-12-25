<template>
  <div>
    <TodosHeader
      class="mb-4"
      @new="openTodoForm"
    />

    <TodosList
      :todos="todosStore.filteredAndOrderedItems"
      :loading="isLoading"
      @edit="openTodoForm"
    />

    <ui-dialog
      v-model="dialogValue"
      :title="targetTodo ? 'Редактирование' : 'Создание'"
      max-width="800"
      :persistent="isTodoCreateOrUpdatePending"
    >
      <TodosForm
        ref="todoForm"
        :todo="targetTodo"
        @submit="handleTodoFormSubmit"
      />

      <template #actions>
        <v-btn
          @click="todoForm!.submit()"
          :loading="isTodoCreateOrUpdatePending"
        >
          {{ targetTodo ? 'Сохранить' : 'Создать' }}
        </v-btn>

        <v-btn
          @click="dialogValue = false"
          :disabled="isTodoCreateOrUpdatePending"
        >
          Закрыть
        </v-btn>
      </template>
    </ui-dialog>
  </div>
</template>

<script setup lang="ts">
import { useTodosStore } from '@/stores/todos';
import { useToastsStore } from '@/stores/toasts';
import { onMounted, ref, useTemplateRef } from 'vue';
import TodosHeader from "@/components/Todos/TodosHeader.vue";
import TodosList from "@/components/Todos/TodosList.vue";
import TodosForm from '@/components/Todos/TodosForm.vue';
import type { Todo } from 'shared';
import type { TodoForm } from '@/components/Todos/types';

const todosStore = useTodosStore();
const toastsStore = useToastsStore();

const dialogValue = ref(false)
const targetTodo = ref<Todo | null>(null) // целевой элемент для редактирования
const isLoading = ref(true)
const todoForm = useTemplateRef('todoForm')
const isTodoCreateOrUpdatePending = ref(false)

async function fetchTodos(): Promise<void> {
  try {
    isLoading.value = true
    await todosStore.fetchTodos()
  } catch(e) {
    toastsStore.add({message: 'Ошибка при загрузке', type: 'error'})
  } finally {
    isLoading.value = false
  }
}

function openTodoForm(id: number | null = null) {
  targetTodo.value = id !== null
    ? todosStore.items.find(item => item.id === id) ?? null
    : null;

  dialogValue.value = true;
}

async function handleTodoFormSubmit(payload: TodoForm): Promise<void> {
  const isEdit = Boolean(targetTodo.value);

  try {
    isTodoCreateOrUpdatePending.value = true;

    if(targetTodo.value) {
      await todosStore.updateTodo(targetTodo.value.id, payload);
    } else {
      await todosStore.createTodo(payload);
    }

    toastsStore.add({
      message: isEdit ? 'Запись изменена' : 'Запись создана',
      type: 'success',
    });
    dialogValue.value = false;
  } catch(e) {
    console.error(e)
    toastsStore.add({
      message: isEdit ? 'Ошибка при изменении записи' : 'Ошибка при создании записи',
      type: 'error',
    });
  } finally {
    isTodoCreateOrUpdatePending.value = false;
  }
}

onMounted(() => {
  fetchTodos()
})
</script>

<style lang="sass">
.todos-view_content
  width: 100%
  max-width: 600px
  margin: 0 auto
</style>
