<!--
  Shared confirm sheet.
  Desktop: centered dialog. Mobile: bottom sheet.
  type picks the icon, color, and button labels. title and message always come from props.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VDialog } from 'vuetify/components';
import {
    mdiAccountCancelOutline,
    mdiAlertOutline,
    mdiCheckCircleOutline,
    mdiCloseCircleOutline,
    mdiDeleteOutline,
    mdiHelpCircleOutline,
    mdiInformationOutline
} from '@mdi/js';

export type ConfirmationType = 'delete' | 'block' | 'approve' | 'reject' | 'info' | 'warning' | 'confirm';

interface ConfirmationPreset {
    confirmText: string;
    cancelText: string;
    color: string;
    icon: string;
    hideCancel: boolean;
}

const presets: Record<ConfirmationType, ConfirmationPreset> = {
    delete: {
        confirmText: 'Delete',
        cancelText: 'Cancel',
        color: 'error',
        icon: mdiDeleteOutline,
        hideCancel: false
    },
    block: {
        confirmText: 'Block',
        cancelText: 'Cancel',
        color: 'warning',
        icon: mdiAccountCancelOutline,
        hideCancel: false
    },
    approve: {
        confirmText: 'Approve',
        cancelText: 'Cancel',
        color: 'success',
        icon: mdiCheckCircleOutline,
        hideCancel: false
    },
    reject: {
        confirmText: 'Reject',
        cancelText: 'Cancel',
        color: 'error',
        icon: mdiCloseCircleOutline,
        hideCancel: false
    },
    info: {
        confirmText: 'OK',
        cancelText: 'Close',
        color: 'info',
        icon: mdiInformationOutline,
        hideCancel: true
    },
    warning: {
        confirmText: 'Continue',
        cancelText: 'Cancel',
        color: 'warning',
        icon: mdiAlertOutline,
        hideCancel: false
    },
    confirm: {
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        color: 'primary',
        icon: mdiHelpCircleOutline,
        hideCancel: false
    }
};

const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        title: string;
        message: string;
        type?: ConfirmationType;
        confirmText?: string;
        cancelText?: string;
        icon?: string;
        color?: string;
        loading?: boolean;
        persistent?: boolean;
        hideCancel?: boolean;
    }>(),
    {
        type: 'confirm',
        loading: false,
        persistent: false
    }
);

const emit = defineEmits<{
    'update:modelValue': [value: boolean];
    confirm: [];
    cancel: [];
}>();

const { smAndDown } = useDisplay();
const sheet = computed(() => smAndDown.value);
const preset = computed(() => presets[props.type]);

const open = computed({
    get: () => props.modelValue,
    set: (value: boolean) => {
        if (!value && props.loading) return;
        emit('update:modelValue', value);
    }
});

const resolvedConfirmText = computed(() => props.confirmText ?? preset.value.confirmText);
const resolvedCancelText = computed(() => props.cancelText ?? preset.value.cancelText);
const resolvedIcon = computed(() => props.icon || preset.value.icon);
const resolvedColor = computed(() => props.color || preset.value.color);
const resolvedHideCancel = computed(() => props.hideCancel ?? preset.value.hideCancel);

function close() {
    if (props.loading) return;
    emit('cancel');
    open.value = false;
}
</script>

<template>
    <component :is="sheet ? VBottomSheet : VDialog" v-model="open" :max-width="sheet ? undefined : 400"
        :persistent="persistent || loading">
        <v-card :rounded="sheet ? 't-lg' : 'lg'" color="surface" :class="sheet ? 'confirmation-sheet' : undefined">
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

            <v-card-actions class="px-4 px-sm-6 pt-2 pb-4 d-flex flex-column flex-sm-row ga-2 mt-10 mb-2">
                <v-btn v-if="!resolvedHideCancel" variant="outlined" color="secondary" rounded="sm" size="large"
                    class="text-none flex-grow-1" :disabled="loading" @click="close">
                    {{ resolvedCancelText }}
                </v-btn>
                <v-btn variant="flat" :color="resolvedColor" rounded="sm" size="large" class="text-none flex-grow-1"
                    :loading="loading" @click="emit('confirm')">
                    {{ resolvedConfirmText }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </component>
</template>

<style scoped>
.confirmation-sheet {
    padding-bottom: env(safe-area-inset-bottom);
}
</style>
