<template>
  <v-app-bar app>
    <v-container class="d-flex align-center justify-space-between py-0 px-8" style="max-width: 800px;">
      <div class="flex-0-0 d-flex align-baseline mr-6">
        <v-toolbar-title class="flex-0-0">{{ pageTitle }}</v-toolbar-title>
        <span class="flex-0-0 ml-4 text-title-small text-grey" v-if="auth.isAuthenticated">{{ auth.user?.email }}</span>
      </div>

      <div
        class="flex-0-0 d-flex"
      >
        <v-btn v-if="auth.isAuthenticated" flat icon="mdi-logout" @click="logout" v-tooltip:bottom-end="'Выход'"></v-btn>
      </div>
    </v-container>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const pageTitle = computed(() => route.meta?.title)

async function logout() {
  await auth.logout();
  router.push('/login');
}
</script>

<style lang="sass">

</style>
