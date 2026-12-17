<script setup lang="ts">
import { computed } from 'vue';
import { mdiCheckCircleOutline, mdiClockOutline, mdiTimerSand } from '@mdi/js';
import $format from '@/utils/format';

const props = defineProps<{
    total: unknown;
    delivered: unknown;
    remaining: unknown;
}>();

const hours = computed(() => {
    const percent = Math.min(100, (Number(props.delivered) / Number(props.total)) * 100) || 0;
    const headline = percent >= 100 ? 'The hour limit for this batch is complete.' : `${$format.hourMin(props.remaining)} still to teach.`;
    return {
        percent: Math.round(percent),
        headline,
        cards: [
            { label: 'Total hours', value: $format.hourMin(props.total), icon: mdiClockOutline, color: 'primary' },
            { label: 'Taught so far', value: $format.hourMin(props.delivered), icon: mdiCheckCircleOutline, color: 'success' },
            { label: 'Hours left', value: $format.hourMin(props.remaining), icon: mdiTimerSand, color: 'warning' }
        ]
    };
});
</script>

<template>
    <v-row align="center">
        <v-col cols="12" sm="3" class="justify-center text-center">
            <v-progress-circular :model-value="hours.percent" :size="150" :width="25" color="primary"
                bg-color="secondary100">
                <span class="text-h4 font-weight-bold">{{ hours.percent }}%</span>
            </v-progress-circular>
        </v-col>
        <v-col cols="12" sm="9">
            <v-sheet color="secondary50" class="pa-5 h-100 rounded-md mb-4">
                <p class="text-h5 text-medium-emphasis my-0 text-center text-sm-start">{{ hours.headline }}</p>
            </v-sheet>
            <v-row dense>
                <v-col v-for="hoursCard in hours.cards" :key="hoursCard.label" cols="6" md="4">
                    <v-sheet color="secondary50" class="pa-5 h-100 rounded-md">
                        <div class="d-flex align-center">
                            <v-icon :icon="hoursCard.icon" size="30" :color="hoursCard.color" />
                            <div class="ml-2">
                                <div class="text-caption text-medium-emphasis">{{ hoursCard.label }}</div>
                                <div class="text-h6 font-weight-bold">{{ hoursCard.value }}</div>
                            </div>
                        </div>
                    </v-sheet>
                </v-col>
            </v-row>
        </v-col>
    </v-row>
</template>
