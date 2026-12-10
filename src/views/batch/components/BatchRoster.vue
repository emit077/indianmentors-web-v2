<script setup lang="ts">
import { computed } from 'vue';
import type { RouteLocationRaw } from 'vue-router';

export interface RosterPerson {
  key: string;
  name: string;
  code: string;
  to: RouteLocationRaw | null;
}

export interface RosterStaff {
  key: string;
  role: string;
  name: string;
  detail: string;
  icon: string;
  to: RouteLocationRaw | null;
}

const props = defineProps<{
  staff: RosterStaff[];
  students: RosterPerson[];
}>();

const preview = computed(() => props.students.slice(0, 4));
const extra = computed(() => Math.max(0, props.students.length - preview.value.length));

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?';
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface h-100" rounded="lg">
    <v-card-text class="pb-2">
      <h5 class="text-h5 mb-0">People</h5>
    </v-card-text>
    <v-divider />
    <v-list class="py-0" aria-label="Staff">
      <v-list-item v-for="member in staff" :key="member.key" class="py-4 px-4 px-sm-6" :to="member.to || undefined"
        :ripple="Boolean(member.to)">
        <template #prepend>
          <v-avatar variant="tonal" color="primary" rounded="md">
            <v-icon :icon="member.icon" size="20" />
          </v-avatar>
        </template>
        <h6 class="text-subtitle-1 mb-0 text-break">{{ member.name }}</h6>
        <span class="text-caption text-lightText text-break">{{ member.detail || member.role }}</span>
      </v-list-item>
    </v-list>

    <v-divider />
    <div class="d-flex align-center justify-space-between ga-3 px-4 px-sm-6 py-3">
      <div v-if="students.length" class="d-flex align-center">
        <v-avatar v-for="(student, index) in preview" :key="student.key" size="35" variant="tonal" color="primary"
          :class="index ? 'ml-n2' : ''">
          <span class="text-caption font-weight-medium">{{ initials(student.name) }}</span>
          <v-tooltip activator="parent" location="top">{{ student.name }}</v-tooltip>
        </v-avatar>
        <v-avatar v-if="extra" size="35" variant="tonal" color="secondary" class="ml-n2">
          <span class="text-caption">+{{ extra }}</span>
        </v-avatar>
      </div>
      <span v-else class="text-caption text-lightText">No students assigned</span>
      <v-chip size="small" variant="tonal" color="primary" rounded="md">{{ students.length }}</v-chip>
    </div>
    <v-list v-if="students.length" class="py-0" aria-label="Students">
      <v-list-item v-for="student in preview" :key="student.key" class="py-3 px-4 px-sm-6"
        :to="student.to || undefined" :ripple="Boolean(student.to)">
        <template #prepend>
          <v-avatar size="40" variant="outlined" color="borderLight" rounded="md">
            <span class="text-subtitle-1 text-darkText">{{ initials(student.name) }}</span>
          </v-avatar>
        </template>
        <h6 class="text-subtitle-1 mb-0 text-break">{{ student.name }}</h6>
        <span class="text-caption text-lightText">{{ student.code || 'Student' }}</span>
      </v-list-item>
    </v-list>
  </v-card>
</template>
