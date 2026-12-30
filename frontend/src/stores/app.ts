import { ref } from "vue";
import { defineStore } from "pinia";
import { useAuthStore } from "./auth";

export const useAppStore = defineStore('app', () => {
  const isAppInitialized = ref(false);

  let initAppPromise: Promise<void> | null = null;

  async function initApp() {
    if (isAppInitialized.value) return;

    if (!initAppPromise) {
      initAppPromise = (async () => {
        try {
          const authStore = useAuthStore();
          await authStore.checkAuth();
        } finally {
          isAppInitialized.value = true;
          initAppPromise = null;
        }
      })();
    }

    await initAppPromise;
  }

  return { isAppInitialized, initApp };
})
