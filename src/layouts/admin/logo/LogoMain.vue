<template>
  <div class="logo">
    <RouterLink to="/dashboard/analytics" aria-label="logo">
      <div class="d-flex align-center ">
        <img src="@/assets/images/logo/im-logo-dashboard.png" alt="logo" width="150"/>
      </div>
      <v-divider class="mt-3 border-primary"></v-divider>
    </RouterLink>
  </div>
</template>
<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>
