<!--
  Student wrapper around the shared empty workspace panel.

  Section: same titled message card as ProfileAreaPanel, kept next to the other
  student profile components.

  Use case: StudentProfile can drop this in for a workspace tab that is not built yet.
  The page currently uses ProfileAreaPanel directly for Session, Subscription, and Setting.
-->
<script setup lang="ts">
import ProfileAreaPanel from '@/components/profile/ProfileAreaPanel.vue';

defineProps<{
  title: string;
  message: string;
}>();
</script>

<template>
  <ProfileAreaPanel :title="title" :message="message" />
</template>
