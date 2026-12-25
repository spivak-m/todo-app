<template>
  <div class="todos-header">
    <div class="todos-header_main">
      <v-btn
        flat
        prepend-icon="mdi-plus"
        variant="plain"
        @click="emit('new')"
      >
        Добавить
      </v-btn>
    </div>

    <div class="todos-header_append">
      <v-menu
        open-on-hover
      >
        <template v-slot:activator="{ props }">
          <span v-bind="props">
            {{ currentFilter.name }}
          </span>
        </template>

        <v-list
          v-model:selected="filterProxy"
        >
          <v-list-item
            v-for="item in filterItems"
            :key="item.key"
            :value="item.key"
            :title="item.name"
          >
          </v-list-item>
        </v-list>
      </v-menu>

      <v-btn
        flat
        :icon="orderIcon"
        variant="plain"
        @click="changeOrder"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTodosStore, type Filter } from '@/stores/todos';

interface Emits {
  new: []
}

const emit = defineEmits<Emits>()

const todoStore = useTodosStore()

const filterItems = [
  { key: 'all', name: 'Все' },
  { key: 'active', name: 'Активные' },
  { key: 'done', name: 'Выполненные' },
]

// Адаптер между одиночным значением в сторе и массивом в v-list
const filterProxy = computed<Filter[]>({
  get: () => [todoStore.filter],
  set: (val) => {
    todoStore.filter = val[0] ?? 'all'
  },
})

const currentFilter = computed(() => filterItems.find(i => i.key === filterProxy.value[0])!)

const orderIcon = computed(() => {
  if(todoStore.order === 'desc') return 'mdi-sort-descending'
  else return 'mdi-sort-ascending'
})

function changeOrder() {
  if(todoStore.order === 'desc') todoStore.order = 'asc'
  else todoStore.order = 'desc'
}
</script>

<style lang="sass">
.todos-header
  width: 100%
  display: flex

.todos-header_main
  min-width: 1px
  flex-grow: 1
</style>
