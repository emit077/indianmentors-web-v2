<script setup lang="ts">
import { computed, ref } from 'vue';
import { attendanceRecords, type AttendanceRecord } from '../config/counsellor_profile';
import { mdiChevronLeft, mdiChevronRight } from '@mdi/js';

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const statusOrder = ['Present', 'Late', 'Leave', 'Absent'] as const;

const cursor = ref(new Date(2026, 9, 1));
const selectedKey = ref('2026-10-23');

const keyFor = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const parseKey = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const todayKey = keyFor(new Date());
const recordByDate = new Map(attendanceRecords.map((record) => [record.date, record]));

const monthKey = computed(() => keyFor(cursor.value).slice(0, 7));
const monthLabel = computed(() =>
  cursor.value.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
);

const monthRecords = computed(() => attendanceRecords.filter((record) => record.date.startsWith(monthKey.value)));

const summary = computed(() =>
  statusOrder.map((status) => ({
    label: status,
    value: monthRecords.value.filter((record) => record.status === status).length,
    color: attendanceColor(status)
  }))
);

const cells = computed(() => {
  const year = cursor.value.getFullYear();
  const month = cursor.value.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: Array<Date | null> = Array.from({ length: startOffset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) days.push(new Date(year, month, day));
  while (days.length % 7 !== 0) days.push(null);
  return days;
});

const selectedRecord = computed(() => recordByDate.get(selectedKey.value) ?? null);
const selectedDate = computed(() => parseKey(selectedKey.value));

const selectedLabel = computed(() => {
  const date = selectedDate.value;
  if (!date) return '';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
});

const emptyDetail = computed(() => {
  const date = selectedDate.value;
  if (!date || selectedRecord.value) return '';
  if (keyFor(date) > todayKey) return 'Not recorded yet.';
  if (date.getDay() === 0 || date.getDay() === 6) return 'Week off.';
  return 'No attendance recorded.';
});

const attendanceColor = (status: AttendanceRecord['status']) => {
  if (status === 'Present') return 'success';
  if (status === 'Late') return 'warning';
  if (status === 'Leave') return 'info';
  return 'error';
};

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const dayLabel = (date: Date, record?: AttendanceRecord) => {
  const label = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return record ? `${label}, ${record.status}` : label;
};

const selectDay = (date: Date) => {
  selectedKey.value = keyFor(date);
};

const shiftMonth = (delta: number) => {
  const next = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + delta, 1);
  cursor.value = next;
  const prefix = keyFor(next).slice(0, 7);
  const matches = attendanceRecords.filter((record) => record.date.startsWith(prefix));
  selectedKey.value = matches.length ? matches[matches.length - 1].date : '';
};
</script>

<template>
  <v-card class="bg-surface" variant="outlined" rounded="md">
    <v-card-item class="px-4 px-md-5 py-3">
      <div class="d-flex align-center justify-space-between ga-2">
        <div class="text-h5 font-weight-medium">Attendance</div>
        <div class="d-flex align-center">
          <v-btn icon variant="text" aria-label="Previous month" @click="shiftMonth(-1)">
            <v-icon :icon="mdiChevronLeft" />
          </v-btn>
          <div class="text-subtitle-1 font-weight-medium text-center month-label">{{ monthLabel }}</div>
          <v-btn icon variant="text" aria-label="Next month" @click="shiftMonth(1)">
            <v-icon :icon="mdiChevronRight" />
          </v-btn>
        </div>
      </div>
    </v-card-item>
    <v-divider />
    <v-card-text class="pa-4 pa-md-5">
      <v-row class="mb-2">
        <v-col v-for="item in summary" :key="item.label" cols="6" sm="3">
          <div class="text-body-2 text-medium-emphasis">{{ item.label }}</div>
          <div class="text-h6 font-weight-medium" :class="`text-${item.color}`">{{ item.value }}</div>
        </v-col>
      </v-row>

      <div class="d-flex flex-wrap ga-2 mb-4">
        <v-chip v-for="item in summary" :key="item.label" size="small" :color="item.color" variant="tonal">
          {{ item.label }}
        </v-chip>
      </div>

      <div class="calendar-grid mb-1">
        <div v-for="label in weekdayLabels" :key="label" class="text-caption text-medium-emphasis text-center py-1">
          {{ label }}
        </div>
      </div>
      <div class="calendar-grid">
        <div v-for="(date, index) in cells" :key="date ? keyFor(date) : `blank-${index}`">
          <v-btn v-if="date" class="day-btn" :class="{ 'day-selected': keyFor(date) === selectedKey }"
            :variant="recordByDate.get(keyFor(date)) ? 'tonal' : 'text'"
            :color="recordByDate.get(keyFor(date)) ? attendanceColor(recordByDate.get(keyFor(date))!.status) : undefined"
            :aria-label="dayLabel(date, recordByDate.get(keyFor(date)))" :aria-pressed="keyFor(date) === selectedKey"
            @click="selectDay(date)">
            <span class="d-flex flex-column align-center">
              <span class="text-body-2"
                :class="isWeekend(date) && !recordByDate.get(keyFor(date)) ? 'text-medium-emphasis' : ''">
                {{ date.getDate() }}
              </span>
              <span v-if="keyFor(date) === todayKey" class="today-mark bg-primary" />
            </span>
          </v-btn>
        </div>
      </div>

      <v-sheet v-if="selectedRecord" variant="outlined" rounded="md" class="pa-4 mt-4">
        <div class="d-flex align-center justify-space-between ga-3">
          <div>
            <div class="text-body-1 font-weight-medium">{{ selectedLabel }}</div>
            <div class="text-body-2 text-medium-emphasis">{{ selectedRecord.detail }}</div>
          </div>
          <v-chip size="small" :color="attendanceColor(selectedRecord.status)" variant="tonal">
            {{ selectedRecord.status }}
          </v-chip>
        </div>
      </v-sheet>
      <p v-else-if="selectedDate" class="text-body-2 text-medium-emphasis mt-4 mb-0">
        {{ selectedLabel }}. {{ emptyDetail }}
      </p>
      <p v-else class="text-body-2 text-medium-emphasis mt-4 mb-0">No attendance for this month.</p>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.month-label {
  min-width: 9.5rem;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.day-btn {
  min-width: 0 !important;
  width: 100%;
  height: 44px !important;
  padding: 0 !important;
}

.day-selected {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 1px;
}

.today-mark {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
</style>
