<script setup lang="ts">
</script>

<template>
    <v-card class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
        <v-card-item class="px-4 px-md-5 py-3">
            <div class="d-flex align-center justify-space-between ga-3">
                <div class="text-h5 font-weight-medium">{{ section.title }}</div>
                <!-- Action buttons for edit and add -->
                <slot name="card-actions">
                </slot>
                <!--  -->
            </div>
        </v-card-item>
        <v-divider />
        <v-card-text class="pa-4 pa-md-5">
            <v-row>
                <v-col :cols="section?.cols || 12">
                    <slot name="content" />
                </v-col>
            </v-row>
        </v-card-text>
    </v-card>




</template>
