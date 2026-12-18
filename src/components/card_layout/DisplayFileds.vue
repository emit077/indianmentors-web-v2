<script setup lang="ts">
// Renders one row of labelled values. displayFormat picks text, a date, or a status chip.
import $format from '@/utils/format';
import $keys from '@/constants/keys';
import DtProfile from '@/components/datatable/DtProfile.vue';

defineProps<{
  fields: any;
  data: any;
}>();

</script>

<template>
  <v-row>
    <v-col :sm="field.cols || 3" :cols="3" v-for="field in fields" :key="field.key">
      <div class="text-caption font-weight-medium text-medium-emphasis mb-1">
        {{ field.label }}
      </div>
      <div v-if="data?.[field.key]">
        <div v-if="field.displayFormat === $keys.CUSTOM" class="text-subtitle-2 text-break">
          <slot :name="field.key" :data="data"></slot>
        </div>
        <div v-else-if="field.displayFormat === 'text'" class="text-subtitle-2 text-break">{{ data?.[field.key] }}</div>
        <div v-else-if="field.displayFormat === 'date'" class="text-subtitle-2 text-break">{{
          $format.date(data?.[field.key]) }}</div>
        <div v-else-if="field.displayFormat === 'time'" class="text-subtitle-2 text-break">{{
          $format.time(data?.[field.key]) }}</div>
        <div v-else-if="field.displayFormat === 'datetime'" class="text-subtitle-2 text-break">{{
          $format.datetime(data?.[field.key]) }}</div>
        <div v-else-if="field.displayFormat === 'status'" class="text-subtitle-2 text-break">
          <v-chip :color="field.color || $format.statusColor(data?.[field.key])" :variant="field.variant || 'tonal'"
            :size="field.size || 'small'" rounded="md">
            <span class="text-caption font-weight-bold">
              {{ data?.[field.key] }}
            </span>
          </v-chip>
        </div>
        <div v-else-if="field.displayFormat === 'currency'" class="text-subtitle-2 text-break">{{
          $format.money(data?.[field.key]) }}
        </div>
        <div v-else-if="field.displayFormat === 'hour_min'" class="text-subtitle-2 text-break">{{
          $format.hourMin(data?.[field.key]) }}
        </div>
        <div v-else-if="field.displayFormat === 'profile_link'" class="text-subtitle-2 text-break">
          <DtProfile :profile-data="data?.[field.key]" :show-navigation="true" :avatar-size="40"
            :show-subtitle="true" />
        </div>
        <div v-else class="text-subtitle-2 text-break">{{ data?.[field.key] }}</div>
      </div>
      <div v-else class="text-subtitle-2 text-break"> - </div>
    </v-col>
  </v-row>
</template>