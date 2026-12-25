<template>
  <v-app>
    <div
      v-if="!appStore.isAppInitialized"
      style="height: 100%; width: 100%; display: flex; align-items: center; justify-content: center;"
    >
      <v-progress-circular
        color="primary"
        indeterminate
      />
    </div>

    <template v-else>
      <AppHeader />

      <v-main>
        <v-container style="max-width: 800px;">
          <router-view v-slot="{ Component }">
            <v-fade-transition hide-on-leave>
              <component :is="Component" />
            </v-fade-transition>
          </router-view>
        </v-container>
      </v-main>
    </template>

    <Toasts />
  </v-app>
</template>

<script setup lang="ts">
  import { useAppStore } from './stores/app';

  import AppHeader from './components/common/AppHeader.vue';
  import Toasts from './components/common/Toasts.vue';

  const appStore = useAppStore()
</script>
