export interface SectionListColumn {
  title: string;
  key: string;
  sortable: boolean;
  minWidth?: string;
  align?: 'start' | 'end' | 'center';
  formatType?: string;
}

export interface SectionListConfig {
  pageTitle: string;
  searchPlaceholder: string;
  emptyMessage: string;
  addLabel: string;
  headers: SectionListColumn[];
}

const actions: SectionListColumn = {
  title: 'Actions',
  key: 'actions',
  align: 'end',
  sortable: false,
  formatType: 'dt_custom'
};

export const sectionLists: Record<string, SectionListConfig> = {
  counsellings: {
    pageTitle: 'Counsellings',
    searchPlaceholder: 'Search counsellings...',
    emptyMessage: 'No counsellings found. Try adjusting your search or schedule the first one.',
    addLabel: 'Schedule counselling',
    headers: [
      { title: 'Counselling ID', key: 'reference', minWidth: '120px', sortable: false },
      { title: 'Student', key: 'student', minWidth: '160px', sortable: false },
      { title: 'Counsellor', key: 'counsellor', minWidth: '140px', sortable: false },
      { title: 'Schedule', key: 'schedule', minWidth: '140px', sortable: false },
      { title: 'Status', key: 'status', sortable: false },
      actions
    ]
  },
  demos: {
    pageTitle: 'Demos',
    searchPlaceholder: 'Search demos...',
    emptyMessage: 'No demos found. Try adjusting your search or schedule the first one.',
    addLabel: 'Schedule demo',
    headers: [
      { title: 'Demo ID', key: 'reference', minWidth: '110px', sortable: false },
      { title: 'Student', key: 'student', minWidth: '160px', sortable: false },
      { title: 'Teacher', key: 'tutor', minWidth: '140px', sortable: false },
      { title: 'Schedule', key: 'schedule', minWidth: '140px', sortable: false },
      { title: 'Status', key: 'status', sortable: false },
      actions
    ]
  },
  'virtual-interactions': {
    pageTitle: 'Virtual interactions',
    searchPlaceholder: 'Search virtual interactions...',
    emptyMessage: 'No virtual interactions found. Try adjusting your search or schedule the first one.',
    addLabel: 'Schedule virtual interaction',
    headers: [
      { title: 'Interaction ID', key: 'reference', minWidth: '130px', sortable: false },
      { title: 'Student', key: 'student', minWidth: '160px', sortable: false },
      { title: 'Teacher', key: 'teacher', minWidth: '140px', sortable: false },
      { title: 'Schedule', key: 'schedule', minWidth: '140px', sortable: false },
      { title: 'Status', key: 'status', sortable: false },
      actions
    ]
  },
  interviews: {
    pageTitle: 'Interviews',
    searchPlaceholder: 'Search interviews...',
    emptyMessage: 'No interviews found. Try adjusting your search or schedule the first one.',
    addLabel: 'Schedule interview',
    headers: [
      { title: 'Interview ID', key: 'reference', minWidth: '120px', sortable: false },
      { title: 'Teacher', key: 'teacher', minWidth: '160px', sortable: false },
      { title: 'Interviewer', key: 'interviewer', minWidth: '140px', sortable: false },
      { title: 'Schedule', key: 'schedule', minWidth: '140px', sortable: false },
      { title: 'Status', key: 'status', sortable: false },
      actions
    ]
  },
  batches: {
    pageTitle: 'Batches',
    searchPlaceholder: 'Search batches...',
    emptyMessage: 'No batches found. Try adjusting your search or create the first one.',
    addLabel: 'Create batch',
    headers: [
      { title: 'Batch', key: 'reference', minWidth: '120px', sortable: false },
      { title: 'Name', key: 'name', minWidth: '160px', sortable: false },
      { title: 'Tutor', key: 'tutor', minWidth: '140px', sortable: false },
      { title: 'Students', key: 'students', minWidth: '100px', sortable: false },
      { title: 'Status', key: 'status', sortable: false },
      actions
    ]
  }
};
