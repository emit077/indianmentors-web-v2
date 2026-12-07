import { api } from '@/utils/api/axios';
import URLS from '@/utils/urls';

export type PaymentType = 'Upfront' | 'Installment';
export type InvoiceType = 'GST Invoice' | 'Non GST Invoice';

export interface InstallmentRow {
  sequence: number;
  due_date: string;
  amount: number;
}

export interface CheckoutRequest {
  student: number;
  plan: number;
  start_date?: string;
  duration_months: number;
  number_of_students: number;
  payment_type: PaymentType;
  number_of_installments?: number;
  installments?: { due_date: string; amount: number }[];
  promo_code?: string;
  invoice_type: InvoiceType;
  is_igst: boolean;
  gst_percent?: number;
}

export interface InvoiceLineItem {
  description: string;
  months: number;
  students: number;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface InvoicePreview {
  plan_name: string;
  plan_type: string;
  grade_name: string | null;
  board: string;
  line_items: InvoiceLineItem[];
  price: number;
  promo: { code: string; discount: number } | null;
  discount_amount: number;
  taxable_amount: number;
  invoice_type: InvoiceType;
  is_igst: boolean;
  gst_percent: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  gst_amount: number;
  payable_amount: number;
  start_date: string;
  end_date: string;
  duration_months: number;
  number_of_students: number;
  teaching_hours: number;
  classes_per_week: number;
  payment_type: PaymentType;
  number_of_installments: number;
  installments: InstallmentRow[];
}

/** Server validation failure, with messages keyed by field. */
export class CheckoutError extends Error {
  fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.fields = fields;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fieldMessage(value: unknown): string {
  if (Array.isArray(value)) return value.map(fieldMessage).filter(Boolean).join(' ');
  if (isRecord(value)) return Object.values(value).map(fieldMessage).filter(Boolean).join(' ');
  return typeof value === 'string' ? value : '';
}

function toCheckoutError(err: unknown, fallback: string): CheckoutError {
  const response = isRecord(err) && isRecord(err.response) ? err.response : null;
  const data = response && isRecord(response.data) ? response.data : null;
  const fields: Record<string, string> = {};
  if (data && isRecord(data.errors)) {
    for (const [key, value] of Object.entries(data.errors)) {
      const message = fieldMessage(value);
      if (message) fields[key] = message;
    }
  }
  const message =
    (data && typeof data.message === 'string' && data.message) ||
    Object.values(fields)[0] ||
    (isRecord(err) && typeof err.message === 'string' ? err.message : '') ||
    fallback;
  return new CheckoutError(message, fields);
}

function withNumbers<T extends object>(row: T, keys: (keyof T)[]): T {
  const copy = { ...row };
  for (const key of keys) (copy as Record<keyof T, unknown>)[key] = Number(copy[key]);
  return copy;
}

function normalizeInvoice(value: unknown): InvoicePreview {
  if (!isRecord(value)) throw new CheckoutError('Could not read the invoice.');
  const invoice = withNumbers(value as unknown as InvoicePreview, [
    'price',
    'discount_amount',
    'taxable_amount',
    'gst_percent',
    'cgst_amount',
    'sgst_amount',
    'igst_amount',
    'gst_amount',
    'payable_amount'
  ]);
  invoice.line_items = (invoice.line_items ?? []).map((row) => withNumbers(row, ['unit_price', 'amount']));
  invoice.installments = (invoice.installments ?? []).map((row) => withNumbers(row, ['amount']));
  if (invoice.promo) invoice.promo = { ...invoice.promo, discount: Number(invoice.promo.discount) };
  return invoice;
}

export interface SubscriptionInstallmentRecord {
  id: number;
  sequence: number;
  due_date: string;
  amount: string;
  status: string;
}

export interface StudentSubscriptionRecord {
  id: number;
  plan_name: string;
  plan_type: string;
  grade_name: string;
  board: string;
  price: string;
  discount_amount: string;
  payable_amount: string;
  invoice_type: string;
  payment_type: string;
  number_of_installments: number;
  number_of_students: number;
  number_of_subjects: number;
  teaching_hours: number;
  start_date: string;
  end_date: string;
  classes_per_week: number;
  promo_code: string;
  subscription_status: string;
  installments: SubscriptionInstallmentRecord[];
}

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function installmentFrom(value: unknown): SubscriptionInstallmentRecord | null {
  if (!isRecord(value)) return null;
  const id = Number(value.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  return {
    id,
    sequence: Number(value.sequence) || 0,
    due_date: text(value.due_date),
    amount: text(value.amount),
    status: text(value.status)
  };
}

function subscriptionFrom(value: unknown): StudentSubscriptionRecord | null {
  if (!isRecord(value)) return null;
  const id = Number(value.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  const installments = Array.isArray(value.installments)
    ? value.installments.map(installmentFrom).filter((row): row is SubscriptionInstallmentRecord => row !== null)
    : [];
  return {
    id,
    plan_name: text(value.plan_name),
    plan_type: text(value.plan_type),
    grade_name: text(value.grade_name),
    board: text(value.board),
    price: text(value.price),
    discount_amount: text(value.discount_amount),
    payable_amount: text(value.payable_amount),
    invoice_type: text(value.invoice_type),
    payment_type: text(value.payment_type),
    number_of_installments: Number(value.number_of_installments) || installments.length,
    number_of_students: Number(value.number_of_students) || 0,
    number_of_subjects: Number(value.number_of_subjects) || 0,
    teaching_hours: Number(value.teaching_hours) || 0,
    start_date: text(value.start_date),
    end_date: text(value.end_date),
    classes_per_week: Number(value.classes_per_week) || 0,
    promo_code: text(value.promo_code),
    subscription_status: text(value.subscription_status),
    installments
  };
}

export async function fetchStudentSubscriptions(studentId: number | string): Promise<StudentSubscriptionRecord[]> {
  const result = await api.get<unknown>(URLS.STUDENT_SUBSCRIPTION_LIST, {
    params: { student: studentId, page: 1, page_size: 20 },
    skipDefaultErrorHandling: true
  });
  const rows = isRecord(result) && Array.isArray(result.subscriptions) ? result.subscriptions : [];
  return rows.map(subscriptionFrom).filter((row): row is StudentSubscriptionRecord => row !== null);
}

export async function previewSubscription(body: CheckoutRequest): Promise<InvoicePreview> {
  try {
    const result = await api.post<unknown>(URLS.STUDENT_SUBSCRIPTION_PREVIEW, body, {
      skipDefaultErrorHandling: true
    });
    return normalizeInvoice(isRecord(result) ? result.invoice : null);
  } catch (err) {
    throw err instanceof CheckoutError ? err : toCheckoutError(err, 'Could not build the invoice.');
  }
}

export async function purchaseSubscription(body: CheckoutRequest): Promise<{ id: number; payable_amount: number }> {
  try {
    const result = await api.post<unknown>(URLS.STUDENT_SUBSCRIPTION_PURCHASE, body, {
      skipDefaultErrorHandling: true
    });
    if (!isRecord(result)) throw new CheckoutError('Could not read the subscription.');
    return { id: Number(result.id), payable_amount: Number(result.payable_amount) };
  } catch (err) {
    throw err instanceof CheckoutError ? err : toCheckoutError(err, 'Could not issue the subscription.');
  }
}
