<script setup lang="ts">
import AppointmentDetails from '@/components/schedule/AppointmentDetails.vue';
import detail from '../config/interview_details';
import form from '../config/interview_form';
</script>

<template>
  <AppointmentDetails section="interviews" :detail="detail" :form="form" />
</template>
