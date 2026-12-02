<script setup lang="ts">
import AppointmentDetails from '@/components/schedule/AppointmentDetails.vue';
import detail from '../config/virtual_interaction_details';
import form from '../config/virtual_interaction_form';
</script>

<template>
  <AppointmentDetails section="virtual-interactions" :detail="detail" :form="form" />
</template>
