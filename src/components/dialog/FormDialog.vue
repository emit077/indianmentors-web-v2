<!--
  Shared form shell for every screen.
  Phone: bottom sheet with a drag handle, scrollable body, and pinned actions.
  Tablet and desktop: centered dialog, or a full-screen dialog when fullscreen is set.
  Put fields in the form_body slot. Cancel and Save are the default actions;
  replace the actions slot when a screen needs a different set of buttons.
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
    /** Block dismiss while a request is in flight. */
    persistent?: boolean;
    /** Shows a spinner on the default Save button and disables Cancel. */
    saving?: boolean;
    /** Disables the default Save button without a spinner. */
    saveDisabled?: boolean;
    saveLabel?: string;
    cancelLabel?: string;
  }>(),
  {
    title: '',
    fullscreen: false,
    persistent: false,
    saving: false,
    saveDisabled: false,
    saveLabel: 'Save',
    cancelLabel: 'Cancel'
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [];
}>();

const { smAndDown } = useDisplay();

const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

// Small screens always use a sheet, even when fullscreen was requested.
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
    <v-card :rounded="cardRounded" :color="desktopFullscreen ? 'background' : 'surface'"
      :class="sheet ? 'form-dialog-sheet' : desktopFullscreen ? 'form-dialog-screen d-flex flex-column h-100' : undefined">
      <v-sheet v-if="sheet" class="mx-auto mt-2 flex-shrink-0" width="40" height="4" rounded color="grey-lighten-1" />

      <v-toolbar v-if="desktopFullscreen" density="comfortable" flat class="flex-shrink-0 px-1 px-md-3">
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
        <h5 class="text-h5 mb-0 text-break">{{ title }}</h5>
      </v-toolbar>

      <v-card-title v-else class="d-flex align-center justify-space-between py-3 flex-shrink-0 bg-secondary100">
        <h4 class="text-h4 pl-4 text-break">{{ title }}</h4>
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
      </v-card-title>

      <v-divider />
      <v-card-text :class="desktopFullscreen ? 'pa-0' : 'pa-4'">
        <!-- Same readable width on a sheet, a dialog, and a full-screen page. -->
        <v-container class="form-dialog__content py-4 py-md-6">
          <v-card :variant="desktopFullscreen ? 'outlined' : 'flat'" rounded="lg"
            :class="desktopFullscreen ? 'pa-4 pa-md-6' : 'pa-0'">
            <slot name="form_body" />
          </v-card>
        </v-container>
      </v-card-text>

      <!-- <v-divider /> -->

      <v-card-actions :class="desktopFullscreen ? 'bg-surface pa-0 flex-shrink-0' : 'flex-shrink-0'">
        <v-container class="form-dialog__content py-1">
          <slot name="actions">
            <v-row class="ma-0" dense justify="end">
              <v-col cols="6" sm="auto" class="ps-0 pe-1">
                <v-btn variant="outlined" color="primary" class="text-none" block :disabled="saving"
                  @click="open = false" min-width="120px" rounded="sm">
                  {{ cancelLabel }}
                </v-btn>
              </v-col>
              <v-col cols="6" sm="auto" class="pe-0 ps-1">
                <v-btn variant="flat" color="primary" class="text-none" block :loading="saving" :disabled="saveDisabled"
                  @click="emit('save')" min-width="120px" rounded="sm">
                  {{ saveLabel }}
                </v-btn>
              </v-col>
            </v-row>
          </slot>
        </v-container>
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

.form-dialog__content {
  width: 100%;
  max-width: 960px;
}
</style>
