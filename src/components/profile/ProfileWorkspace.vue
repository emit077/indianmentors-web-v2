<!--
  Profile page shell used by StudentProfile.

  Section: the whole profile page under the app bar. The left column is the person.
  The right column is the workspace. On desktop only the right pane scrolls, and the
  section tab follows the card that is in view.

  Use case: open a student and move between Profile, Session, Subscription, and Setting.
  On Profile, the section bar jumps to Basic, Academic, Address, Tutoring, Tutor,
  Guardians, or Documents. Slots: title, identity, profile (those section cards),
  and panel (the other workspace tabs).
-->
<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { mdiAlertCircleOutline, mdiRefresh } from '@mdi/js';
import type { ProfileSectionLink, ProfileTab } from './types';

const workspace = defineModel<string>('workspace', { required: true });
const section = defineModel<string>('section', { required: true });

const props = withDefaults(
  defineProps<{
    tabs: readonly ProfileTab[];
    sections: readonly ProfileSectionLink[];
    loading?: boolean;
    error?: string | null;
    errorActionLabel?: string;
    errorIcon?: string;
    profileTab?: string;
  }>(),
  {
    loading: false,
    error: null,
    errorActionLabel: 'Retry',
    errorIcon: mdiRefresh,
    profileTab: 'profile'
  }
);

const emit = defineEmits<{
  retry: [];
}>();

const scrollingFromTab = ref(false);
const sectionScroller = ref<HTMLElement | null>(null);
const desktopSplit = ref(false);
let scrollFrame = 0;
let scrollTimer = 0;
let desktopQuery: MediaQueryList | null = null;

const syncSplit = () => {
  desktopSplit.value = desktopQuery?.matches ?? false;
};

const revealTab = (sectionKey: string) => {
  const tab = document.querySelector<HTMLElement>(`[data-section-nav="${sectionKey}"]`);
  const scroller = tab?.closest('.v-slide-group__container') as HTMLElement | null;
  if (!tab || !scroller) return;
  const tabBox = tab.getBoundingClientRect();
  const scrollerBox = scroller.getBoundingClientRect();
  if (tabBox.left < scrollerBox.left || tabBox.right > scrollerBox.right) {
    scroller.scrollBy({ left: tabBox.left - scrollerBox.left - 12, behavior: 'smooth' });
  }
};

const syncActiveSection = () => {
  if (workspace.value !== props.profileTab || scrollingFromTab.value || !props.sections.length) return;
  const scroller = sectionScroller.value;
  const paneTop = desktopSplit.value && scroller ? scroller.getBoundingClientRect().top : 0;
  const marker = desktopSplit.value ? paneTop + 72 : 160;
  let current = props.sections[0]?.key ?? '';
  for (const item of props.sections) {
    const element = document.getElementById(item.key);
    if (element && element.getBoundingClientRect().top <= marker) current = item.key;
  }
  if (current && current !== section.value) section.value = current;
};

const onScroll = () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(syncActiveSection);
};

const bindScroll = () => {
  window.removeEventListener('scroll', onScroll);
  sectionScroller.value?.removeEventListener('scroll', onScroll);
  const target = desktopSplit.value && sectionScroller.value ? sectionScroller.value : window;
  target.addEventListener('scroll', onScroll, { passive: true });
};

const scrollToSection = (sectionKey: unknown) => {
  const key = String(sectionKey || '');
  if (!props.sections.some((item) => item.key === key)) return;
  section.value = key;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduceMotion ? 'auto' : 'smooth';
  scrollingFromTab.value = true;
  const scroller = sectionScroller.value;
  const target = document.getElementById(key);
  if (desktopSplit.value && scroller && target) {
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 64;
    scroller.scrollTo({ top: Math.max(0, top), behavior });
  } else {
    target?.scrollIntoView({ behavior, block: 'start' });
  }
  window.clearTimeout(scrollTimer);
  scrollTimer = window.setTimeout(() => {
    scrollingFromTab.value = false;
  }, reduceMotion ? 50 : 800);
};

watch(section, (sectionKey) => revealTab(sectionKey));
watch(workspace, () => {
  sectionScroller.value?.scrollTo({ top: 0 });
});
watch(
  () => props.loading,
  () => nextTick(bindScroll),
  { flush: 'post' }
);
watch(desktopSplit, () => nextTick(bindScroll));

onMounted(() => {
  desktopQuery = window.matchMedia('(min-width: 960px)');
  desktopQuery.addEventListener('change', syncSplit);
  syncSplit();
  nextTick(bindScroll);
});

onBeforeUnmount(() => {
  desktopQuery?.removeEventListener('change', syncSplit);
  window.removeEventListener('scroll', onScroll);
  sectionScroller.value?.removeEventListener('scroll', onScroll);
  cancelAnimationFrame(scrollFrame);
  window.clearTimeout(scrollTimer);
});
</script>

<template>
  <div class="profile-page">
    <slot name="title" />

    <v-row v-if="loading">
      <v-col cols="12" md="4" lg="3">
        <v-skeleton-loader type="avatar, article" elevation="0" />
      </v-col>
      <v-col cols="12" md="8" lg="9">
        <v-skeleton-loader type="chip" elevation="0" />
        <v-skeleton-loader type="article" class="mt-4" elevation="0" />
      </v-col>
    </v-row>

    <v-row v-else-if="error" class="justify-center">
      <v-col cols="12" md="8">
        <v-card rounded="md" variant="flat" color="surface" class="pa-8 text-center">
          <v-icon :icon="mdiAlertCircleOutline" size="80" color="error" class="mb-4" />
          <h2 class="text-h5 mb-3">Oops! Something went wrong</h2>
          <p class="text-body-1 text-medium-emphasis mb-6">{{ error }}</p>
          <v-btn color="primary" size="large" rounded="md" @click="emit('retry')">
            <v-icon :icon="errorIcon" start />
            {{ errorActionLabel }}
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-else class="profile-split" align="stretch">
      <v-col class="profile-side" cols="12" md="4" lg="3">
        <slot name="identity" />
      </v-col>

      <v-col class="profile-main-col" cols="12" md="8" lg="9">
        <v-card v-if="tabs.length > 1" class="workspace-nav bg-surface d-none d-md-block" variant="outlined" rounded="none">
          <v-tabs v-model="workspace" color="primary" align-tabs="start" density="comfortable" show-arrows>
            <v-tab
              v-for="tab in tabs"
              :key="tab.value"
              :value="tab.value"
              class="text-uppercase text-caption text-medium-emphasis"
            >
              <v-icon :icon="tab.icon" start size="18" />
              {{ tab.title }}
            </v-tab>
          </v-tabs>
        </v-card>

        <div ref="sectionScroller" class="profile-main mt-4 pr-md-2">
          <template v-if="workspace === profileTab">
            <v-card v-if="sections.length" class="section-nav bg-surface mb-4" variant="outlined" rounded="md">
              <v-tabs
                :model-value="section"
                color="primary"
                align-tabs="start"
                density="comfortable"
                show-arrows
                @update:model-value="scrollToSection"
              >
                <v-tab
                  v-for="item in sections"
                  :key="item.key"
                  :value="item.key"
                  :data-section-nav="item.key"
                  class="text-uppercase text-caption text-medium-emphasis"
                >
                  {{ item.title }}
                </v-tab>
              </v-tabs>
            </v-card>
            <slot name="profile" />
          </template>
          <slot v-else name="panel" />
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped lang="scss">
.workspace-nav {
  position: sticky;
  top: 74px;
  z-index: 5;
}

:deep(.profile-section) {
  scroll-margin-top: 148px;
}

@media (min-width: 960px) {
  .profile-page {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 74px - 32px);
    max-height: calc(100vh - 74px - 32px);
    overflow: hidden;
  }

  .profile-split {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    flex-wrap: nowrap;
  }

  .profile-side {
    height: 100%;
    min-height: 0;
    min-width: 0;
    overflow: hidden;
  }

  .profile-side :deep(.v-card) {
    height: 100%;
    max-height: 100%;
    overflow: hidden;
  }

  .profile-main-col {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    min-width: 0;
  }

  .workspace-nav {
    position: static;
    flex-shrink: 0;
  }

  .profile-main {
    flex: 1 1 auto;
    height: auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .section-nav {
    position: sticky;
    top: 0;
    z-index: 4;
  }

  :deep(.profile-section) {
    scroll-margin-top: 64px;
  }
}
</style>
