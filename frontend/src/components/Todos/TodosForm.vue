<template>
  <v-form
    ref="form"
  >
    <v-row>
      <v-col>
        <v-text-field
          label="Название"
          v-model="formData.title"
          :rules="[(v) => !!v || 'Обязательное поле']"
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col>
        <v-textarea
          label="Описание"
          v-model="formData.description"
        />
      </v-col>
    </v-row>
  </v-form>
</template>

<script setup lang="ts">
import type { Todo } from 'shared';
import { reactive, useTemplateRef, toRaw, watch } from 'vue';
import type { TodoForm } from './types';

interface Emits {
  submit: [TodoForm]
}

interface Props {
  todo: Todo | null
}

const emit = defineEmits<Emits>()
const props = defineProps<Props>()

const form = useTemplateRef('form')
const formData = reactive<TodoForm>({
  title: '',
  description: '',
})

async function submit() {
  if(!form.value) return;
  const isValid = (await form.value.validate())?.valid;

  if(isValid) {
    emit('submit', toRaw(formData))
  }
}

watch(
  () => props.todo,
  (todo) => {
    if (todo) {
      formData.title = todo.title;
      formData.description = todo.description ?? '';
    } else {
      formData.title = '';
      formData.description = '';
    }
  },
  { immediate: true }
);

defineExpose({
  submit,
})

</script>

<style lang="sass">

</style>
