import {
  addressTypeChoices,
  agePreferenceChoices,
  batchChoices,
  boardChoices,
  budgetChoices,
  documentTypeChoices,
  experienceChoices,
  genderChoices,
  hiringChoices,
  incomeChoices,
  jobTypeChoices,
  languageChoices,
  learningModeChoices,
  offlineLocationChoices,
  planChoices,
  professionChoices,
  qualificationChoices,
  relationshipChoices,
  religionChoices,
  roleChoices,
  streamChoices,
  teachingStyleChoices,
  tutorGenderChoices,
  tutorTypeChoices,
  type ChoiceMap
} from '@/utils/choice';

export type FieldFormat = '' | 'text' | 'date' | 'choice' | 'chips' | 'boolean' | 'phone' | 'email' | 'longtext' | 'custom';

type FieldRule = boolean | ((values: Record<string, unknown>) => boolean);

export type ProfileField = {
  label: string;
  key: string;
  required?: FieldRule;
  displayFormat?: FieldFormat;
  editFormat?: FieldFormat;
  choices?: ChoiceMap;
  editable?: boolean;
  cols?: number;
  when?: (values: Record<string, unknown>) => boolean;
  disabled?: FieldRule;
  readonly?: FieldRule;
  aliases?: string[];
  hidden?: boolean;
  class?: string;
};

export type ProfileSection = {
  title: string;
  navTitle: string;
  sectionKey: string;
  layout: 'fields' | 'addresses' | 'guardians' | 'documents' | 'split';
  optional?: boolean;
  fields: ProfileField[];
};

export type AddressView = {
  addressType: string;
  country: string;
  state: string;
  city: string;
  locality: string;
  streetAddress: string;
  pincode: string;
  landmark: string;
  isPrimary: boolean;
  canTravelToTutor: boolean;
  commuteNotes: string;
};

export type GuardianView = {
  name: string;
  relationship: string;
  mobileNumber: string;
  whatsappNumber: string;
  alternateContactNumber: string;
  email: string;
  profession: string;
  jobType: string;
  designation: string;
  annualIncomeRange: string;
  isPrimaryContact: boolean;
  roles: string[];
};

export type DocumentView = {
  documentType: string;
  file: string;
  description: string;
  uploadedAt: string;
};

export type ProfileView = {
  values: Record<string, unknown>;
  addresses: AddressView[];
  guardians: GuardianView[];
  documents: DocumentView[];
  picture: string;
  contactMobile: string;
  contactEmail: string;
  createdAt: string;
  updatedAt: string;
  joinedOn: string;
  lastActive: string;
  accountStatus: string;
  accountActive: boolean | null;
  studentType: string;
};

const seniorGrades = ['grade 11', 'grade 12', 'grade_11', 'grade_12', '11', '12', 'ug', 'pg'];

const needsAcademicStream = (values: Record<string, unknown>) => {
  const grade = String(values.grade_level || '').toLowerCase();
  return seniorGrades.some((item) => grade === item || grade.includes(item));
};

const needsStudentMobile = (values: Record<string, unknown>) => {
  const age = Number(values.age);
  return Number.isFinite(age) && age >= 13;
};

export const profileSections: ProfileSection[] = [
  {
    title: 'Basic details',
    navTitle: 'Basic',
    sectionKey: 'basic_details',
    layout: 'fields',
    fields: [
      { label: 'First name', key: 'first_name', required: true, aliases: ['firstName'] },
      { label: 'Last name', key: 'last_name', required: true, aliases: ['lastName'] },
      {
        label: 'Date of birth',
        key: 'date_of_birth',
        required: true,
        displayFormat: 'date',
        editFormat: 'date',
        aliases: ['dateOfBirth']
      },
      {
        label: 'Gender',
        key: 'gender',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: genderChoices
      },
      {
        label: 'Student mobile',
        key: 'student_mobile',
        required: needsStudentMobile,
        displayFormat: 'phone',
        editFormat: 'phone',
        aliases: ['mobile', 'studentMobile']
      },
      {
        label: 'Whatsapp number',
        key: 'whatsapp_number',
        required: needsStudentMobile,
        displayFormat: 'phone',
        editFormat: 'phone',
        aliases: ['whatsappNumber']
      },
      { label: 'Email', key: 'email', required: true, displayFormat: 'email', editFormat: 'email' }
    ]
  },
  {
    title: 'Academic details',
    navTitle: 'Academic',
    sectionKey: 'academic_details',
    layout: 'fields',
    fields: [
      {
        label: 'Grade',
        key: 'grade_level',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        aliases: ['class_name', 'grade']
      },
      {
        label: 'Class',
        key: 'class_name',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        aliases: ['grade']
      },
      {
        label: 'Stream',
        key: 'academic_stream',
        required: needsAcademicStream,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: streamChoices,
        when: (values) => needsAcademicStream(values) || Boolean(values.academic_stream)
      },
      {
        label: 'Board / university',
        key: 'board_university',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: boardChoices,
        aliases: ['education_board', 'board_name', 'board']
      },
      { label: 'Course', key: 'course_name', aliases: ['courseName'] },
      {
        label: 'School / college',
        key: 'institution_name',
        required: true,
        aliases: ['school_name', 'schoolName']
      },
      { label: 'Achievements', key: 'achievements', displayFormat: 'longtext', editFormat: 'longtext', cols: 12 },
      {
        label: 'Learning challenges',
        key: 'learning_challenges',
        displayFormat: 'longtext',
        editFormat: 'longtext',
        cols: 12,
        aliases: ['special_concerns']
      }
    ]
  },

  {
    title: 'Addresses',
    navTitle: 'Address',
    sectionKey: 'addresses',
    layout: 'split',
    fields: [
      {
        label: 'Address type',
        key: 'address_type',
        required: true,
        choices: addressTypeChoices,
        aliases: ['addressType'],
        displayFormat: 'custom',
        cols: 12
      },
      {
        label: 'Full address',
        key: 'street_address',
        required: true,
        aliases: ['fullAddress'],
        cols: 12
      },
      {
        label: 'City',
        key: 'city',
        required: true,
        aliases: ['city'],
        cols: 6
      },
      {
        label: 'State',
        key: 'state',
        required: true,
        aliases: ['state'],
        cols: 6
      },
      {
        label: 'Country',
        key: 'country',
        required: true,
        aliases: ['country']
      },
      {
        label: 'Pincode',
        key: 'pincode',
        required: true,
        aliases: ['pincode'],
        cols: 6
      },
    ]
  },
  {
    title: 'Tutoring preferences',
    navTitle: 'Tutoring',
    sectionKey: 'tutoring_preferences',
    layout: 'fields',
    fields: [
      {
        label: 'Mode of class',
        key: 'tutor_learning_mode',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: learningModeChoices,
        aliases: ['learning_mode', 'class_mode']
      },
      {
        label: 'Offline location',
        key: 'offline_location_type',
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: offlineLocationChoices,
        when: (values) =>
          values.tutor_learning_mode === 'offline' || values.tutor_learning_mode === 'hybrid' || Boolean(values.offline_location_type)
      },
      {
        label: 'Batch type',
        key: 'batch_type',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: batchChoices
      },
      { label: 'Preferred days', key: 'preferred_days', required: true, displayFormat: 'chips', editFormat: 'chips', cols: 12 },
      { label: 'Time slots', key: 'preferred_time_slots', required: true, displayFormat: 'chips', editFormat: 'chips', cols: 12 },
      {
        label: 'Custom duration (minutes)',
        key: 'custom_session_duration',
        when: (values) => Boolean(values.custom_session_duration)
      },
      {
        label: 'Monthly budget',
        key: 'monthly_budget',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: budgetChoices,
        aliases: ['budget_range']
      },
      {
        label: 'Plan to hire',
        key: 'tutor_hiring_timeline',
        required: true,
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: hiringChoices,
        aliases: ['plan_to_hire']
      },
      { label: 'Backup tutor', key: 'backup_tutor_required', displayFormat: 'boolean', editFormat: 'boolean' },
      { label: 'Trial session', key: 'trial_session_required', displayFormat: 'boolean', editFormat: 'boolean' },
      {
        label: 'Plan interest',
        key: 'subscription_plan_interest',
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: planChoices
      },
      { label: 'Career aspirations', key: 'career_aspirations', displayFormat: 'chips', editFormat: 'chips', cols: 12 },
      { label: 'Hobbies', key: 'hobbies', displayFormat: 'chips', editFormat: 'chips', cols: 12 },
      { label: 'Special concerns', key: 'special_concerns', displayFormat: 'chips', editFormat: 'chips', cols: 12 },
      { label: 'Special tutoring', key: 'special_tutoring_requirements', displayFormat: 'chips', editFormat: 'chips', cols: 12 }
    ]
  },
  {
    title: 'Tutor preferences',
    navTitle: 'Tutor',
    sectionKey: 'tutor_preference',
    layout: 'fields',
    optional: true,
    fields: [
      { label: 'Gender', key: 'gender_preference', displayFormat: 'choice', editFormat: 'choice', choices: tutorGenderChoices },
      { label: 'Religion', key: 'religion_preference', displayFormat: 'choice', editFormat: 'choice', choices: religionChoices },
      { label: 'Age', key: 'age_preference', displayFormat: 'choice', editFormat: 'choice', choices: agePreferenceChoices },
      { label: 'Tutor type', key: 'tutor_type_preference', displayFormat: 'choice', editFormat: 'choice', choices: tutorTypeChoices },
      {
        label: 'Qualification',
        key: 'qualification_preference',
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: qualificationChoices
      },
      {
        label: 'Experience',
        key: 'experience_preference',
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: experienceChoices
      },
      { label: 'Language', key: 'language_preference', displayFormat: 'choice', editFormat: 'choice', choices: languageChoices },
      {
        label: 'Teaching style',
        key: 'teaching_style_preference',
        displayFormat: 'choice',
        editFormat: 'choice',
        choices: teachingStyleChoices
      },
      {
        label: 'Background verification',
        key: 'background_verification_required',
        displayFormat: 'boolean',
        editFormat: 'boolean'
      },
      {
        label: 'Qualification verification',
        key: 'qualification_verification_required',
        displayFormat: 'boolean',
        editFormat: 'boolean'
      },
      {
        label: 'Experience verification',
        key: 'experience_verification_required',
        displayFormat: 'boolean',
        editFormat: 'boolean'
      },
      {
        label: 'Backup tutor',
        key: 'tutor_backup_required',
        displayFormat: 'boolean',
        editFormat: 'boolean',
        aliases: ['backup_tutor_required']
      }
    ]
  },
  {
    title: 'Guardians',
    navTitle: 'Guardians',
    sectionKey: 'guardians',
    layout: 'guardians',
    fields: [
    ]
  },
  {
    title: 'Documents',
    navTitle: 'Documents',
    sectionKey: 'documents',
    layout: 'documents',
    optional: true,
    fields: []
  }
];

const asRecord = (value: unknown): Record<string, any> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, any>) : {};

const readPath = (source: Record<string, any>, path: string): unknown => {
  return path.split('.').reduce<unknown>((current, part) => {
    if (!current || typeof current !== 'object') return undefined;
    return (current as Record<string, unknown>)[part];
  }, source);
};

const firstValue = (source: Record<string, any>, keys: string[]): unknown => {
  for (const key of keys) {
    const value = key.includes('.') ? readPath(source, key) : source[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
};

export const isEmptyValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  return false;
};

const ruleOn = (rule: FieldRule | undefined, values: Record<string, unknown>) =>
  typeof rule === 'function' ? rule(values) : Boolean(rule);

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
  fields.filter((field) => isFieldVisible(field, values) && isFieldEditable(field));

const fieldByKey = new Map(profileSections.flatMap((section) => section.fields).map((field) => [field.key, field]));

const keysFor = (key: string) => [key, ...(fieldByKey.get(key)?.aliases || []).filter((alias) => alias !== key)];

export const humanize = (value: unknown, choices?: Record<string, string>) => {
  if (isEmptyValue(value) || typeof value === 'boolean') return '';
  const raw = String(value).trim();
  const mapped = choices?.[raw] || choices?.[raw.toLowerCase()];
  if (mapped) return mapped;
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export const formatDate = (value: unknown) => {
  if (isEmptyValue(value)) return '';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatQuickDate = (value: unknown) => {
  if (isEmptyValue(value)) return '';
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const accountState = (value: unknown) => {
  if (typeof value === 'boolean') return { label: value ? 'Active' : 'Inactive', active: value };
  if (isEmptyValue(value)) return { label: '', active: null as boolean | null };
  const normalized = String(value).trim().toLowerCase();
  if (['active', 'true', 'yes'].includes(normalized)) return { label: 'Active', active: true };
  if (['inactive', 'false', 'no', 'suspended', 'disabled'].includes(normalized)) {
    return { label: normalized === 'suspended' ? 'Suspended' : 'Inactive', active: false };
  }
  return { label: humanize(value), active: null as boolean | null };
};

export const ageFromDateOfBirth = (value: unknown) => {
  if (isEmptyValue(value)) return '';
  const birth = new Date(String(value));
  if (Number.isNaN(birth.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age -= 1;
  return age >= 0 ? age : '';
};

const toLabelList = (value: unknown, choices?: Record<string, string>): string[] => {
  if (isEmptyValue(value)) return [];
  const items = Array.isArray(value) ? value : [value];
  return items
    .map((item) => {
      if (typeof item === 'string' || typeof item === 'number') return humanize(item, choices);
      const record = asRecord(item);
      return humanize(record.name || record.label || record.code || '', choices);
    })
    .filter(Boolean);
};

const toBoolean = (value: unknown): boolean | '' => {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 'yes' || value === 'Yes') return true;
  if (value === 'false' || value === 'no' || value === 'No') return false;
  return '';
};

const splitName = (fullName: unknown) => {
  const name = String(fullName || '').trim();
  if (!name) return { first: '', last: '' };
  const parts = name.split(/\s+/);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
};

const mapAddress = (item: Record<string, any>): AddressView => ({
  addressType: humanize(item.address_type || item.addressType || 'current', addressTypeChoices),
  country: String(item.country || 'India'),
  state: String(item.state || ''),
  city: String(item.city || ''),
  locality: String(item.locality || ''),
  streetAddress: String(item.street_address || item.streetAddress || item.address || ''),
  pincode: String(item.pincode || item.pin_code || ''),
  landmark: String(item.landmark || ''),
  isPrimary: Boolean(item.is_primary || item.isPrimary),
  canTravelToTutor: Boolean(item.can_travel_to_tutor || item.commute_availability),
  commuteNotes: String(item.commute_notes || '')
});

const mapGuardian = (item: Record<string, any>): GuardianView => {
  const first = item.first_name || item.firstName || '';
  const last = item.last_name || item.lastName || '';
  const roles = toLabelList(item.roles || item.role, roleChoices);
  return {
    name: String(item.name || `${first} ${last}`).trim(),
    relationship: humanize(item.relationship || item.relation || item.primary_contact_relation, relationshipChoices),
    mobileNumber: String(item.mobile_number || item.mobile || item.primary_contact_mobile || ''),
    whatsappNumber: String(item.whatsapp_number || ''),
    alternateContactNumber: String(item.alternate_contact_number || ''),
    email: String(item.email || item.primary_contact_email || ''),
    profession: humanize(item.profession, professionChoices),
    jobType: humanize(item.job_type, jobTypeChoices),
    designation: String(item.designation || ''),
    annualIncomeRange: humanize(item.annual_income_range, incomeChoices),
    isPrimaryContact: Boolean(item.is_primary_contact || item.isPrimaryContact),
    roles
  };
};

const legacyGuardians = (data: Record<string, any>): GuardianView[] => {
  const guardians: GuardianView[] = [];
  if (data.primary_contact_name) {
    guardians.push(
      mapGuardian({
        name: data.primary_contact_name,
        relationship: data.primary_contact_relation,
        mobile_number: data.primary_contact_mobile,
        email: data.primary_contact_email,
        is_primary_contact: true,
        roles: ['primary']
      })
    );
  }
  if (data.father_name) {
    guardians.push(
      mapGuardian({
        name: data.father_name,
        relationship: 'father',
        mobile_number: data.father_mobile,
        email: data.father_email
      })
    );
  }
  if (data.mother_name) {
    guardians.push(
      mapGuardian({
        name: data.mother_name,
        relationship: 'mother',
        mobile_number: data.mother_mobile,
        email: data.mother_email
      })
    );
  }
  if (data.emergency_contact_name) {
    guardians.push(
      mapGuardian({
        name: data.emergency_contact_name,
        relationship: 'guardian',
        roles: ['emergency']
      })
    );
  }
  return guardians.filter((guardian) => guardian.name);
};

const fileLabel = (file: unknown) => {
  if (!file) return '';
  if (typeof file === 'string') return file;
  const record = asRecord(file);
  return String(record.url || record.name || record.file || 'Uploaded file');
};

export const labelFor = (field: ProfileField, value: unknown) => {
  const format = fieldFormat(field);
  if (format === 'chips') return toLabelList(value, field.choices);
  if (format === 'boolean') return toBoolean(value);
  if (format === 'date') return formatDate(value);
  if (format === 'choice') return humanize(value, field.choices);
  if (typeof value === 'number') return String(value);
  return isEmptyValue(value) ? '' : String(value);
};

export const normalizeStudentProfile = (input: Record<string, any> | null | undefined): ProfileView => {
  const data = asRecord(input);
  const academic = asRecord(data.academic || data.academic_details);
  const tutoring = asRecord(data.tutoring_preference || data.tutoring_preferences);
  const tutor = asRecord(data.tutor_preference || data.tutor_preferences);
  const user = asRecord(data.user);
  const merged: Record<string, any> = { ...data, ...academic };

  const names = splitName(data.name || data.full_name || user.full_name || user.name);
  const dateOfBirth = firstValue(merged, keysFor('date_of_birth'));
  const age = firstValue(merged, ['age']) || ageFromDateOfBirth(dateOfBirth);

  const values: Record<string, unknown> = {
    student_id: firstValue(merged, ['student_id', 'studentId']) || '',
    first_name: firstValue(merged, keysFor('first_name')) || names.first,
    last_name: firstValue(merged, keysFor('last_name')) || names.last,
    date_of_birth: dateOfBirth || '',
    age,
    gender: firstValue(merged, keysFor('gender')) || '',
    grade_level: firstValue(merged, keysFor('grade_level')) || '',
    class_name: firstValue(merged, keysFor('class_name')) || '',
    academic_stream: firstValue(merged, keysFor('academic_stream')) || '',
    academic_year: firstValue(merged, ['academic_year']) || '',
    institution_name: firstValue(merged, keysFor('institution_name')) || '',
    board_university: firstValue(merged, keysFor('board_university')) || '',
    course_name: firstValue(merged, keysFor('course_name')) || '',
    learning_mode: firstValue(data, ['learning_mode', 'learningMode']) || '',
    student_mobile: firstValue(merged, keysFor('student_mobile')) || '',
    whatsapp_number: firstValue(merged, keysFor('whatsapp_number')) || '',
    email: firstValue(merged, keysFor('email')) || user.email || '',
    competitive_exam_details: firstValue(merged, ['competitive_exam_details']) || '',
    interaction_language: firstValue(merged, ['interaction_language', 'medium_of_instruction']) || '',
    syllabus_coverage: firstValue(merged, ['syllabus_coverage']) || '',
    syllabus_type: firstValue(merged, ['syllabus_type']) || '',
    subjects: toLabelList(firstValue(merged, ['subjects', 'student_subjects'])),
    learning_goals: toLabelList(firstValue(merged, ['learning_goals'])),
    achievements: firstValue(merged, ['achievements']) || '',
    learning_challenges:
      (typeof firstValue(merged, ['learning_challenges']) === 'string' && firstValue(merged, ['learning_challenges'])) ||
      (typeof data.special_concerns === 'string' ? data.special_concerns : '') ||
      '',
    has_previous_tuition: (() => {
      const previous = firstValue(merged, ['has_previous_tuition', 'previous_tuition']);
      if (typeof previous === 'string' && !['yes', 'no', 'true', 'false'].includes(previous.toLowerCase())) return true;
      return toBoolean(previous);
    })(),
    previous_tuition_details: (() => {
      const details = firstValue(merged, ['previous_tuition_details']);
      if (details) return details;
      const previous = firstValue(merged, ['previous_tuition']);
      if (typeof previous === 'string' && !['yes', 'no', 'true', 'false'].includes(previous.toLowerCase())) return previous;
      return '';
    })(),
    tutor_learning_mode: firstValue(tutoring, keysFor('tutor_learning_mode')) || firstValue(data, keysFor('tutor_learning_mode')) || '',
    offline_location_type: firstValue(tutoring, ['offline_location_type']) || '',
    batch_type: firstValue({ ...data, ...tutoring }, ['batch_type']) || '',
    week_preference: firstValue(tutoring, ['week_preference']) || '',
    preferred_days: toLabelList(firstValue(tutoring, ['preferred_days'])),
    preferred_time_slots: toLabelList(firstValue(tutoring, ['preferred_time_slots'])),
    custom_time_details: firstValue(tutoring, ['custom_time_details']) || '',
    session_duration: firstValue({ ...data, ...tutoring }, ['session_duration']) || '',
    custom_session_duration: firstValue(tutoring, ['custom_session_duration']) || '',
    monthly_budget: firstValue({ ...data, ...tutoring }, keysFor('monthly_budget')) || '',
    custom_monthly_budget: firstValue(tutoring, ['custom_monthly_budget']) || '',
    tutor_hiring_timeline: firstValue({ ...data, ...tutoring }, keysFor('tutor_hiring_timeline')) || '',
    backup_tutor_required: toBoolean(firstValue(tutoring, ['backup_tutor_required'])),
    trial_session_required: toBoolean(firstValue(tutoring, ['trial_session_required'])),
    subscription_plan_interest: firstValue(tutoring, ['subscription_plan_interest']) || '',
    career_aspirations: toLabelList(firstValue({ ...data, ...tutoring }, ['career_aspirations'])),
    hobbies: toLabelList(firstValue({ ...data, ...tutoring }, ['hobbies'])),
    special_concerns: toLabelList(
      firstValue(tutoring, ['special_concerns']) || (Array.isArray(data.special_concerns) ? data.special_concerns : [])
    ),
    special_tutoring_requirements: toLabelList(firstValue(tutoring, ['special_tutoring_requirements'])),
    gender_preference: firstValue({ ...data, ...tutor }, ['gender_preference']) || '',
    religion_preference: firstValue(tutor, ['religion_preference']) || '',
    age_preference: firstValue({ ...data, ...tutor }, ['age_preference']) || '',
    tutor_type_preference: firstValue({ ...data, ...tutor }, ['tutor_type_preference']) || '',
    qualification_preference: firstValue({ ...data, ...tutor }, ['qualification_preference']) || '',
    experience_preference: firstValue({ ...data, ...tutor }, ['experience_preference']) || '',
    language_preference: firstValue(tutor, ['language_preference']) || '',
    teaching_style_preference: firstValue({ ...data, ...tutor }, ['teaching_style_preference']) || '',
    background_verification_required: toBoolean(firstValue(tutor, ['background_verification_required'])),
    qualification_verification_required: toBoolean(firstValue(tutor, ['qualification_verification_required'])),
    experience_verification_required: toBoolean(firstValue(tutor, ['experience_verification_required'])),
    tutor_backup_required: toBoolean(firstValue(tutor, keysFor('tutor_backup_required')))
  };

  const addressSource = Array.isArray(data.addresses) ? data.addresses.map(asRecord) : [];
  const addresses = addressSource.length
    ? addressSource.map(mapAddress).filter((address) => address.city || address.state || address.streetAddress)
    : data.city || data.state || data.address || data.street_address || data.locality
      ? [mapAddress(data)]
      : [];

  const guardians = Array.isArray(data.guardians) ? data.guardians.map((item) => mapGuardian(asRecord(item))) : legacyGuardians(data);

  const documentSource = Array.isArray(data.documents) ? data.documents.map(asRecord) : [];
  const documents: DocumentView[] = documentSource.map((item) => ({
    documentType: humanize(item.document_type || item.documentType, documentTypeChoices),
    file: fileLabel(item.file || item.url),
    description: String(item.description || ''),
    uploadedAt: formatDate(item.uploaded_at || item.uploadedAt)
  }));
  if (!documents.length && (data.id_proof || data.idProof)) {
    documents.push({
      documentType: 'ID proof',
      file: fileLabel(data.id_proof || data.idProof),
      description: '',
      uploadedAt: ''
    });
  }

  const primaryAddress = addresses.find((address) => address.isPrimary) || addresses[0];
  const primaryGuardian = guardians.find((guardian) => guardian.isPrimaryContact) || guardians[0];
  const picture = String(firstValue(data, ['profile_picture', 'profilePicture']) || '');
  const account = accountState(
    firstValue(data, ['account_status', 'profile_status', 'is_active']) ?? firstValue(user, ['is_active', 'account_status', 'profile_status'])
  );

  return {
    values: {
      ...values,
      display_name: [values.first_name, values.last_name].filter(Boolean).join(' ') || 'Student',
      grade_board: [humanize(values.grade_level), humanize(values.board_university, boardChoices)].filter(Boolean).join(' · '),
      location_label: [primaryAddress?.city, primaryAddress?.state].filter(Boolean).join(', ')
    },
    addresses,
    guardians: guardians.filter((guardian) => guardian.name),
    documents: documents.filter((document) => document.file || document.documentType),
    picture,
    contactMobile: String(values.student_mobile || primaryGuardian?.mobileNumber || ''),
    contactEmail: String(firstValue(data, ['email']) || user.email || primaryGuardian?.email || ''),
    createdAt: formatDate(data.created_at),
    updatedAt: formatDate(data.updated_at),
    joinedOn: formatQuickDate(
      firstValue(data, ['signup_date', 'joined_on', 'date_joined', 'created_at']) ?? firstValue(user, ['date_joined', 'created_at'])
    ),
    lastActive: formatQuickDate(
      firstValue(data, ['last_active', 'last_login', 'last_seen', 'last_active_at']) ??
      firstValue(user, ['last_active', 'last_login', 'last_seen'])
    ),
    accountStatus: account.label,
    accountActive: account.active,
    studentType: humanize(firstValue(data, ['student_type', 'enrollment_type']) ?? firstValue(user, ['student_type']))
  };
};
