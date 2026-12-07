<!--
  Shared error dialog.
  Desktop: centered dialog. Mobile: bottom sheet.
  type picks the icon and color. title and message always come from props.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VDialog } from 'vuetify/components';
import {
    mdiAlertOutline,
    mdiCheckCircleOutline,
    mdiCloseCircleOutline,
    mdiInformationOutline
} from '@mdi/js';

export type ErrorDialogType = 'error' | 'warning' | 'info' | 'success';

interface ErrorPreset {
    color: string;
    icon: string;
    actionText: string;
}

const presets: Record<ErrorDialogType, ErrorPreset> = {
    error: {
        color: 'error',
        icon: mdiCloseCircleOutline,
        actionText: 'OK'
    },
    warning: {
        color: 'warning',
        icon: mdiAlertOutline,
        actionText: 'OK'
    },
    info: {
        color: 'info',
        icon: mdiInformationOutline,
        actionText: 'OK'
    },
    success: {
        color: 'success',
        icon: mdiCheckCircleOutline,
        actionText: 'OK'
    }
};

const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        title: string;
        message?: string;
        type?: ErrorDialogType;
        icon?: string;
        color?: string;
        actionText?: string;
        persistent?: boolean;
    }>(),
    {
        message: '',
        type: 'error',
        persistent: false
    }
);

const emit = defineEmits<{
    'update:modelValue': [value: boolean];
    close: [];
}>();

const { smAndDown } = useDisplay();
const sheet = computed(() => smAndDown.value);
const preset = computed(() => presets[props.type]);

const open = computed({
    get: () => props.modelValue,
    set: (value: boolean) => emit('update:modelValue', value)
});

const resolvedIcon = computed(() => props.icon || preset.value.icon);
const resolvedColor = computed(() => props.color || preset.value.color);
const resolvedActionText = computed(() => props.actionText || preset.value.actionText);

function close() {
    emit('close');
    open.value = false;
}
</script>

<template>
    <component :is="sheet ? VBottomSheet : VDialog" v-model="open" :max-width="sheet ? undefined : 400"
        :persistent="persistent">
        <v-card :rounded="sheet ? 't-lg' : 'lg'" " :class="sheet ? 'error-dialog-sheet' : undefined">
            <v-sheet v-if="sheet" class="mx-auto mt-2 flex-shrink-0" width="40" height="4" rounded
                color="grey-lighten-1" />

            <v-card-text class="text-center px-4 px-sm-6 pt-6 pb-2">
                <v-avatar :color="resolvedColor" variant="tonal" size="80" class="mb-4">
                    <v-icon :icon="resolvedIcon" size="48" />
                </v-avatar>
                <div class="text-h6 text-darkText text-wrap">{{ title }}</div>
                <slot>
                    <p v-if="message" class="text-body-2 text-medium-emphasis mt-2 mb-0">{{ message }}</p>
                </slot>
            </v-card-text>

            <v-card-actions class="px-4 px-sm-6 pt-2 pb-4 d-flex mt-6 mb-2">
                <v-btn variant="flat" :color="resolvedColor" size="large" class="text-none flex-grow-1" @click="close">
                    {{ resolvedActionText }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </component>
</template>

<style scoped>
.error-dialog-sheet {
    padding-bottom: env(safe-area-inset-bottom);
}
</style>
