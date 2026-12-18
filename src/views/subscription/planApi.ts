import axios from 'axios';
import { api } from '@/utils/axios';
import URLS from '@/constants/urls';

export interface DraftPlanRequest {
  board: string;
  offline_hourly_rate: number;
  online_hourly_rate: number;
  grade_increment: number;
  grade_count: number;
  days_in_a_week: 3 | 4 | 5 | 6;
}

export interface DraftPlanQuote {
  board: string;
  plan_type: string;
  plan_mode: string;
  plan_factor: string;
  grade_id: number | null;
  grade_name: string;
  grade_order: number;
  grade_difference: number;
  hourly_rate: string;
  grade_increment: string;
  days_in_a_week: number;
  hours_per_day: number;
  monthly_rate: string;
}

export interface CreatePlanRateCard {
  board: string;
  days_in_a_week: 3 | 4 | 5 | 6;
  grade_count: number;
  grade_increment: number;
  offline_hourly_rate: number;
  online_hourly_rate: number;
  hours_per_day?: number;
}

export interface CreatePlanRequest {
  city: string;
  state: string;
  country: string;
  franchise?: string;
  rate_cards: CreatePlanRateCard[];
}

export interface CreatePlanResult {
  created_count: number;
}

export interface SubscriptionPlan {
  id: number;
  plan_type: string;
  plan_mode: string;
  days_in_a_week: number;
  hours_per_day: number;
  city: string;
  state: string;
  country: string;
  franchise: string;
  grade: number | null;
  grade_name: string;
  board: string;
  price: string;
  display_price: string;
}

export interface SubscriptionPlanListResult {
  plans: SubscriptionPlan[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_more: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function wholeNumber(value: unknown): number | null {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function quoteFrom(value: unknown): DraftPlanQuote | null {
  if (!isRecord(value) || typeof value.board !== 'string' || typeof value.plan_type !== 'string') return null;
  const difference = wholeNumber(value.grade_difference) ?? 0;
  return {
    board: value.board,
    plan_type: String(value.plan_type),
    plan_mode: String(value.plan_mode ?? ''),
    plan_factor: String(value.plan_factor ?? ''),
    grade_id: wholeNumber(value.grade_id),
    grade_name: text(value.grade_name),
    grade_order: wholeNumber(value.grade_order) ?? difference + 1,
    grade_difference: difference,
    hourly_rate: String(value.hourly_rate ?? ''),
    grade_increment: String(value.grade_increment ?? ''),
    days_in_a_week: Number(value.days_in_a_week ?? 0),
    hours_per_day: Number(value.hours_per_day ?? 0),
    monthly_rate: String(value.monthly_rate ?? '')
  };
}

function gradeNames(grades: unknown[]) {
  const byId = new Map<number, string>();
  const byOrder = new Map<number, string>();
  for (const grade of grades) {
    if (!isRecord(grade)) continue;
    const name = text(grade.grade_name);
    const id = wholeNumber(grade.id);
    const order = wholeNumber(grade.order);
    if (!name) continue;
    if (id !== null) byId.set(id, name);
    if (order !== null) byOrder.set(order, name);
  }
  return { byId, byOrder };
}

export async function fetchDraftPlans(body: DraftPlanRequest): Promise<DraftPlanQuote[]> {
  const result = await api.post<unknown>(URLS.SUBSCRIPTION_PLAN_DRAFT, body, {
    skipDefaultErrorHandling: true
  });
  const plans = isRecord(result) && Array.isArray(result.plans) ? result.plans : [];
  const names = gradeNames(isRecord(result) && Array.isArray(result.grades) ? result.grades : []);
  return plans
    .map(quoteFrom)
    .filter((quote): quote is DraftPlanQuote => quote !== null)
    .map((quote) => {
      if (quote.grade_name) return quote;
      const gradeName =
        (quote.grade_id !== null ? names.byId.get(quote.grade_id) : undefined) ?? names.byOrder.get(quote.grade_order) ?? '';
      return gradeName ? { ...quote, grade_name: gradeName } : quote;
    });
}

function planFrom(value: unknown): SubscriptionPlan | null {
  if (!isRecord(value)) return null;
  const id = wholeNumber(value.id);
  if (id === null) return null;
  return {
    id,
    plan_type: text(value.plan_type),
    plan_mode: text(value.plan_mode),
    days_in_a_week: wholeNumber(value.days_in_a_week) ?? 0,
    hours_per_day: wholeNumber(value.hours_per_day) ?? 0,
    city: text(value.city),
    state: text(value.state),
    country: text(value.country),
    franchise: text(value.franchise),
    grade: wholeNumber(value.grade),
    grade_name: text(value.grade_name),
    board: text(value.board),
    price: String(value.price ?? ''),
    display_price: String(value.display_price ?? '')
  };
}

export async function fetchSubscriptionPlans(params: {
  search?: string;
  page?: number;
  page_size?: number;
  signal?: AbortSignal;
  grade?: number | null;
  board?: string;
  city?: string;
  plan_mode?: string;
}): Promise<SubscriptionPlanListResult> {
  const result = await api.get<unknown>(URLS.SUBSCRIPTION_PLAN_LIST, {
    params: {
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      page_size: params.page_size ?? 20,
      include_total: true,
      grade: params.grade ?? undefined,
      board: params.board?.trim() || undefined,
      city: params.city?.trim() || undefined,
      plan_mode: params.plan_mode?.trim() || undefined
    },
    signal: params.signal,
    skipDefaultErrorHandling: true
  });

  const rows = isRecord(result) && Array.isArray(result.plans) ? result.plans : [];
  const plans = rows.map(planFrom).filter((plan): plan is SubscriptionPlan => plan !== null);
  const page = isRecord(result) ? wholeNumber(result.page) ?? 1 : 1;
  const pageSize = isRecord(result) ? wholeNumber(result.page_size) ?? params.page_size ?? 20 : params.page_size ?? 20;
  const total = isRecord(result) ? wholeNumber(result.total) ?? plans.length : plans.length;
  const totalPages = isRecord(result) ? wholeNumber(result.total_pages) ?? 1 : 1;

  return {
    plans,
    page,
    page_size: pageSize,
    total,
    total_pages: totalPages,
    has_more: Boolean(isRecord(result) && result.has_more)
  };
}

export async function fetchGradeCount(): Promise<number> {
  const result = await api.get<unknown>(URLS.MASTER_GRADES, {
    skipDefaultErrorHandling: true
  });
  const rows = Array.isArray(result) ? result : [];
  let maxOrder = 0;
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const order = wholeNumber(row.order);
    if (order !== null && order > maxOrder) maxOrder = order;
  }
  return maxOrder > 0 ? maxOrder : rows.length;
}

export async function createSubscriptionPlans(body: CreatePlanRequest): Promise<CreatePlanResult> {
  const result = await api.post<unknown>(URLS.SUBSCRIPTION_PLAN_CREATE, body, {
    skipDefaultErrorHandling: true,
    showSuccessMessage: false
  });
  const createdCount = isRecord(result) ? wholeNumber(result.created_count) : null;
  return { created_count: createdCount ?? 0 };
}

export interface UpdatePlanRequest {
  plan_type?: string;
  plan_mode?: string;
  days_in_a_week?: number;
  hours_per_day?: number;
  city?: string;
  state?: string;
  country?: string;
  franchise?: string;
  grade?: number | null;
  board?: string | null;
  price?: number | string;
  display_price?: number | string;
}

export interface GradeOption {
  id: number;
  grade_name: string;
  order: number;
}

export async function fetchSubscriptionPlan(planId: number): Promise<SubscriptionPlan> {
  const result = await api.get<unknown>(URLS.SUBSCRIPTION_PLAN_DETAIL(planId), {
    skipDefaultErrorHandling: true
  });
  const plan = planFrom(result);
  if (!plan) throw new Error('Subscription plan not found');
  return plan;
}

export async function updateSubscriptionPlan(
  planId: number,
  body: UpdatePlanRequest
): Promise<SubscriptionPlan> {
  const result = await api.patch<unknown>(URLS.SUBSCRIPTION_PLAN_UPDATE(planId), body, {
    skipDefaultErrorHandling: true,
    showSuccessMessage: false
  });
  const plan = planFrom(result);
  if (!plan) throw new Error('Could not update subscription plan');
  return plan;
}

export async function fetchGradeOptions(): Promise<GradeOption[]> {
  const result = await api.get<unknown>(URLS.MASTER_GRADES, {
    skipDefaultErrorHandling: true
  });
  const rows = Array.isArray(result) ? result : [];
  return rows
    .map((row) => {
      if (!isRecord(row)) return null;
      const id = wholeNumber(row.id);
      const grade_name = text(row.grade_name);
      if (id === null || !grade_name) return null;
      return {
        id,
        grade_name,
        order: wholeNumber(row.order) ?? 0
      };
    })
    .filter((grade): grade is GradeOption => grade !== null)
    .sort((left, right) => left.order - right.order || left.id - right.id);
}

function apiErrorMessage(error: unknown, fallback: string, staffFallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (isRecord(data)) {
      if (typeof data.message === 'string' && data.message.trim()) return data.message;
      if (isRecord(data.errors)) {
        const first = Object.values(data.errors)[0];
        if (typeof first === 'string' && first.trim()) return first;
        if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
      }
    }
    if (error.response?.status === 401 || error.response?.status === 403) {
      return staffFallback;
    }
    if (error.response?.status === 404) return 'Subscription plan not found.';
    if (!error.response) return `Could not reach the server. ${fallback}`;
  }
  return fallback;
}

export function draftPlanErrorMessage(error: unknown): string {
  return apiErrorMessage(error, 'Could not calculate plan rates.', 'Could not calculate plan rates.');
}

export function createPlanErrorMessage(error: unknown): string {
  return apiErrorMessage(
    error,
    'Could not create subscription plans.',
    'You need staff access to create subscription plans.'
  );
}

export function fetchPlanErrorMessage(error: unknown): string {
  return apiErrorMessage(error, 'Could not load subscription plan.', 'You need access to view this plan.');
}

export function updatePlanErrorMessage(error: unknown): string {
  return apiErrorMessage(
    error,
    'Could not update subscription plan.',
    'You need staff access to update subscription plans.'
  );
}
