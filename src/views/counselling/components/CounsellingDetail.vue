<script setup lang="ts">
import AppointmentDetails from '@/components/schedule/AppointmentDetails.vue';
import detail from '../config/counselling_details';
import form from '../config/counselling_form';
</script>

<template>
  <AppointmentDetails section="counsellings" :detail="detail" :form="form" />
</template>
