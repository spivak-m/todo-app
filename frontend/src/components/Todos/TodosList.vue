<template>
  <div class="todos-list">
    <span v-if="loading">Загрузка…</span>

    <template v-else-if="props?.todos.length">
      <TodosItem
        v-for="item in props.todos"
        :key="item.id"
        :todo="item"
        @edit="onTodoEditClick"
      />
    </template>

    <span v-else>Список пуст</span>
  </div>
</template>

<script setup lang="ts">
  import type { Todo } from 'shared';
  import TodosItem from './TodosItem.vue';

  interface Props {
    todos: Todo[]
    loading: boolean
  }

  interface Emits {
    edit: [number]
  }

  const emit = defineEmits<Emits>()

  const props = defineProps<Props>()

  function onTodoEditClick(id: number) {
    emit('edit', id)
  }
</script>

<style lang="sass">
.todos-list
  width: 100%
  display: flex
  flex-direction: column
  gap: 12px
</style>
