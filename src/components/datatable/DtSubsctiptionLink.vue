<template>
    <div v-if="subscription" class="d-flex align-center ga-3">
        <v-avatar :size="avatarSize" color="primary" variant="tonal">
            <v-icon :icon="planIcon" />
        </v-avatar>

        <div class="flex-grow-1" style="min-width: 0">
            <div v-if="showNavigation && navRoute" class="text-subtitle-1 font-weight-medium text-truncate">
                <RouterLink class="name-link text-decoration-none d-inline-block" :to="navRoute">
                    {{ title }}
                </RouterLink>
            </div>
            <div v-else class="text-subtitle-1 font-weight-medium text-truncate">
                {{ title }}
            </div>
            <div v-if="showSubtitle && subtitleLine" class="text-body-2 text-medium-emphasis text-truncate">
                {{ subtitleLine }}
            </div>
        </div>
    </div>
    <div v-else class="text-subtitle-1">{{ $format.empty }}</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { mdiCrown, mdiDiamondStone, mdiMedal } from '@mdi/js';
import { encrypt } from '@/utils/crypto';
import $format from '@/utils/format';

export interface SubscriptionLinkData {
    id?: string | number;
    plan_name?: string;
    plan_type?: string;
    start_date?: string;
    end_date?: string;
    subscription_status?: string;
}

const props = withDefaults(
    defineProps<{
        subscription: SubscriptionLinkData | null;
        avatarSize?: number | string;
        showSubtitle?: boolean;
        subtitle?: string;
        showNavigation?: boolean;
    }>(),
    {
        avatarSize: 40,
        showSubtitle: true,
        showNavigation: true
    }
);

const router = useRouter();

const title = computed(() => props.subscription?.plan_name || props.subscription?.plan_type || 'Subscription');

const planIcon = computed(() => {
    const type = String(props.subscription?.plan_type || '').trim().toLowerCase();
    if (type === 'diamond') return mdiDiamondStone;
    if (type === 'platinum') return mdiCrown;
    return mdiMedal;
});

const subtitleLine = computed(() => {
    const custom = props.subtitle?.trim();
    if (custom) return custom;
    if (props.subtitle === '') return '';
    const start = $format.date(props.subscription?.start_date, '');
    const end = $format.date(props.subscription?.end_date, '');
    const period = [start, end].filter(Boolean).join(' – ');
    if (period) return period;
    return props.subscription?.plan_type || props.subscription?.subscription_status || '';
});

const navRoute = computed(() => {
    const id = props.subscription?.id;
    if (id == null || id === '') return null;
    if (!router.hasRoute('SubscriptionHistoryDetails')) return null;
    return { name: 'SubscriptionHistoryDetails', params: { id: encrypt(id) } };
});
</script>
