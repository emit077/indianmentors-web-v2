import type { ChoiceMap } from '@/constants/choice';

export type FieldFormat =
  | ''
  | 'text'
  | 'date'
  | 'datetime'
  | 'time'
  | 'choice'
  | 'chip'
  | 'chips'
  | 'boolean'
  | 'phone'
  | 'email'
  | 'longtext'
  | 'number'
  | 'json'
  | 'custom'
  | 'location';

export type MasterOptionKey = 'classes' | 'subjects';

type FieldRule = boolean | ((values: Record<string, unknown>) => boolean);

export type ProfileField = {
  label: string;
  key: string;
  required?: FieldRule;
  displayFormat?: FieldFormat;
  editFormat?: FieldFormat;
  choices?: ChoiceMap;
  editable?: boolean;
  editOnly?: boolean;
  cols?: number;
  when?: (values: Record<string, unknown>) => boolean;
  disabled?: FieldRule;
  readonly?: FieldRule;
  aliases?: string[];
  hidden?: boolean;
  class?: string;
  /** JSON section this value is written to. */
  group?: string;
  /** Select options loaded from a master list. Values are ids. */
  optionsKey?: MasterOptionKey;
  /** Choice select stores multiple values. */
  multiple?: boolean;
  maxLength?: number;
  itemMaxLength?: number;
  min?: number;
  max?: number;
  defaultValue?: unknown;
};

export type ProfileSection = {
  title: string;
  navTitle: string;
  sectionKey: string;
  layout: 'fields' | 'addresses' | 'guardians' | 'documents' | 'split';
  optional?: boolean;
  fields: ProfileField[];
};

const camelKey = (key: string) => key.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());

const ruleOn = (rule: FieldRule | undefined, values: Record<string, unknown>) =>
  typeof rule === 'function' ? rule(values) : Boolean(rule);

export const isEmptyValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  return false;
};

export const fieldFormat = (field: ProfileField, mode: 'display' | 'edit' = 'display') => {
  const format = mode === 'edit' ? field.editFormat || field.displayFormat : field.displayFormat || field.editFormat;
  return format || 'text';
};

export const isFieldRequired = (field: ProfileField, values: Record<string, unknown>) => ruleOn(field.required, values);

export const isFieldDisabled = (field: ProfileField, values: Record<string, unknown>) => ruleOn(field.disabled, values);

export const isFieldReadonly = (field: ProfileField, values: Record<string, unknown>) => ruleOn(field.readonly, values);

export const isFieldVisible = (field: ProfileField, values: Record<string, unknown>) => {
  if (field.hidden) return false;
  if (field.when) return field.when(values);
  return true;
};

export const isFieldEditable = (field: ProfileField) => field.editable !== false;

export const displayFields = (fields: ProfileField[], values: Record<string, unknown>) =>
  fields.filter((field) => isFieldVisible(field, values));

export const editFields = (fields: ProfileField[], values: Record<string, unknown>) =>
  fields.filter((field) => {
    if (!isFieldEditable(field)) return false;
    if (field.editOnly || fieldFormat(field, 'edit') === 'location') return field.when ? field.when(values) : true;
    return isFieldVisible(field, values);
  });

export const choiceValue = (label: unknown, choices?: ChoiceMap) => {
  if (label === undefined || label === null || label === '') return '';
  const raw = String(label).trim();
  if (!choices) return raw;
  if (choices[raw]) return raw;
  const folded = raw.toLowerCase().replace(/[_-]+/g, ' ');
  const byKey = Object.keys(choices).find((key) => key.toLowerCase().replace(/[_-]+/g, ' ') === folded);
  if (byKey) return byKey;
  const exact = Object.entries(choices).find(([, text]) => text.toLowerCase() === folded);
  if (exact) return exact[0];
  const loose = Object.entries(choices).filter(([, text]) => {
    const labelText = text.toLowerCase();
    return labelText.startsWith(folded) || folded.startsWith(labelText);
  });
  return loose.length === 1 ? loose[0][0] : raw;
};

export const chipValues = (value: unknown, choices?: ChoiceMap) => {
  const items = Array.isArray(value)
    ? value
    : typeof value === 'string' && value.trim()
      ? value.split(',').map((item) => item.trim())
      : [];
  return items.map((item) => choiceValue(item, choices)).filter((item) => item !== '');
};

export const readFieldValue = (source: Record<string, unknown>, field: ProfileField) => {
  const keys = [field.key, ...(field.aliases || []), camelKey(field.key)];
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
};

const pad = (value: number) => String(value).padStart(2, '0');

const timeInput = (value: unknown) => {
  const match = String(value ?? '').trim().match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : '';
};

const dateTimeInput = (value: unknown) => {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const valuesFromRecord = (fields: ProfileField[], record: Record<string, unknown> | null | undefined) => {
  const source = record || {};
  const next: Record<string, unknown> = {};
  for (const field of fields) {
    const current = readFieldValue(source, field);
    const format = fieldFormat(field, 'edit');
    if (format === 'chips' || (format === 'choice' && field.multiple)) next[field.key] = chipValues(current, field.choices);
    else if (format === 'boolean') {
      if ((current === undefined || current === null || current === '') && field.defaultValue !== undefined) {
        next[field.key] = field.defaultValue === true;
      } else next[field.key] = current === true;
    }
    else if (format === 'choice' || format === 'chip') {
      const chosen = choiceValue(current, field.choices);
      next[field.key] = chosen || field.defaultValue || '';
    }
    else if (format === 'json') {
      if (current && typeof current === 'object' && !Array.isArray(current)) next[field.key] = JSON.stringify(current, null, 2);
      else if (typeof current === 'string' && current.trim()) next[field.key] = current;
      else next[field.key] = '{}';
    } else if (format === 'number') next[field.key] = current === '' || current == null ? '' : current;
    else if (format === 'time') next[field.key] = timeInput(current);
    else if (format === 'datetime') next[field.key] = dateTimeInput(current);
    else if ((current === undefined || current === null || current === '') && field.defaultValue !== undefined) {
      next[field.key] = field.defaultValue;
    } else next[field.key] = current ?? '';
  }
  return next;
};
