import { ref, watch, type Ref } from 'vue';
import { useAuthSnackbar } from '@/composables/useAuthSnackbar';
import {
  asScheduleRecord,
  deleteScheduling,
  getScheduling,
  listScheduling,
  schedulingErrorMessage,
  type ScheduleListRow,
  type ScheduleRecord
} from '@/utils/scheduling/api';
import type { ScheduleResource } from '@/utils/scheduling/forms';

export function useScheduleList(resource: Ref<ScheduleResource | null>) {
  const searchQuery = ref('');
  const page = ref(1);
  const itemsPerPage = 20;
  const items = ref<ScheduleListRow[]>([]);
  const records = ref<Record<number, ScheduleRecord>>({});
  const loading = ref(false);
  const totalItems = ref(0);
  const totalPages = ref(1);
  const formOpen = ref(false);
  const editing = ref<ScheduleRecord | null>(null);
  const deleteId = ref<number | null>(null);
  const deleting = ref(false);
  const { visible, message, type, showError, showSuccess } = useAuthSnackbar();
  let request = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function load(query = searchQuery.value) {
    const current = resource.value;
    const token = ++request;
    if (!current) {
      items.value = [];
      records.value = {};
      totalItems.value = 0;
      totalPages.value = 1;
      return;
    }
    loading.value = true;
    try {
      const result = await listScheduling(current, {
        search: query.trim(),
        page: page.value,
        pageSize: itemsPerPage
      });
      if (token !== request) return;
      items.value = result.rows;
      records.value = Object.fromEntries(result.records.map((row) => [row.id, row]));
      totalItems.value = result.total;
      totalPages.value = result.totalPages;
    } catch (error) {
      if (token !== request) return;
      showError(schedulingErrorMessage(error));
    } finally {
      if (token === request) loading.value = false;
    }
  }

  function onSearchInput(value?: string | null) {
    page.value = 1;
    clearTimeout(timer);
    timer = setTimeout(() => load(String(value || '')), 300);
  }

  function onPage(next: number) {
    page.value = next;
    load(searchQuery.value);
  }

  function openCreate() {
    editing.value = null;
    formOpen.value = true;
  }

  async function openEdit(id: number) {
    const current = resource.value;
    if (!current) return;
    formOpen.value = false;
    try {
      const record = asScheduleRecord(await getScheduling(current, id));
      editing.value = record || records.value[id] || null;
    } catch (error) {
      editing.value = records.value[id] || null;
      showError(schedulingErrorMessage(error));
    }
    if (editing.value) formOpen.value = true;
  }

  function askDelete(id: number) {
    deleteId.value = id;
  }

  async function confirmDelete() {
    const id = deleteId.value;
    const current = resource.value;
    if (!id || !current) return;
    deleting.value = true;
    try {
      await deleteScheduling(current, id);
      deleteId.value = null;
      showSuccess('Deleted.');
      await load(searchQuery.value);
    } catch (error) {
      showError(schedulingErrorMessage(error));
    } finally {
      deleting.value = false;
    }
  }

  function onSaved(text: string) {
    showSuccess(text);
    load(searchQuery.value);
  }

  watch(resource, () => {
    searchQuery.value = '';
    page.value = 1;
    load('');
  }, { immediate: true });

  const rangeStart = () => (totalItems.value === 0 ? 0 : (page.value - 1) * itemsPerPage + 1);
  const rangeEnd = () => Math.min(page.value * itemsPerPage, totalItems.value);

  return {
    searchQuery,
    page,
    itemsPerPage,
    items,
    records,
    loading,
    totalItems,
    totalPages,
    formOpen,
    editing,
    deleteId,
    deleting,
    visible,
    message,
    type,
    onSearchInput,
    onPage,
    openCreate,
    openEdit,
    askDelete,
    confirmDelete,
    onSaved,
    showError,
    rangeStart,
    rangeEnd
  };
}
