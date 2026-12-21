import {defineStore} from 'pinia';
import { ref } from 'vue';

export type ToastInput = {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export type Toast = ToastInput & {
  id: number;
}

export const useToastsStore = defineStore('toasts', () => {
  const items = ref<Toast[]>([])

  let nextId = 1

  function add(toast: ToastInput) {
    const id = nextId++
    items.value.push({
      id,
      ...toast
    })
  }

  function remove(id: number) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return {items, add, remove}
})
