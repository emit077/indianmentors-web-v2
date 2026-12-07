<script setup lang="ts">
import { computed } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

export interface RosterPerson {
  key: string;
  name: string;
  code: string;
  to: RouteLocationRaw | null;
}

const props = defineProps<{
  tutor: RosterPerson | null;
  students: RosterPerson[];
}>();

const preview = computed(() => props.students.slice(0, 4));
const extra = computed(() => Math.max(0, props.students.length - preview.value.length));

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase());
  return letters.join('') || '?';
}
</script>

<template>
  <v-card variant="outlined" class="bg-surface" rounded="lg">
    <v-card-item>
      <v-list class="py-0" aria-label="Tutor">
        <v-list-item class="px-0" :to="tutor?.to || undefined" :ripple="Boolean(tutor?.to)" rounded="md">
          <template #prepend>
            <v-avatar variant="tonal" color="primary" rounded="md">
              <SvgSprite name="custom-user-fill" style="width: 20px; height: 20px" />
            </v-avatar>
          </template>
          <h6 class="text-subtitle-1 mb-0 text-break">{{ tutor?.name || 'No tutor assigned' }}</h6>
          <span class="text-caption text-lightText">{{ tutor?.code || 'Tutor' }}</span>
        </v-list-item>
      </v-list>

      <div class="d-flex align-center justify-space-between ga-3 mt-4">
        <span class="text-caption text-lightText">Students</span>
        <v-chip size="small" variant="tonal" color="primary" rounded="md">{{ students.length }}</v-chip>
      </div>

      <div v-if="students.length" class="d-flex align-center flex-wrap mt-3">
        <v-avatar v-for="(student, index) in preview" :key="student.key" size="35" variant="tonal" color="primary"
          :class="index ? 'ml-n2' : ''">
          <span class="text-caption font-weight-medium">{{ initials(student.name) }}</span>
          <v-tooltip activator="parent" location="top">{{ student.name }}</v-tooltip>
        </v-avatar>
        <v-avatar v-if="extra" size="35" variant="tonal" color="secondary" class="ml-n2">
          <span class="text-caption font-weight-medium">+{{ extra }}</span>
        </v-avatar>
      </div>
      <p v-else class="text-body-1 text-lightText mb-0 mt-3">No students are assigned to this batch.</p>

      <v-list v-if="students.length" class="py-0 mt-2" aria-label="Students">
        <v-list-item v-for="student in students" :key="student.key" class="px-0" :to="student.to || undefined"
          :ripple="Boolean(student.to)" rounded="md">
          <template #prepend>
            <v-avatar size="40" variant="outlined" color="borderLight" rounded="md">
              <span class="text-subtitle-1 text-darkText">{{ initials(student.name) }}</span>
            </v-avatar>
          </template>
          <h6 class="text-subtitle-1 mb-0 text-break">{{ student.name }}</h6>
          <span v-if="student.code" class="text-caption text-lightText">{{ student.code }}</span>
        </v-list-item>
      </v-list>
    </v-card-item>
  </v-card>
</template>
