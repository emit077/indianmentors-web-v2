<script setup lang="ts">
import ComponentTitle from '@/components/shared/ComponentTitle.vue';
import $format from '@/utils/format';

const pageHeaderConfig = {
  pageTitle: 'Formats',
  pageDescription: 'Shared display helpers from src/utils/format.ts',
  breadcrumbs: [
    { title: 'Home', disabled: false, to: { name: 'Default' } },
    { title: 'Formats', disabled: true }
  ]
};

const statusSamples = [
  'Active',
  'Approved',
  'Batch Created',
  'Cancelled',
  'Completed',
  'Contact Attempted',
  'Contact Pending',
  'Counseling Scheduled',
  'Counseling cancelled',
  'Counseling re-Scheduled',
  'Decision Pending',
  'Demo Cancelled',
  'Demo Failed',
  'Demo Pending [looking for coordinator]',
  'Demo Requested',
  'Demo Scheduled',
  'Demo Success : Subscription Pending',
  'Demo re-Scheduled',
  'Discontinued',
  'Disputed',
  'Experienced',
  'Expired',
  'Follow-up Required',
  'Fresher',
  'Hired',
  'In Progress',
  'In-compete',
  'Lead Lost',
  'No-Show',
  'On Hold',
  'Paid',
  'Pending',
  'Pending Approval',
  'Profile Verified',
  'Pursuing',
  'Quote Accepted',
  'Quote Rejected',
  'Quote Revised',
  'Quote Shared',
  'Recruiter Assigned',
  'Rejected',
  'Rescheduled',
  'Salary Negotiation Pending',
  'Scheduled',
  'Shortlisted',
  'Submitted',
  'Suspended',
  'Unassigned',
  'Under Review',
  'Verification Pending',
  'Virtual Interaction Cancelled',
  'Virtual Interaction Failed',
  'Virtual Interaction Pending',
  'Virtual Interaction Scheduled',
  'Virtual Interaction re-Scheduled',
  'Waiting for batch creation',
  'Withdrawn'
];

const sampleDate = '2026-11-28';
const samplePartDate = '2026-12-12';
const sampleStamp = '2026-11-28T05:47:00';
const sampleTime = '09:30:00';
const samples = [
  {
    group: 'Empty and text', rows: [
      { name: 'empty', call: '$format.empty', result: $format.empty },
      { name: 'text', call: "$format.text('  Hello  ')", result: $format.text('  Hello  ') },
      { name: 'dash', call: '$format.dash(null)', result: $format.dash(null) }
    ]
  },
  {
    group: 'Date and time', rows: [
      { name: 'date', call: `$format.date('${sampleDate}')`, result: $format.date(sampleDate) },
      { name: 'dateFormat MM', call: `$format.dateFormat('${samplePartDate}', 'MM')`, result: $format.dateFormat(samplePartDate, 'MM') },
      { name: 'dateFormat YY', call: `$format.dateFormat('${samplePartDate}', 'YY')`, result: $format.dateFormat(samplePartDate, 'YY') },
      { name: 'dateFormat YYYY', call: `$format.dateFormat('${samplePartDate}', 'YYYY')`, result: $format.dateFormat(samplePartDate, 'YYYY') },
      { name: 'dateFormat DD', call: `$format.dateFormat('${samplePartDate}', 'DD')`, result: $format.dateFormat(samplePartDate, 'DD') },
      { name: 'datetime', call: `$format.datetime('${sampleStamp}')`, result: $format.datetime(sampleStamp) },
      { name: 'time', call: `$format.time('${sampleTime}')`, result: $format.time(sampleTime) },
      { name: 'time 12-hour', call: `$format.time('${sampleTime}', undefined, true)`, result: $format.time(sampleTime, undefined, true) },
      { name: 'monthYear', call: `$format.monthYear('${sampleDate}')`, result: $format.monthYear(sampleDate) },
      { name: 'weekdayDate', call: `$format.weekdayDate('${sampleDate}')`, result: $format.weekdayDate(sampleDate) },
      { name: 'longDate', call: `$format.longDate('${sampleDate}')`, result: $format.longDate(sampleDate) },
      { name: 'relative', call: `$format.relative('${sampleStamp}')`, result: $format.relative(sampleStamp) }
    ]
  },
  {
    group: 'Money and numbers', rows: [
      { name: 'money', call: '$format.money(450)', result: $format.money(450) },
      { name: 'money with paise', call: "$format.money(450.5, 'INR', 2)", result: $format.money(450.5, 'INR', 2) },
      { name: 'formatCoins', call: '$format.formatCoins(12500)', result: $format.formatCoins(12500) },
      { name: 'formatSignedCoins', call: "$format.formatSignedCoins('credit', 200)", result: $format.formatSignedCoins('credit', 200) },
      { name: 'hours', call: '$format.hours(2.27)', result: $format.hours(2.27) },
      { name: 'hourMin', call: '$format.hourMin(5.2)', result: $format.hourMin(5.2) },
      { name: 'duration', call: "$format.duration('09:00', '10:30')", result: $format.duration('09:00', '10:30') }
    ]
  },
  {
    group: 'Other', rows: [
      { name: 'booleanFormat', call: '$format.booleanFormat(true)', result: $format.booleanFormat(true) },
      { name: 'mobileFormat', call: "$format.mobileFormat('9876543210')", result: $format.mobileFormat('9876543210') },
      { name: 'entryTypeLabel', call: "$format.entryTypeLabel('debit')", result: $format.entryTypeLabel('debit') },
      { name: 'statusColor', call: "$format.statusColor('Approved')", result: $format.statusColor('Approved') }
    ]
  }
];
</script>

<template>
  <ComponentTitle :config="pageHeaderConfig" />
  <v-row>
    <v-col v-for="sample in samples" :key="sample.group" cols="12">
      <v-card variant="outlined" class="bg-surface" rounded="md">
        <v-card-item>
          <v-card-title class="text-h6 pa-0">{{ sample.group }}</v-card-title>
        </v-card-item>
        <v-divider />
        <v-table>
          <thead>
            <tr>
              <th>Helper</th>
              <th>Call</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in sample.rows" :key="row.name">
              <td class="text-subtitle-2">{{ row.name }}</td>
              <td class="text-body-2 text-medium-emphasis">{{ row.call }}</td>
              <td class="text-body-1 font-weight-medium">{{ row.result }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-col>
  </v-row>
  <v-card variant="outlined" class="bg-surface mt-4" rounded="md">
    <v-card-item>
      <v-card-title class="text-h6 pa-0">Status colors</v-card-title>
    </v-card-item>
    <v-divider />
    <v-card-text class="d-flex flex-wrap ga-2">
      <v-chip v-for="status in statusSamples" :key="status" size="small" variant="tonal"
        :color="$format.statusColor(status)">
        {{ status }}
      </v-chip>
    </v-card-text>
  </v-card>
</template>
