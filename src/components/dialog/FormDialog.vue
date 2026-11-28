<!--
  Shared form shell.
  Desktop: centered dialog, or a full-screen dialog when fullscreen is set.
  Mobile: bottom sheet with a drag handle, scrollable body, and pinned actions.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VDialog } from 'vuetify/components';
import { mdiClose } from '@mdi/js';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    fullscreen?: boolean;
    persistent?: boolean;
  }>(),
  {
    title: '',
    fullscreen: false,
    persistent: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const { smAndDown } = useDisplay();

const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

const sheet = computed(() => smAndDown.value);
const desktopFullscreen = computed(() => props.fullscreen && !sheet.value);

const shellProps = computed(() => {
  if (sheet.value) return { persistent: props.persistent };
  if (desktopFullscreen.value) {
    return {
      fullscreen: true,
      persistent: props.persistent,
      transition: 'dialog-bottom-transition'
    };
  }
  return { maxWidth: 760, persistent: props.persistent };
});

const cardRounded = computed(() => {
  if (sheet.value) return 't-lg';
  if (desktopFullscreen.value) return '0';
  return 'lg';
});
</script>

<template>
  <component :is="sheet ? VBottomSheet : VDialog" v-model="open" v-bind="shellProps" scrollable>
    <v-card
      :rounded="cardRounded"
      :color="desktopFullscreen ? 'background' : 'surface'"
      :class="sheet ? 'form-dialog-sheet' : desktopFullscreen ? 'form-dialog-screen d-flex flex-column h-100' : undefined"
    >
      <v-sheet v-if="sheet" class="mx-auto mt-2 flex-shrink-0" width="40" height="4" rounded color="grey-lighten-1" />

      <v-toolbar v-if="desktopFullscreen" color="surface" density="comfortable" flat class="flex-shrink-0 px-1 px-md-3">
        <v-btn icon variant="text" aria-label="Close" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
        <v-toolbar-title class="text-h6 font-weight-medium text-darkText">{{ title }}</v-toolbar-title>
      </v-toolbar>

      <v-card-title v-else class="d-flex align-center justify-space-between py-3 flex-shrink-0">
        <div class="text-h6 text-wrap text-darkText">{{ title }}</div>
        <v-btn icon variant="text" aria-label="Close" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
      </v-card-title>

      <v-divider />

      <v-card-text :class="desktopFullscreen ? 'pa-0' : 'pa-4'">
        <v-container v-if="desktopFullscreen" class="form-dialog-screen__content py-4 py-md-6">
          <v-card color="surface" variant="outlined" rounded="lg" class="pa-4 pa-md-6">
            <slot />
          </v-card>
        </v-container>
        <slot v-else />
      </v-card-text>

      <v-divider />

      <v-card-actions
        :class="desktopFullscreen ? 'form-dialog-screen__footer bg-surface pa-0 flex-shrink-0' : 'pa-4 flex-shrink-0'"
      >
        <v-container v-if="desktopFullscreen" class="form-dialog-screen__content py-3">
          <slot name="actions" />
        </v-container>
        <div v-else class="w-100">
          <slot name="actions" />
        </div>
      </v-card-actions>
    </v-card>
  </component>
</template>

<style scoped>
.form-dialog-sheet {
  display: flex;
  flex-direction: column;
  max-height: min(92dvh, 92vh);
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

.form-dialog-sheet :deep(.v-card-text),
.form-dialog-screen :deep(.v-card-text) {
  min-height: 0;
  overflow-y: auto;
}

.form-dialog-screen {
  min-height: 100%;
}

.form-dialog-screen__content {
  width: 100%;
  max-width: 960px;
}
</style>
