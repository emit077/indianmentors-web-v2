<!--
  Empty workspace panel for StudentProfile.

  Section: a titled card with one message, used in the right pane when the active
  workspace tab is not Profile.

  Use case: Session, Subscription, and Setting do not have records yet. StudentProfile
  shows this card so those tabs still have a place to land.
-->
<script setup lang="ts">
defineProps<{
  title: string;
  message: string;
}>();
</script>

<template>
  <v-card class="bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="text-h6 font-weight-medium">{{ title }}</div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <p class="text-body-2 text-medium-emphasis mb-0">{{ message }}</p>
    </v-card-text>
  </v-card>
</template>
