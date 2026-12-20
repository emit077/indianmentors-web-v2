<!--
  Reassign a person by searching, then picking one row.
  Search starts after 3 letters. Phone: bottom sheet. Desktop: dialog.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { debounce } from 'lodash';
import { useDisplay } from 'vuetify';
import { VBottomSheet, VDialog } from 'vuetify/components';
import { mdiCheck, mdiClose, mdiMagnify } from '@mdi/js';
import { api } from '@/utils/axios';
import URLS from '@/constants/urls';
import $keys from '@/constants/keys';

export interface ReassignUser {
  id: number;
  userId: number | null;
  name: string;
  image: string;
  subtitle: string;
  accountType: string;
}

const MIN_SEARCH = 3;

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title?: string;
    /** tutor, counsellor, coordinator, student, staff, or all */
    userType?: string;
    saving?: boolean;
    /** Marks the person already assigned, using their user id. */
    currentUserId?: number | null;
  }>(),
  {
    title: 'Reassign',
    userType: 'tutor',
    saving: false,
    currentUserId: null
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [user: ReassignUser];
}>();

const { smAndDown } = useDisplay();
const sheet = computed(() => smAndDown.value);

const open = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    if (!value && props.saving) return;
    emit('update:modelValue', value);
  }
});

const query = ref('');
const users = ref<ReassignUser[]>([]);
const selected = ref<ReassignUser | null>(null);
const loading = ref(false);
const loadError = ref('');
let requestSerial = 0;

const trimmedQuery = computed(() => query.value.trim());
const canSearch = computed(() => trimmedQuery.value.length >= MIN_SEARCH);
const saveDisabled = computed(() => !selected.value || props.saving);

interface Source {
  url: string;
  collection: string;
  accountTypes: string[];
  label: string;
  mixedRoles: boolean;
  idFromUser: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function rowsFrom(payload: unknown, key: string) {
  if (Array.isArray(payload)) return payload;
  const record = asRecord(payload);
  const rows = record?.[key];
  return Array.isArray(rows) ? rows : [];
}

function sourceFor(userType: string): Source {
  const key = userType.trim().toLowerCase();
  if (key === 'student' || key === 'students' || key === $keys.ACCOUNT_STUDENT.toLowerCase()) {
    return {
      url: URLS.STUDENT_LIST,
      collection: 'students',
      accountTypes: [],
      label: 'student',
      mixedRoles: false,
      idFromUser: false
    };
  }
  if (['tutor', 'tutors', 'teacher', 'mentor', 'mentors', $keys.ACCOUNT_TEACHER.toLowerCase()].includes(key)) {
    return {
      url: URLS.TUTOR_LIST,
      collection: 'tutors',
      accountTypes: [],
      label: 'tutor',
      mixedRoles: false,
      idFromUser: false
    };
  }
  if (['counsellor', 'counselor', 'counsellors', 'counselors', 'academic_counsellor'].includes(key)) {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: [],
      label: 'counsellor',
      mixedRoles: true,
      idFromUser: true
    };
  }
  if (['coordinator', 'co-ordinator', 'coordinators', 'academic_coordinator'].includes(key)) {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: [],
      label: 'coordinator',
      mixedRoles: true,
      idFromUser: true
    };
  }
  return {
    url: URLS.SCHEDULING_STAFF,
    collection: 'staff',
    accountTypes: [],
    label: 'user',
    mixedRoles: true,
    idFromUser: true
  };
}

const source = computed(() => sourceFor(props.userType));
const searchLabel = computed(() => `Search ${source.value.label}`);

function toUser(row: unknown, current: Source): ReassignUser | null {
  const record = asRecord(row);
  if (!record) return null;
  const user = asRecord(record.user);
  const userIdRaw = Number(record.user_id ?? user?.user_id ?? user?.id ?? (current.idFromUser ? record.id : NaN));
  const profileId = Number(record.id);
  const id = current.idFromUser ? userIdRaw : profileId;
  if (!Number.isInteger(id) || id <= 0) return null;
  const name =
    text(user?.full_name) ||
    text(record.full_name) ||
    text(record.name) ||
    [text(record.first_name) || text(user?.first_name), text(record.last_name) || text(user?.last_name)]
      .filter(Boolean)
      .join(' ');
  const image = text(record.profile_picture) || text(user?.profile_picture);
  const accountType = text(record.account_type) || text(user?.account_type);
  const code = text(record.student_id) || text(record.tutor_id) || text(record.display_id) || text(user?.display_id);
  const contact = text(record.mobile) || text(user?.mobile);
  const subtitle = code || (current.mixedRoles && accountType && contact ? `${accountType} · ${contact}` : accountType || contact);
  return {
    id,
    userId: Number.isInteger(userIdRaw) && userIdRaw > 0 ? userIdRaw : current.idFromUser ? id : null,
    name: name || `User ${id}`,
    image,
    subtitle,
    accountType
  };
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function isCurrent(user: ReassignUser) {
  if (props.currentUserId == null) return false;
  return user.userId === props.currentUserId || user.id === props.currentUserId;
}

function reset() {
  search.cancel();
  requestSerial += 1;
  query.value = '';
  users.value = [];
  selected.value = null;
  loading.value = false;
  loadError.value = '';
}

async function load(searchText: string) {
  const serial = ++requestSerial;
  const current = source.value;
  loading.value = true;
  loadError.value = '';
  try {
    const payload = await api.get<unknown>(current.url, {
      params: {
        search: searchText,
        page: 1,
        page_size: 50,
        include_total: false
      }
    });
    if (serial !== requestSerial) return;
    const allowed = new Set(current.accountTypes);
    users.value = rowsFrom(payload, current.collection)
      .map((row) => toUser(row, current))
      .filter((user): user is ReassignUser => user !== null)
      .filter((user) => allowed.size === 0 || allowed.has(user.accountType));
    if (selected.value && !users.value.some((user) => user.id === selected.value?.id)) {
      selected.value = null;
    }
  } catch {
    if (serial !== requestSerial) return;
    users.value = [];
    loadError.value = `Could not load ${current.label}s.`;
  } finally {
    if (serial === requestSerial) loading.value = false;
  }
}

const search = debounce((value: string) => {
  void load(value);
}, 300);

function onQuery(value: string) {
  query.value = value ?? '';
  const next = query.value.trim();
  if (next.length < MIN_SEARCH) {
    search.cancel();
    requestSerial += 1;
    users.value = [];
    selected.value = null;
    loading.value = false;
    loadError.value = '';
    return;
  }
  search(next);
}

function pick(user: ReassignUser) {
  if (props.saving) return;
  selected.value = user;
}

function submit() {
  if (!selected.value || props.saving) return;
  emit('save', selected.value);
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) reset();
    else {
      search.cancel();
      requestSerial += 1;
    }
  }
);

watch(
  () => props.userType,
  () => {
    if (props.modelValue) reset();
  }
);

onBeforeUnmount(() => {
  search.cancel();
  requestSerial += 1;
});
</script>

<template>
  <component :is="sheet ? VBottomSheet : VDialog" v-model="open" :max-width="sheet ? undefined : 520"
    :persistent="saving" scrollable>
    <v-card :rounded="sheet ? 't-lg' : 'lg'" class="d-flex flex-column"
      :class="sheet ? 'reassign-sheet' : 'reassign-dialog'">
      <v-sheet v-if="sheet" class="mx-auto mt-2 flex-shrink-0" width="40" height="4" rounded color="grey-lighten-1" />

      <v-card-title class="d-flex align-center justify-space-between py-3 flex-shrink-0 bg-secondary100">
        <h4 class="text-h4 pl-4 text-break">{{ title }}</h4>
        <v-btn icon variant="text" aria-label="Close" :disabled="saving" @click="open = false">
          <v-icon :icon="mdiClose" />
        </v-btn>
      </v-card-title>

      <v-divider />

      <div class="px-4 pt-4 flex-shrink-0">
        <v-text-field :model-value="query" :label="searchLabel" placeholder="Type at least 3 letters"
          variant="outlined" hide-details="auto" clearable autocomplete="off" :disabled="saving"
          :hint="canSearch ? undefined : 'Search starts after 3 letters'" persistent-hint
          @update:model-value="onQuery">
          <template #prepend-inner>
            <v-icon :icon="mdiMagnify" />
          </template>
        </v-text-field>
      </div>

      <v-card-text class="reassign-list px-0 py-2">
        <v-progress-linear v-if="loading" indeterminate color="primary" />

        <div v-if="loadError" class="px-4 py-6">
          <p class="text-body-2 text-error mb-3">{{ loadError }}</p>
          <v-btn variant="outlined" color="primary" class="text-none" :disabled="saving" @click="load(trimmedQuery)">
            Try again
          </v-btn>
        </div>

        <div v-else-if="!canSearch" class="px-4 py-6">
          <p class="text-body-2 text-medium-emphasis mb-0">Type at least 3 letters to search {{ source.label }}s.</p>
        </div>

        <div v-else-if="!loading && !users.length" class="px-4 py-6">
          <p class="text-body-2 text-medium-emphasis mb-0">No matching {{ source.label }}s.</p>
        </div>

        <v-list v-else-if="users.length" class="py-0" aria-label="Search results" role="listbox">
          <v-list-item v-for="user in users" :key="user.id" :active="selected?.id === user.id" color="primary"
            :disabled="saving" role="option" :aria-selected="selected?.id === user.id" @click="pick(user)">
            <template #prepend>
              <v-avatar size="40" color="primary" variant="tonal">
                <v-img v-if="user.image" :src="user.image" :alt="user.name" cover />
                <span v-else class="text-caption font-weight-medium">{{ initials(user.name) }}</span>
              </v-avatar>
            </template>
            <v-list-item-title class="text-subtitle-2 text-break">{{ user.name }}</v-list-item-title>
            <v-list-item-subtitle v-if="user.subtitle || isCurrent(user)" class="text-break">
              {{ [user.subtitle, isCurrent(user) ? 'Current' : ''].filter(Boolean).join(' · ') }}
            </v-list-item-subtitle>
            <template #append>
              <v-icon v-if="selected?.id === user.id" :icon="mdiCheck" color="primary" />
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>

      <v-divider />

      <v-card-actions class="flex-shrink-0 px-4 py-3">
        <v-row class="ma-0" dense justify="end">
          <v-col cols="6" sm="auto" class="ps-0 pe-1">
            <v-btn variant="outlined" color="primary" class="text-none" block min-width="120" :disabled="saving"
              @click="open = false">
              Cancel
            </v-btn>
          </v-col>
          <v-col cols="6" sm="auto" class="pe-0 ps-1">
            <v-btn variant="flat" color="primary" class="text-none" block min-width="120" :loading="saving"
              :disabled="saveDisabled" @click="submit">
              Save
            </v-btn>
          </v-col>
        </v-row>
      </v-card-actions>
    </v-card>
  </component>
</template>

<style scoped>
.reassign-sheet {
  max-height: min(92dvh, 92vh);
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

.reassign-dialog {
  max-height: min(80dvh, 80vh);
}

.reassign-list {
  min-height: 180px;
  overflow-y: auto;
}
</style>
