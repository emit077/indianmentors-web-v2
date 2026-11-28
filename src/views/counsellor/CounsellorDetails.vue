<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import ProfileSectionDialog from '@/components/profile/ProfileSectionDialog.vue';
import type { ProfileField as FormField } from '@/components/profile/profileFields';
import CommonHelpers from '@/utils/helpers/helper-functions';
import CounsellorDocuments from './components/CounsellorDocuments.vue';
import CounsellorIdentityPanel from './components/CounsellorIdentityPanel.vue';
import CounsellorWorkspacePanel from './components/CounsellorWorkspacePanel.vue';
import {
  bankFields,
  dummyCounsellor,
  dummyDocuments,
  employmentFields,
  pageConfig,
  personalFields,
  profileSections,
  statusColor,
  type ProfileField
} from './config/counsellor_profile';
import { mdiAccountOutline, mdiCalendarCheckOutline, mdiCashMultiple, mdiCogOutline, mdiPencilOutline, mdiPlus } from '@mdi/js';

const workspaceTabs = [
  { value: 'profile', title: 'Profile', icon: mdiAccountOutline },
  { value: 'attendance', title: 'Attendance', icon: mdiCalendarCheckOutline },
  { value: 'payout', title: 'Payout', icon: mdiCashMultiple },
  { value: 'settings', title: 'Settings', icon: mdiCogOutline }
] as const;

const profile = ref({ ...dummyCounsellor, bank: { ...dummyCounsellor.bank } });
const savePhoto = (picture: string) => {
  profile.value = { ...profile.value, picture };
};
const personal = computed(() => personalFields(profile.value));
const employment = computed(() => employmentFields(profile.value));
const bank = computed(() => bankFields(profile.value));
const editorOpen = ref(false);
const editorTitle = ref('');
const editorFields = ref<FormField[]>([]);
const editorValues = ref<Record<string, unknown>>({});
const editorKind = ref<'personal' | 'employment' | 'bank' | 'address'>('personal');
const editorIndex = ref<number | null>(null);

const toFormFields = (items: ReturnType<typeof personalFields>): FormField[] =>
  items
    .filter((item) => item.key)
    .map((item) => ({ key: item.key as string, label: item.label }));

const addressFormFields: FormField[] = [
  { key: 'kind', label: 'Address type', required: true },
  { key: 'location', label: 'Location', editFormat: 'location', editOnly: true, hidden: true, cols: 12 },
  { key: 'address', label: 'Address', required: true, cols: 12 },
  { key: 'city', label: 'City', required: true },
  { key: 'pincode', label: 'Pincode', required: true }
];

const openPersonalEdit = () => {
  editorKind.value = 'personal';
  editorTitle.value = 'Personal Information';
  editorFields.value = toFormFields(personal.value);
  editorValues.value = {
    firstName: profile.value.firstName,
    lastName: profile.value.lastName,
    gender: profile.value.gender,
    dateOfBirth: profile.value.dateOfBirth,
    mobile: profile.value.mobile,
    email: profile.value.email
  };
  editorOpen.value = true;
};

const openEmploymentEdit = () => {
  editorKind.value = 'employment';
  editorTitle.value = 'Employment';
  editorFields.value = toFormFields(employment.value);
  editorValues.value = {
    employeeId: profile.value.employeeId,
    designation: profile.value.designation,
    department: profile.value.department,
    reportingManager: profile.value.reportingManager,
    dateOfJoining: profile.value.dateOfJoining,
    workLocation: profile.value.workLocation,
    employmentType: profile.value.employmentType,
    status: profile.value.status
  };
  editorOpen.value = true;
};

const openBankEdit = () => {
  editorKind.value = 'bank';
  editorTitle.value = 'Bank Details';
  editorFields.value = toFormFields(bank.value);
  editorValues.value = { ...profile.value.bank };
  editorOpen.value = true;
};

const openAddressEdit = (index: number | null) => {
  editorKind.value = 'address';
  editorIndex.value = index;
  editorTitle.value = 'Address';
  editorFields.value = addressFormFields;
  editorValues.value = index === null ? { kind: 'Current', address: '', city: '', pincode: '' } : { ...profile.value.addresses[index] };
  editorOpen.value = true;
};

const saveEditor = (values: Record<string, unknown>) => {
  if (editorKind.value === 'personal') {
    profile.value = { ...profile.value, ...values } as typeof profile.value;
  } else if (editorKind.value === 'employment') {
    profile.value = { ...profile.value, ...values } as typeof profile.value;
  } else if (editorKind.value === 'bank') {
    profile.value = { ...profile.value, bank: { ...profile.value.bank, ...values } };
  } else {
    const next = [...profile.value.addresses];
    const record = {
      kind: String(values.kind || 'Current') as 'Permanent' | 'Current',
      address: String(values.address || ''),
      city: String(values.city || ''),
      pincode: String(values.pincode || '')
    };
    if (editorIndex.value === null) next.push(record);
    else next.splice(editorIndex.value, 1, record);
    profile.value = { ...profile.value, addresses: next };
  }
  editorOpen.value = false;
};
const activeWorkspace = ref<(typeof workspaceTabs)[number]['value']>('profile');
const activeSection = ref<(typeof profileSections)[number]['key']>(profileSections[0].key);
const scrollingFromTab = ref(false);
const sectionScroller = ref<HTMLElement | null>(null);
const desktopSplit = ref(false);
let scrollFrame = 0;
let scrollTimer = 0;
let desktopQuery: MediaQueryList | null = null;

const columnSpan = (field: ProfileField) => (field.wide ? 12 : undefined);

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
  if (activeWorkspace.value !== 'profile' || scrollingFromTab.value) return;
  const scroller = sectionScroller.value;
  const paneTop = desktopSplit.value && scroller ? scroller.getBoundingClientRect().top : 0;
  const marker = desktopSplit.value ? paneTop + 72 : 160;
  let current: (typeof profileSections)[number]['key'] = profileSections[0].key;
  for (const section of profileSections) {
    const element = document.getElementById(section.key);
    if (element && element.getBoundingClientRect().top <= marker) current = section.key;
  }
  if (current !== activeSection.value) activeSection.value = current;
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
  if (!profileSections.some((section) => section.key === key)) return;
  activeSection.value = key as (typeof profileSections)[number]['key'];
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

watch(activeSection, (sectionKey) => revealTab(sectionKey));
watch(activeWorkspace, () => {
  sectionScroller.value?.scrollTo({ top: 0 });
});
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
    <ComponentTitle :config="pageConfig.pageHeaderConfig" />
    <v-row class="profile-split" align="stretch">
      <v-col class="profile-side" cols="12" md="4" lg="3">
        <CounsellorIdentityPanel :profile="profile" @change="savePhoto" />
      </v-col>

      <v-col class="profile-main-col" cols="12" md="8" lg="9">
        <v-card class="workspace-nav bg-surface" variant="outlined" rounded="none">
          <v-tabs v-model="activeWorkspace" color="primary" align-tabs="start" density="comfortable" show-arrows>
            <v-tab v-for="tab in workspaceTabs" :key="tab.value" :value="tab.value"
              class="text-uppercase text-caption text-medium-emphasis">
              <v-icon :icon="tab.icon" start size="18" />
              {{ tab.title }}
            </v-tab>
          </v-tabs>
        </v-card>

        <div ref="sectionScroller" class="profile-main mt-4 pr-md-2">
          <template v-if="activeWorkspace === 'profile'">
            <v-card class="section-nav bg-surface mb-4" variant="outlined" rounded="md">
              <v-tabs :model-value="activeSection" color="primary" align-tabs="start" density="comfortable" show-arrows
                @update:model-value="scrollToSection">
                <v-tab v-for="section in profileSections" :key="section.key" :value="section.key"
                  :data-section-nav="section.key" class="text-uppercase text-caption text-medium-emphasis">
                  {{ section.navTitle }}
                </v-tab>
              </v-tabs>
            </v-card>

            <v-card id="personal" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="d-flex align-center justify-space-between ga-3">
                  <div class="text-h5 font-weight-medium">Personal Information</div>
                  <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
                    @click="openPersonalEdit">
                    <v-icon :icon="mdiPencilOutline" start />
                    Edit
                  </v-btn>
                </div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <v-row>
                  <v-col v-for="field in personal" :key="field.label" cols="12" :sm="columnSpan(field) ?? 6"
                    :md="columnSpan(field) ?? 4">
                    <div class="text-body-1 text-medium-emphasis mb-1">{{ field.label }}</div>
                    <div class="text-body-1 font-weight-medium text-break">{{ field.value || '—' }}</div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>

            <v-card id="address" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="d-flex align-center justify-space-between ga-3">
                  <div class="text-h5 font-weight-medium">Address</div>
                  <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
                    @click="openAddressEdit(null)">
                    <v-icon :icon="mdiPlus" start />
                    Add
                  </v-btn>
                </div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <v-row v-if="profile.addresses.length">
                  <v-col v-for="item in profile.addresses" :key="item.kind" cols="12" md="6">
                    <v-sheet variant="outlined" rounded="md" class="pa-4 h-100">
                      <v-chip size="small" color="primary" variant="tonal" class="mb-3">{{ item.kind }}</v-chip>
                      <div class="text-body-2 text-medium-emphasis mb-1">Address</div>
                      <div class="text-body-1 font-weight-medium text-break mb-3">{{ item.address || '—' }}</div>
                      <v-row>
                        <v-col cols="7" sm="8">
                          <div class="text-body-2 text-medium-emphasis mb-1">City</div>
                          <div class="text-body-1 font-weight-medium">{{ item.city || '—' }}</div>
                        </v-col>
                        <v-col cols="5" sm="4">
                          <div class="text-body-2 text-medium-emphasis mb-1">Pincode</div>
                          <div class="text-body-1 font-weight-medium">{{ item.pincode || '—' }}</div>
                        </v-col>
                      </v-row>
                    </v-sheet>
                  </v-col>
                </v-row>
                <p v-else class="text-body-2 text-medium-emphasis mb-0">No address added yet.</p>
              </v-card-text>
            </v-card>

            <v-card id="emergency" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="text-h5 font-weight-medium">Emergency Contact</div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <v-row v-if="profile.emergencyContacts.length">
                  <v-col v-for="person in profile.emergencyContacts" :key="person.mobile" cols="12" md="6">
                    <v-sheet variant="outlined" rounded="md" class="pa-4 h-100">
                      <div class="text-body-1 font-weight-medium">{{ person.name }}</div>
                      <div class="text-body-2 text-medium-emphasis mb-2">{{ person.relationship || '—' }}</div>
                      <v-btn variant="text" color="primary" class="text-none px-0"
                        :aria-label="`Call emergency contact ${person.name}`"
                        @click="CommonHelpers.launchDialpad(person.mobile)">
                        {{ person.mobile }}
                      </v-btn>
                    </v-sheet>
                  </v-col>
                </v-row>
                <p v-else class="text-body-2 text-medium-emphasis mb-0">No emergency contact added yet.</p>
              </v-card-text>
            </v-card>

            <v-card id="employment" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="d-flex align-center justify-space-between ga-3">
                  <div class="text-h5 font-weight-medium">Employment</div>
                  <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
                    @click="openEmploymentEdit">
                    <v-icon :icon="mdiPencilOutline" start />
                    Edit
                  </v-btn>
                </div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <v-row>
                  <v-col v-for="field in employment" :key="field.label" cols="12" sm="6" md="4">
                    <div class="text-body-1 text-medium-emphasis mb-1">{{ field.label }}</div>
                    <v-chip v-if="field.kind === 'status'" size="small" :color="statusColor(field.value)"
                      variant="tonal">
                      {{ field.value }}
                    </v-chip>
                    <v-chip v-else-if="field.kind === 'chip'" size="small" color="primary" variant="tonal">
                      {{ field.value }}
                    </v-chip>
                    <div v-else class="text-body-1 font-weight-medium text-break">{{ field.value || '—' }}</div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>

            <v-card id="bank" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="d-flex align-center justify-space-between ga-3">
                  <div class="text-h5 font-weight-medium">Bank Details</div>
                  <v-btn variant="flat" color="primary" size="small" class="text-none font-weight-medium"
                    @click="openBankEdit">
                    <v-icon :icon="mdiPencilOutline" start />
                    Edit
                  </v-btn>
                </div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <v-row>
                  <v-col v-for="field in bank" :key="field.label" cols="12" sm="6" md="4">
                    <div class="text-body-1 text-medium-emphasis mb-1">{{ field.label }}</div>
                    <v-chip v-if="field.kind === 'chip'" size="small" color="primary" variant="tonal">
                      {{ field.value }}
                    </v-chip>
                    <div v-else class="text-body-1 font-weight-medium text-break">{{ field.value || '—' }}</div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>

            <v-card id="documents" class="profile-section mb-4 bg-surface" variant="outlined" rounded="md">
              <v-card-item class="px-4 px-md-5 py-3">
                <div class="text-h5 font-weight-medium">My Documents</div>
              </v-card-item>
              <v-divider />
              <v-card-text class="pa-4 pa-md-5">
                <p class="text-body-2 text-medium-emphasis mb-4">
                  Offer letters, identity proofs, experience and appraisal letters, salary slips, contracts, and policy
                  documents. Policy documents are marked when they refresh automatically.
                </p>
                <CounsellorDocuments :documents="dummyDocuments" />
              </v-card-text>
            </v-card>
          </template>

          <CounsellorWorkspacePanel v-else :tab="activeWorkspace" />
        </div>
      </v-col>
    </v-row>
  </div>
  <ProfileSectionDialog v-model="editorOpen" :title="editorTitle" :fields="editorFields" :values="editorValues"
    :mode="editorKind === 'address' && editorIndex === null ? 'add' : 'edit'" @save="saveEditor" />
</template>

<style scoped lang="scss">
.workspace-nav {
  position: sticky;
  top: 74px;
  z-index: 5;
}

.profile-section {
  scroll-margin-top: 160px;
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

  .profile-section {
    scroll-margin-top: 64px;
  }
}
</style>
