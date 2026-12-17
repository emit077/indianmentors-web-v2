<script setup lang="ts">
import type { ProfileSection } from '@/components/profile/profileFields';
import { mdiPencilOutline } from '@mdi/js';

defineProps<{
    section: Pick<ProfileSection, 'title' | 'sectionKey'> & {
        editBtn?: {
            enabled?: boolean;
            label?: string;
        };
    };
    hideDivider?: boolean;
}>();

const emit = defineEmits<{
    edit: [];
}>();
</script>

<template>
    <v-row no-gutters>
        <v-col>
            <v-card :id="section.sectionKey" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
                <v-card-item class="px-4 px-md-5 py-3">
                    <div class="d-flex align-center justify-space-between flex-wrap ga-3">
                        <h5 class="text-h5 mb-0 text-break">{{ section.title }}</h5>
                        <!-- edit button and actions -->
                        <div class="d-flex ga-2 ">
                            <slot name="card_actions" />
                            <v-btn rounded="md" variant="outlined" color="primary" v-if="section?.editBtn?.enabled"
                                class="text-none font-weight-medium bg-surface" @click="emit('edit')">
                                <v-icon :icon="mdiPencilOutline" start />
                                {{ section?.editBtn?.label || 'Edit' }}
                            </v-btn>
                        </div>
                        <!--  -->
                    </div>
                </v-card-item>
                <v-divider v-if="!section?.hideDivider" />
                <v-card-text class="pa-4 pa-md-5">
                    <slot name="body" />
                </v-card-text>
            </v-card>
        </v-col>
    </v-row>
</template>
