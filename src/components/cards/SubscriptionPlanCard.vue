<script setup lang="ts">
import { computed } from 'vue';
import { mdiCheckCircle, mdiCrown, mdiDiamondStone, mdiMedal, mdiStar } from '@mdi/js';
import $format from '@/utils/format';
import type { SubscriptionPlan } from '@/views/subscription/planApi';

const props = withDefaults(
    defineProps<{
        plan: SubscriptionPlan;
        /** Primary border and the default "Best value" badge. */
        featured?: boolean;
        /** Corner label. An empty string hides it. */
        badge?: string;
        selected?: boolean;
        selectable?: boolean;
        showPrice?: boolean;
        showDuration?: boolean;
        showHighlights?: boolean;
        showExtras?: boolean;
        showAction?: boolean;
        /** Drop non-featured cards so a featured card sits higher. */
        raiseFeatured?: boolean;
        subtitle?: string;
        audience?: string;
        highlights?: string[];
        extras?: string[];
        priceCaption?: string;
    }>(),
    {
        featured: false,
        badge: undefined,
        selected: false,
        selectable: false,
        showPrice: true,
        showDuration: true,
        showHighlights: true,
        showExtras: false,
        showAction: true,
        raiseFeatured: false,
        subtitle: '',
        audience: '',
        highlights: undefined,
        extras: undefined,
        priceCaption: 'per month'
    }
);

const emit = defineEmits<{
    select: [plan: SubscriptionPlan];
}>();

const included = {
    gold: ['Standard support'],
    diamond: ['Priority support'],
    platinum: ['Premium support']
} as const;

const typeKey = computed(() => props.plan.plan_type.trim().toLowerCase());
const isFeatured = computed(() => props.featured);
const promise = computed(() => (typeKey.value === 'gold' || typeKey.value === 'diamond' || typeKey.value === 'platinum' ? included[typeKey.value] : []));

const icon = computed(() => {
    if (typeKey.value === 'diamond') return mdiDiamondStone;
    if (typeKey.value === 'platinum') return mdiCrown;
    return mdiMedal;
});

const fitLabel = computed(() => {
    const grade = props.audience || props.plan.grade_name;
    return [grade, props.plan.board, props.plan.plan_mode].filter(Boolean).join(' · ');
});

const commitment = computed(() => {
    const hours = props.plan.hours_per_day;
    const days = props.plan.days_in_a_week;
    const parts = [
        hours ? `${hours} ${hours === 1 ? 'hour' : 'hours'} a day` : '',
        days ? `${days} ${days === 1 ? 'day' : 'days'} a week` : '',
    ];
    return parts.filter(Boolean).join(' · ');
});

const highlightItems = computed(() => {
    if (props.highlights) return props.highlights;
    const mode = props.plan.plan_mode ? `${props.plan.plan_mode} classes` : '';
    const days = props.plan.days_in_a_week ? `${props.plan.days_in_a_week} days a week` : '';
    return [days, mode, ...promise.value].filter(Boolean);
});

const badgeLabel = computed(() => {
    if (props.badge === '') return '';
    if (props.badge) return props.badge;
    return isFeatured.value ? 'Best value' : '';
});

function money(raw: string) {
    const amount = Number(raw);
    if (raw === '' || !Number.isFinite(amount)) return '';
    return $format.formatMoney(amount);
}

const priceLabel = computed(() => money(props.plan.display_price || props.plan.price));
const chargedLabel = computed(() => {
    const shown = props.plan.display_price;
    const charged = props.plan.price;
    if (!shown || !charged || Number(shown) === Number(charged)) return '';
    return money(charged);
});


function onSelect() {
    emit('select', props.plan);
}
</script>

<template>
    <v-card rounded="md" class="plan-card h-100" variant="outlined" :ripple="selectable"
        :role="selectable ? 'button' : undefined" :aria-pressed="selectable ? selected : undefined"
        @click="selectable ? onSelect() : undefined">
        <v-chip v-if="badgeLabel" class=" float-right mt-5  text-capitalize text-caption font-weight-medium"
            color="amber" variant="flat" size="small" style="border-radius: 10px 0 0 10px;">
            <!-- <v-icon start size="14" :icon="mdiStar" /> -->
            {{ badgeLabel }}
        </v-chip>

        <v-card-text class="pa-4 pa-sm-5 ">
            <div class="d-flex align-center ga-3">
                <v-avatar color="primary50" size="40">
                    <v-icon :icon="icon" color="primary" size="22" />
                </v-avatar>
                <div class="text-h5 font-weight-bold text-break">{{ plan.plan_type }}</div>
            </div>
            <v-divider class="my-2"></v-divider>
            <div v-if="fitLabel" class="text-body-2 text-medium-emphasis mt-3">{{ fitLabel }}</div>
            <p v-if="subtitle" class="text-body-2 text-medium-emphasis mt-1 mb-0">{{ subtitle }}</p>

            <div v-if="showPrice && priceLabel" class="mt-4">
                <div class="text-h4 font-weight-bold">{{ priceLabel }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ priceCaption }}</div>
                <div v-if="chargedLabel" class="text-caption text-medium-emphasis mt-1">Charged {{ chargedLabel }}</div>
            </div>

            <div v-if="showDuration && commitment" class="text-body-2 mt-3">{{ commitment }}</div>

            <v-list v-if="showHighlights && highlightItems.length" density="compact" bg-color="transparent"
                class="pa-0 mt-3">
                <v-list-item v-for="item in highlightItems" :key="item" class="px-0" min-height="28">
                    <!-- <template #prepend>
                    </template> -->
                    <v-list-item-title class="pl-0 text-body-2 text-wrap">
                        <div class="d-flex align-center">
                            <v-icon :icon="mdiCheckCircle" size="18" color="primary" class="mr-3" opacity="100" />
                            <div>
                                {{ item }}
                            </div>
                        </div>

                    </v-list-item-title>
                </v-list-item>
            </v-list>

            <div v-if="showExtras && extras?.length" class="mt-3 ">
                <div v-for="item in extras" :key="item" class="text-body-2 text-medium-emphasis mb-1">{{ item }}</div>
            </div>

            <v-btn v-if="showAction" block class="mt-4 text-none " color="primary" :variant="'flat'"
                @click.stop="onSelect">
                Buy Now
            </v-btn>
        </v-card-text>
    </v-card>
</template>

<style scoped>
.plan-card--featured {
    border-color: rgb(var(--v-theme-primary));
    border-width: 2px;
}

.plan-card--selected {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
}
</style>
