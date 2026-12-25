<template>
  <v-dialog
    v-model="model"
    :max-width="props.maxWidth"
    :persistent="props.persistent"
  >
    <v-card :title="props.title">
      <template v-slot:append>
        <v-btn icon="mdi-close" @click="model = false" flat></v-btn>
      </template>

      <div class="py-4 px-6">
        <slot></slot>
      </div>

      <template #actions v-if="slots.actions">
        <slot name="actions"></slot>
      </template>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import { useSlots } from 'vue';

  interface Props {
    title: string;
    maxWidth: number | string;
    persistent: boolean;
  }

  defineOptions({
    name: 'UiDialog'
  })

  const model = defineModel({default: false})

  const props = defineProps<Props>()

  const slots = useSlots()
</script>

<style lang="sass">

</style>
