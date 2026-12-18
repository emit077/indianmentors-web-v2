<!--
  Searchable user dropdown for every account type: student, tutor, counsellor,
  coordinator, admin, and other staff.

  Each row shows the name and the profile photo when the API sends one.
  v-model is the record id: the student or tutor profile id, or the user id for staff.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { debounce } from 'lodash';
import { api } from '@/utils/axios';
import { rulesWithRequired } from '@/constants/validation_rules';
import $keys from '@/constants/keys';
import URLS from '@/constants/urls';

export interface UserOption {
  id: number;
  userId: number | null;
  name: string;
  image: string;
  subtitle: string;
  accountType: string;
}

const props = withDefaults(
  defineProps<{
    /** Student, tutor, counsellor, coordinator, admin, staff, or an account-type name. */
    userType: string;
    modelValue?: number | number[] | null;
    /** Name and photo for a value that is already selected, before search results return. */
    preset?: UserOption | UserOption[] | null;
    /** When set, the menu lists these people instead of searching the API. */
    choices?: UserOption[] | null;
    label?: string;
    placeholder?: string;
    multiple?: boolean;
    disabled?: boolean;
    clearable?: boolean;
    density?: 'default' | 'comfortable' | 'compact';
    hideDetails?: boolean | 'auto';
    errorMessages?: string | string[];
    rules?: ((value: unknown) => boolean | string)[];
    required?: boolean;
  }>(),
  {
    modelValue: null,
    preset: null,
    choices: null,
    label: '',
    placeholder: '',
    multiple: false,
    disabled: false,
    clearable: true,
    density: 'comfortable',
    hideDetails: true,
    errorMessages: () => [],
    rules: () => [],
    required: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number | number[] | null];
  selected: [user: UserOption | UserOption[] | null];
}>();

interface Source {
  url: string;
  collection: string;
  accountTypes: string[];
  /** Sent when the field is empty so the staff list opens on the right role. */
  searchHint: string;
  label: string;
  mixedRoles: boolean;
}

const COUNSELLOR_TYPES = [$keys.ACCOUNT_SENIOR_ACADEMIC_COUNSELOR, $keys.ACCOUNT_JUNIOR_ACADEMIC_COUNSELOR];
const ADMIN_TYPES = [$keys.ACCOUNT_ADMIN, $keys.ACCOUNT_SUPER_ADMIN];
const ACCOUNT_TYPES = [
  $keys.ACCOUNT_ADMIN,
  $keys.ACCOUNT_SUPER_ADMIN,
  $keys.ACCOUNT_STUDENT,
  $keys.ACCOUNT_TEACHER,
  $keys.ACCOUNT_BUSINESS_DEVELOPER,
  $keys.ACCOUNT_SENIOR_ACADEMIC_COUNSELOR,
  $keys.ACCOUNT_JUNIOR_ACADEMIC_COUNSELOR
];

const results = ref<UserOption[]>([]);
const known = ref<UserOption[]>([]);
const filterText = ref('');
const loading = ref(false);
const loadError = ref('');
let requestSerial = 0;

function isEveryone(userType: string) {
  const key = userType.trim().toLowerCase();
  return key === 'all' || key === 'users' || key === 'user';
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
  if (isEveryone(key)) {
    return { url: URLS.STUDENT_LIST, collection: 'students', accountTypes: [], searchHint: '', label: 'User', mixedRoles: true };
  }
  if (key === 'student' || key === 'students' || key === $keys.ACCOUNT_STUDENT.toLowerCase()) {
    return { url: URLS.STUDENT_LIST, collection: 'students', accountTypes: [], searchHint: '', label: 'Student', mixedRoles: false };
  }
  if (['tutor', 'tutors', 'teacher', 'mentor', 'mentors', $keys.ACCOUNT_TEACHER.toLowerCase()].includes(key)) {
    return { url: URLS.TUTOR_LIST, collection: 'tutors', accountTypes: [], searchHint: '', label: 'Tutor', mixedRoles: false };
  }
  if (['counsellor', 'counselor', 'counsellors', 'counselors'].includes(key)) {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: COUNSELLOR_TYPES,
      searchHint: 'Counselor',
      label: 'Counsellor',
      mixedRoles: false
    };
  }
  if (['coordinator', 'co-ordinator', 'coordinators'].includes(key)) {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: [],
      searchHint: '',
      label: 'Coordinator',
      mixedRoles: true
    };
  }
  if (key === 'admin' || key === 'admins') {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: ADMIN_TYPES,
      searchHint: 'Admin',
      label: 'Admin',
      mixedRoles: true
    };
  }
  const accountType = ACCOUNT_TYPES.find((type) => type.toLowerCase() === key);
  if (accountType && accountType !== $keys.ACCOUNT_STUDENT && accountType !== $keys.ACCOUNT_TEACHER) {
    return {
      url: URLS.SCHEDULING_STAFF,
      collection: 'staff',
      accountTypes: [accountType],
      searchHint: accountType,
      label: accountType,
      mixedRoles: false
    };
  }
  return { url: URLS.SCHEDULING_STAFF, collection: 'staff', accountTypes: [], searchHint: '', label: 'User', mixedRoles: true };
}

const source = computed(() => sourceFor(props.userType));
const fieldLabel = computed(() => props.label || source.value.label);
const fieldPlaceholder = computed(() => props.placeholder || `Search ${fieldLabel.value.toLowerCase()}`);
const fieldRules = computed(() => rulesWithRequired(props.required, fieldLabel.value, props.rules));

function toOption(row: unknown, mixedRoles: boolean): UserOption | null {
  const record = asRecord(row);
  if (!record) return null;
  const id = Number(record.id);
  if (!Number.isInteger(id)) return null;
  const user = asRecord(record.user);
  const name =
    text(user?.full_name) ||
    text(record.full_name) ||
    text(record.name) ||
    [text(record.first_name) || text(user?.first_name), text(record.last_name) || text(user?.last_name)].filter(Boolean).join(' ');
  const image = text(record.profile_picture) || text(user?.profile_picture);
  const accountType = text(record.account_type) || text(user?.account_type);
  const code = text(record.student_id) || text(record.tutor_id);
  const contact = text(record.mobile) || text(user?.mobile);
  const subtitle = code || (mixedRoles && accountType && contact ? `${accountType} · ${contact}` : accountType || contact);
  const userId = Number(user?.user_id ?? user?.id ?? (user ? NaN : record.id));
  return {
    id,
    userId: Number.isInteger(userId) ? userId : null,
    name: name || `User ${id}`,
    image,
    subtitle,
    accountType
  };
}

function remember(options: UserOption[]) {
  const map = new Map(known.value.map((option) => [option.id, option]));
  for (const option of options) map.set(option.id, option);
  known.value = [...map.values()];
}

function selectedIds() {
  if (Array.isArray(props.modelValue)) return props.modelValue;
  return props.modelValue == null ? [] : [props.modelValue];
}

function listed() {
  if (!props.choices) return results.value;
  const query = filterText.value.trim().toLowerCase();
  if (!query) return props.choices;
  return props.choices.filter(
    (option) => option.name.toLowerCase().includes(query) || option.subtitle.toLowerCase().includes(query)
  );
}

const items = computed(() => {
  const map = new Map<number, UserOption>();
  const pinned = new Set(selectedIds());
  for (const option of known.value) {
    if (pinned.has(option.id)) map.set(option.id, option);
  }
  for (const option of listed()) map.set(option.id, option);
  return [...map.values()];
});

function lookup(value: number | number[] | null): UserOption | UserOption[] | null {
  const find = (id: number) => items.value.find((option) => option.id === id) || known.value.find((option) => option.id === id) || null;
  if (Array.isArray(value)) return value.map(find).filter((option): option is UserOption => option !== null);
  if (value == null) return null;
  return find(value);
}

const selected = computed({
  get: () => props.modelValue ?? (props.multiple ? [] : null),
  set: (value: number | number[] | null | undefined) => {
    const next = value === undefined ? (props.multiple ? [] : null) : value;
    emit('update:modelValue', next);
    emit('selected', lookup(next));
  }
});

const messages = computed(() => {
  const passed = Array.isArray(props.errorMessages) ? props.errorMessages : props.errorMessages ? [props.errorMessages] : [];
  return loadError.value ? [...passed, loadError.value] : passed;
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function isAbort(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const name = 'name' in error ? String(error.name) : '';
  const code = 'code' in error ? String(error.code) : '';
  return name === 'CanceledError' || name === 'AbortError' || code === 'ERR_CANCELED';
}

function asUserOption(option: UserOption, role: string): UserOption {
  const roleLabel = option.accountType || role;
  const detail = option.subtitle && option.subtitle !== roleLabel && !option.subtitle.startsWith(`${roleLabel} ·`) ? option.subtitle : '';
  return {
    ...option,
    id: option.userId ?? option.id,
    accountType: roleLabel,
    subtitle: detail ? `${roleLabel} · ${detail}` : roleLabel
  };
}

function peopleFrom(result: PromiseSettledResult<unknown>, collection: string, role: string) {
  if (result.status !== 'fulfilled') return [];
  const options: UserOption[] = [];
  for (const row of rowsFrom(result.value, collection)) {
    const option = toOption(row, true);
    if (!option || option.userId == null) continue;
    options.push(asUserOption(option, role));
  }
  return options;
}

function dedupe(options: UserOption[]) {
  const map = new Map<number, UserOption>();
  for (const option of options) map.set(option.id, option);
  return [...map.values()];
}

async function load(query: string) {
  if (props.choices) {
    loading.value = false;
    return;
  }
  const serial = ++requestSerial;
  const current = source.value;
  loading.value = true;
  loadError.value = '';
  try {
    if (isEveryone(props.userType)) {
      const params = { search: query.trim() || undefined, page: 1, page_size: 50, include_total: false };
      const settled = await Promise.allSettled([
        api.get<unknown>(URLS.STUDENT_LIST, { params }),
        api.get<unknown>(URLS.TUTOR_LIST, { params }),
        api.get<unknown>(URLS.SCHEDULING_STAFF, { params })
      ]);
      if (serial !== requestSerial) return;
      const options = dedupe([
        ...peopleFrom(settled[0], 'students', 'Student'),
        ...peopleFrom(settled[1], 'tutors', 'Tutor'),
        ...peopleFrom(settled[2], 'staff', 'Staff')
      ]);
      if (!options.length && settled.every((item) => item.status === 'rejected')) {
        loadError.value = 'Could not load users.';
        results.value = [];
        return;
      }
      remember(options);
      results.value = options;
      return;
    }
    const payload = await api.get<unknown>(current.url, {
      params: {
        search: query.trim() || current.searchHint,
        page: 1,
        page_size: 50,
        include_total: false
      }
    });
    if (serial !== requestSerial) return;
    const allowed = new Set(current.accountTypes);
    const options = rowsFrom(payload, current.collection)
      .map((row) => toOption(row, current.mixedRoles))
      .filter((option): option is UserOption => option !== null)
      .filter((option) => allowed.size === 0 || allowed.has(option.accountType));
    remember(options);
    results.value = options;
  } catch (error) {
    if (serial !== requestSerial || isAbort(error)) return;
    loadError.value = `Could not load ${current.label.toLowerCase()}s.`;
    results.value = [];
  } finally {
    if (serial === requestSerial) loading.value = false;
  }
}

const search = debounce((query: string) => {
  void load(query);
}, 300);

function onSearch(value: string) {
  const query = value ?? '';
  if (!props.multiple && typeof props.modelValue === 'number') {
    const current = lookup(props.modelValue);
    if (current && !Array.isArray(current) && query === current.name) {
      filterText.value = '';
      return;
    }
  }
  if (props.choices) {
    filterText.value = query;
    return;
  }
  search(query);
}

function optionOf(raw: unknown): UserOption | null {
  const record = asRecord(raw);
  if (!record || typeof record.name !== 'string' || typeof record.id !== 'number') return null;
  return record as unknown as UserOption;
}

watch(
  () => props.preset,
  (preset) => {
    if (!preset) return;
    remember((Array.isArray(preset) ? preset : [preset]).filter((option) => option?.id));
  },
  { immediate: true }
);

watch(
  () => props.userType,
  () => {
    results.value = [];
    search.cancel();
    void load('');
  }
);

watch(
  () => props.choices,
  (choices, previous) => {
    if (choices) {
      search.cancel();
      requestSerial += 1;
      loading.value = false;
      return;
    }
    if (previous) void load('');
  }
);

onMounted(() => {
  if (!props.choices) void load('');
});

onBeforeUnmount(() => {
  search.cancel();
  requestSerial += 1;
});
</script>

<template>
  <v-autocomplete v-model="selected" :class="{ 'field-required': required }" :items="items" item-title="name"
    item-value="id" :label="fieldLabel" :placeholder="fieldPlaceholder" :multiple="multiple" :chips="multiple"
    :closable-chips="multiple" :disabled="disabled" :clearable="clearable" :density="density"
    :hide-details="hideDetails" :error-messages="messages" :rules="fieldRules" :required="required" :loading="loading"
    :custom-filter="() => true" no-data-text="No matching users" variant="outlined" autocomplete="off"
    :menu-props="{ maxHeight: 320 }" @update:search="onSearch">
    <template #item="{ props: itemProps, item }">
      <v-list-item v-bind="itemProps" :subtitle="optionOf(item.raw)?.subtitle || undefined">
        <template #prepend>
          <v-avatar size="36" color="primary" variant="tonal">
            <v-img v-if="optionOf(item.raw)?.image" :src="optionOf(item.raw)?.image" :alt="optionOf(item.raw)?.name"
              cover />
            <span v-else class="text-caption font-weight-medium">{{ initials(optionOf(item.raw)?.name ||
              String(item.title || '')) }}</span>
          </v-avatar>
        </template>
      </v-list-item>
    </template>

    <template v-if="!multiple" #selection="{ item }">
      <span class="d-inline-flex align-center overflow-hidden">
        <v-avatar size="24" color="primary" variant="tonal" class="mr-2">
          <v-img v-if="optionOf(item.raw)?.image" :src="optionOf(item.raw)?.image" cover
            :alt="optionOf(item.raw)?.name || ''" />
          <span v-else class="text-caption font-weight-medium">{{ initials(optionOf(item.raw)?.name || String(item.title
            || '')) }}</span>
        </v-avatar>
        <span class="text-body-2 text-truncate">{{ optionOf(item.raw)?.name || item.title }}</span>
      </span>
    </template>

    <template v-else #chip="{ props: chipProps, item }">
      <v-chip v-bind="chipProps" size="small">
        <template #prepend>
          <v-avatar start color="primary" variant="tonal">
            <v-img v-if="optionOf(item.raw)?.image" :src="optionOf(item.raw)?.image" cover
              :alt="optionOf(item.raw)?.name || ''" />
            <span v-else class="text-caption">{{ initials(optionOf(item.raw)?.name || String(item.title || ''))
              }}</span>
          </v-avatar>
        </template>
        {{ optionOf(item.raw)?.name || item.title }}
      </v-chip>
    </template>
  </v-autocomplete>
</template>
