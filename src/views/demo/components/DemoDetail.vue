<script setup lang="ts">
import AppointmentDetails from '@/components/schedule/AppointmentDetails.vue';
import detail from '../config/demo_details';
import form from '../config/demo_form';
</script>

<template>
  <AppointmentDetails section="demos" :detail="detail" :form="form" />
</template>
