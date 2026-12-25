import { defineStore } from "pinia"
import { computed, ref } from "vue"
import * as todosApi from "@/api/todos"
import type { Todo, CreateTodoInput, UpdateTodoInput } from 'shared';

export type Filter = 'all' | 'active' | 'done';
export type Order = 'desc' | 'asc';

export const useTodosStore = defineStore('todos', () => {
  const items = ref<Todo[]>([])
  const filter = ref<Filter>('all');
  const order = ref<Order>('desc');

  const filteredAndOrderedItems = computed<Todo[]>(() => {
    if(!items.value.length) return [];

    let result = [...items.value]
    if (filter.value === 'active') result = result.filter(i => !i.is_done)
    else if (filter.value === 'done') result = result.filter(i => i.is_done)

    result.sort((a, b) => {
      if(order.value === 'desc') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      else return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    })

    return result;
  })

  async function fetchTodos() {
    items.value = await todosApi.fetchTodos();
  }

  async function createTodo(input: CreateTodoInput): Promise<Todo> {
    const todo = await todosApi.createTodo(input);
    items.value.unshift(todo);
    return todo;
  }

  async function toggleTodo(id: number): Promise<void> {
    const todo = items.value.find(t => t.id === id);
    if (!todo) return;
    await updateTodo(id, { is_done: !todo.is_done });
  }

  async function updateTodo(id: number, input: UpdateTodoInput): Promise<Todo> {
    const todo = items.value.find(t => t.id === id);
    if(!todo) throw new Error(`Todo ${id} not found in store`);

    const snapshot = {...todo};
    Object.assign(todo, input);

    try {
      const updated = await todosApi.updateTodo(id, input);
      Object.assign(todo, updated);
      return updated;
    } catch(e) {
      Object.assign(todo, snapshot);
      throw e;
    }
  }

  async function removeTodo(id: number): Promise<void> {
    const idx = items.value.findIndex(t => t.id === id);
    if(idx === -1) throw new Error(`Todo ${id} not found in store`);

    await todosApi.removeTodo(id);
    items.value.splice(idx, 1);
  }

  return {items, filteredAndOrderedItems, filter, order, fetchTodos, createTodo, toggleTodo, updateTodo, removeTodo}
})
