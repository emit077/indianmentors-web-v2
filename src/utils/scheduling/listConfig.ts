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
  detailRoute?: string;
}

export const listActions: SectionListColumn = {
  title: 'Actions',
  key: 'actions',
  align: 'end',
  sortable: false,
  formatType: 'dt_custom'
};
