<template>
  <div class="toast-container">
    <TransitionGroup name="toast-list">
      <v-alert
        v-for="toast in toastsStore.items"
        :key="toast.id"
        :model-value="true"
        :type="toast.type"
        :text="toast.message"
        :timeout="3000"
        timer="bottom"
        closable
        class="toast-item"
        @update:model-value="(val: boolean) => !val && toastsStore.remove(toast.id)"
      />
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useToastsStore } from '@/stores/toasts';

const toastsStore = useToastsStore()
</script>

<style lang="sass">
.toast-container
  position: fixed
  top: 16px
  right: 16px
  z-index: 9999
  display: flex
  flex-direction: column
  gap: 8px
  max-width: 380px
  width: calc(100vw - 32px)
  pointer-events: none /* чтобы клики мимо тостов проходили сквозь контейнер */

.toast-item
  pointer-events: auto /* возвращаем кликабельность самому тосту и крестику */

/* Анимация появления/скрытия */
.toast-list-enter-active,
.toast-list-leave-active
  transition: all 0.25s ease

.toast-list-enter-from
  opacity: 0
  transform: translateX(30px)

.toast-list-leave-to
  opacity: 0
  transform: translateX(30px)
</style>
