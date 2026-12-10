import type { ChoiceMap } from '@/constants/choice';
import {
  studentAddressTypeChoices,
  studentAgeChoices,
  studentBatchChoices,
  studentBoardChoices,
  studentBudgetChoices,
  studentClassLocationChoices,
  studentClassModeChoices,
  studentCourseChoices,
  studentDisciplineChoices,
  studentDocumentTypeChoices,
  studentExamCategoryChoices,
  studentExperienceChoices,
  studentGenderChoices,
  studentGuardianTagChoices,
  studentHobbyChoices,
  studentIncomeChoices,
  studentJobTypeChoices,
  studentLanguageChoices,
  studentLearningModeChoices,
  studentMaritalChoices,
  studentMediumChoices,
  studentProfessionChoices,
  studentProfileStatusChoices,
  studentQualificationChoices,
  studentReferralChoices,
  studentRegistrationChoices,
  studentRelationChoices,
  studentReligionChoices,
  studentRequirementTypeChoices,
  studentServiceTypeChoices,
  studentStreamChoices,
  studentSyllabusTypeChoices,
  studentTutorGenderChoices,
  studentTutorTypeChoices
} from '@/constants/choice';
import {
  fieldFormat,
  isEmptyValue,
  type MasterOptionKey,
  type ProfileField,
  type ProfileSection
} from '@/components/profile/profileFields';
import $format from '@/utils/format';

export type { FieldFormat, ProfileField, ProfileSection } from '@/components/profile/profileFields';
export {
  displayFields,
  editFields,
  fieldFormat,
  isEmptyValue,
  isFieldDisabled,
  isFieldEditable,
  isFieldReadonly,
  isFieldRequired,
  isFieldVisible
} from '@/components/profile/profileFields';

export type ProfileRecord = Record<string, unknown>;

export type ProfileView = {
  values: ProfileRecord;
  addresses: ProfileRecord[];
  guardians: ProfileRecord[];
  serviceRequirements: ProfileRecord[];
  preferredTimeSlots: ProfileRecord[];
  documents: ProfileRecord[];
  optionLabels: Record<MasterOptionKey, ChoiceMap>;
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

export type StudentProfileBody = {
  student?: ProfileRecord;
  academic_details?: ProfileRecord;
  tutoring_preferences?: ProfileRecord;
  preferred_time_slots?: ProfileRecord[];
  tutor_preference?: ProfileRecord;
  addresses?: ProfileRecord[];
  guardians?: ProfileRecord[];
  service_requirements?: ProfileRecord[];
  documents?: ProfileRecord[];
  referral_source?: ProfileRecord;
};

const text = (label: string, key: string, extra: Partial<ProfileField> = {}): ProfileField => ({ label, key, ...extra });

const choice = (
  label: string,
  key: string,
  choices: ChoiceMap,
  extra: Partial<ProfileField> = {}
): ProfileField => ({
  label,
  key,
  choices,
  displayFormat: 'choice',
  editFormat: 'choice',
  ...extra
});

const chips = (label: string, key: string, choices: ChoiceMap | undefined, extra: Partial<ProfileField> = {}): ProfileField => ({
  label,
  key,
  choices,
  displayFormat: 'chips',
  editFormat: 'chips',
  cols: 12,
  ...extra
});

const flag = (label: string, key: string, extra: Partial<ProfileField> = {}): ProfileField => ({
  label,
  key,
  displayFormat: 'boolean',
  editFormat: 'boolean',
  ...extra
});

const notes = (label: string, key: string, extra: Partial<ProfileField> = {}): ProfileField => ({
  label,
  key,
  displayFormat: 'longtext',
  editFormat: 'longtext',
  cols: 12,
  ...extra
});

const recordId: ProfileField = { label: 'Id', key: 'id', hidden: true, editable: false };

export const profileSections: ProfileSection[] = [
  {
    title: 'Personal profile',
    navTitle: 'Personal',
    sectionKey: 'student',
    layout: 'fields',
    fields: [
      text('Student ID', 'student_id', { editable: false }),
      text('Name', 'full_name', { editable: false }),
      text('Mobile', 'mobile', { editable: false, displayFormat: 'phone' }),
      text('Email', 'email', { editable: false, displayFormat: 'email' }),
      text('Country', 'country', { editable: false }),
      text('Date of birth', 'date_of_birth', { displayFormat: 'date', editFormat: 'date', group: 'student' }),
      choice('Gender', 'gender', studentGenderChoices, { group: 'student' }),
      choice('Religion', 'religion', studentReligionChoices, { group: 'student' }),
      text('WhatsApp number', 'whatsapp_number', { displayFormat: 'phone', editFormat: 'phone', maxLength: 15, group: 'student' }),
      text('Alternate mobile', 'alternate_mobile', { displayFormat: 'phone', editFormat: 'phone', maxLength: 15, group: 'student' }),
      choice('Registration type', 'registration_type', studentRegistrationChoices, { group: 'student' }),
      text('Signing date', 'signing_date', { displayFormat: 'datetime', editFormat: 'datetime', group: 'student' }),
      flag('Email verified', 'email_verified', { editable: false }),
      choice('Profile status', 'student_profile_status', studentProfileStatusChoices, { editable: false })
    ]
  },
  {
    title: 'Education',
    navTitle: 'Education',
    sectionKey: 'education',
    layout: 'fields',
    fields: [
      choice('Class', 'class_name', {}, { optionsKey: 'classes', group: 'academic_details' }),
      choice('Academic stream', 'academic_stream', studentStreamChoices, { group: 'academic_details' }),
      choice('Discipline', 'academic_discipline', studentDisciplineChoices, { group: 'academic_details' }),
      text('School or college', 'institute', { maxLength: 255, group: 'academic_details' }),
      text('University', 'university', { maxLength: 255, group: 'academic_details' }),
      choice('Board', 'board', studentBoardChoices, { group: 'academic_details' }),
      choice('Course', 'course', studentCourseChoices, { group: 'academic_details' }),
      text('Course specialisation', 'course_specialisation', { maxLength: 100, group: 'academic_details' }),
      choice('Medium', 'medium', studentMediumChoices, { group: 'academic_details' }),
      choice('Syllabus type', 'syllabus_type', studentSyllabusTypeChoices, { group: 'academic_details' }),
      notes('Achievements', 'achievements', { group: 'academic_details' }),
      notes('Learning challenges', 'learning_challenges', { group: 'academic_details' }),
      flag('Previous tuition', 'previous_tuition', { group: 'academic_details' }),
      notes('Previous tuition details', 'previous_tuition_details', { group: 'academic_details' })
    ]
  },
  {
    title: 'Class arrangement',
    navTitle: 'Classes',
    sectionKey: 'tutoring_preferences',
    layout: 'fields',
    fields: [
      choice('Learning mode', 'learning_mode', studentLearningModeChoices, { group: 'tutoring_preferences' }),
      choice('Service type', 'service_type', studentServiceTypeChoices, { group: 'tutoring_preferences' }),
      choice('Class mode', 'class_mode', studentClassModeChoices, { group: 'tutoring_preferences' }),
      choice('Batch type', 'batch_type', studentBatchChoices, { group: 'tutoring_preferences' }),
      choice('Class location', 'class_location', studentClassLocationChoices, { group: 'tutoring_preferences' }),
      notes('Scheduling instructions', 'additional_scheduling_instructions', { group: 'tutoring_preferences' })
    ]
  },
  {
    title: 'Preferred times',
    navTitle: 'Times',
    sectionKey: 'preferred_time_slots',
    layout: 'split',
    fields: [
      recordId,
      text('Start time', 'start_time', { required: true, displayFormat: 'time', editFormat: 'time' }),
      text('End time', 'end_time', { required: true, displayFormat: 'time', editFormat: 'time' })
    ]
  },
  {
    title: 'Locations',
    navTitle: 'Locations',
    sectionKey: 'addresses',
    layout: 'split',
    fields: [
      recordId,
      choice('Address type', 'address_type', studentAddressTypeChoices, { required: true, cols: 12 }),
      text('Country', 'country', { defaultValue: 'India' }),
      text('State', 'state', { required: true }),
      text('District', 'district'),
      text('City', 'city', { required: true }),
      text('Locality', 'locality'),
      text('House number', 'house_number', { maxLength: 100 }),
      notes('Street address', 'street_address'),
      text('Pincode', 'pincode', { maxLength: 10 }),
      text('Landmark', 'landmark'),
      text('Map pin', 'location', { displayFormat: 'location', editFormat: 'location', cols: 12 }),
      flag('Commute available', 'commute_available'),
      flag('Primary service location', 'is_primary_service_location'),
      text('Service radius (km)', 'service_radius_km', { editFormat: 'number', displayFormat: 'number', min: 0, max: 100 })
    ]
  },
  {
    title: 'Preferred tutor',
    navTitle: 'Tutor',
    sectionKey: 'tutor_preference',
    layout: 'fields',
    optional: true,
    fields: [
      choice('Gender', 'gender_preference', studentTutorGenderChoices, { group: 'tutor_preference' }),
      choice('Religion', 'religion_preference', studentReligionChoices, { group: 'tutor_preference' }),
      choice('Marital status', 'marital_status', studentMaritalChoices, { group: 'tutor_preference' }),
      choice('Age', 'age_preference', studentAgeChoices, { group: 'tutor_preference' }),
      chips('Tutor categories', 'tutor_categories', studentTutorTypeChoices, { group: 'tutor_preference' }),
      choice('Minimum qualification', 'minimum_qualification', studentQualificationChoices, { group: 'tutor_preference' }),
      choice('Experience', 'experience', studentExperienceChoices, { group: 'tutor_preference' }),
      chips('Subject specialisations', 'subject_specialisations', {}, {
        editFormat: 'choice',
        multiple: true,
        optionsKey: 'subjects',
        group: 'tutor_preference'
      }),
      chips('Preferred languages', 'preferred_languages', studentLanguageChoices, { group: 'tutor_preference' }),
      notes('Additional requirements', 'additional_requirements', { group: 'tutor_preference' }),
      chips('Hobbies', 'hobbies', studentHobbyChoices, { group: 'tutor_preference' })
    ]
  },
  {
    title: 'Guardians',
    navTitle: 'Guardians',
    sectionKey: 'guardians',
    layout: 'guardians',
    fields: [
      recordId,
      text('First name', 'first_name', { required: true, maxLength: 100 }),
      text('Last name', 'last_name', { maxLength: 100 }),
      choice('Relation', 'relation', studentRelationChoices, { required: true }),
      text('Mobile', 'mobile', { displayFormat: 'phone', editFormat: 'phone', maxLength: 15 }),
      text('WhatsApp', 'whatsapp', { displayFormat: 'phone', editFormat: 'phone', maxLength: 15 }),
      text('Email', 'email', { displayFormat: 'email', editFormat: 'email' }),
      choice('Profession', 'profession', studentProfessionChoices),
      choice('Job type', 'job_type', studentJobTypeChoices),
      text('Designation', 'designation', { maxLength: 100 }),
      choice('Annual income', 'annual_income', studentIncomeChoices),
      choice('Tag', 'tag', studentGuardianTagChoices),
      flag('Notifications', 'enable_notifications', { defaultValue: true })
    ]
  },
  {
    title: 'Service requirements',
    navTitle: 'Requirements',
    sectionKey: 'service_requirements',
    layout: 'split',
    fields: [
      recordId,
      choice('Requirement', 'requirement_type', studentRequirementTypeChoices, { required: true, cols: 12 }),
      choice('Service type', 'service_type', studentServiceTypeChoices),
      choice('Teaching mode', 'teaching_mode', studentLearningModeChoices),
      choice('Budget', 'budget_range', studentBudgetChoices),
      choice('Subject', 'subject', {}, { optionsKey: 'subjects' }),
      choice('Class', 'class_name', {}, { optionsKey: 'classes' }),
      choice('Board', 'board', studentBoardChoices),
      choice('Medium', 'medium', studentMediumChoices),
      text('Exam', 'exam_name', { maxLength: 150, when: (values) => values.requirement_type === 'Competitive exam prep' }),
      choice('Exam category', 'examination_category', studentExamCategoryChoices, {
        when: (values) => values.requirement_type === 'Competitive exam prep'
      }),
      text('Language', 'language_name', {
        maxLength: 100,
        when: (values) => values.requirement_type === 'Language'
      }),
      notes('Details', 'requirement_details')
    ]
  },
  {
    title: 'Documents',
    navTitle: 'Documents',
    sectionKey: 'documents',
    layout: 'documents',
    fields: [
      recordId,
      choice('Document type', 'document_type', studentDocumentTypeChoices, { required: true, cols: 12 }),
      notes('Notes', 'notes', { maxLength: 255 }),
      flag('Consent given', 'consent_given', {
        required: (values) => values.document_type === 'Learning Support Assessment'
      }),
      flag('Verified', 'is_verified', { editable: false }),
      text('File', 'file', { editable: false })
    ]
  },
  {
    title: 'Referral',
    navTitle: 'Referral',
    sectionKey: 'referral_source',
    layout: 'fields',
    fields: [
      choice('Source', 'source', studentReferralChoices, { required: true, group: 'referral_source', cols: 12 }),
      text('Other details', 'other_details', { maxLength: 255, cols: 12, group: 'referral_source' })
    ]
  }
];

const asRecord = (value: unknown): ProfileRecord =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as ProfileRecord) : {};

const textOf = (value: unknown) => (value == null ? '' : String(value));

const idText = (value: unknown) => {
  if (typeof value === 'number' && Number.isInteger(value)) return String(value);
  if (typeof value === 'string' && value.trim()) return value.trim();
  const record = asRecord(value);
  if (record.id != null && record.id !== '') return String(record.id);
  return '';
};

const idList = (value: unknown) => (Array.isArray(value) ? value.map(idText).filter(Boolean) : []);

const finiteOrNull = (value: unknown) => {
  if (value === '' || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

export const pointOrNull = (value: unknown): { latitude: number; longitude: number } | null => {
  const record = asRecord(value);
  const latitude = finiteOrNull(record.latitude ?? record.lat);
  const longitude = finiteOrNull(record.longitude ?? record.lng ?? record.long);
  if (latitude == null || longitude == null) return null;
  return { latitude, longitude };
};

const jsonObject = (value: unknown): ProfileRecord => {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as ProfileRecord;
  const textValue = textOf(value).trim();
  if (!textValue) return {};
  try {
    const parsed = JSON.parse(textValue) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as ProfileRecord;
  } catch {
    return {};
  }
  return {};
};

const stringList = (value: unknown) => {
  const items = Array.isArray(value) ? value : [];
  return items.map((item) => textOf(item).trim()).filter(Boolean);
};

const isoDate = (value: unknown) => {
  const raw = textOf(value).trim();
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const named = raw.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/);
  if (!named) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months.indexOf(named[2]);
  if (month < 0) return '';
  return `${named[3]}-${String(month + 1).padStart(2, '0')}-${named[1].padStart(2, '0')}`;
};

const formatDate = (value: unknown) => $format.date(value, textOf(value).trim());

const countryName = (value: unknown) => {
  if (typeof value === 'string') return value;
  const record = asRecord(value);
  return textOf(record.country_name || record.name);
};

const accountState = (value: unknown) => {
  if (typeof value === 'boolean') return { label: value ? 'Active' : 'Inactive', active: value };
  if (isEmptyValue(value)) return { label: '', active: null as boolean | null };
  const normalized = textOf(value).trim().toLowerCase();
  if (['active', 'true', 'yes'].includes(normalized)) return { label: 'Active', active: true };
  if (['inactive', 'false', 'no', 'suspended', 'disabled'].includes(normalized)) {
    return { label: normalized === 'suspended' ? 'Suspended' : 'Inactive', active: false };
  }
  return { label: textOf(value), active: null as boolean | null };
};

const labelMap = (entries: Array<[string, string]>): ChoiceMap => {
  const map: ChoiceMap = {};
  for (const [id, label] of entries) {
    if (id && label) map[id] = label;
  }
  return map;
};

const clockTime = (value: unknown) => {
  const match = textOf(value).trim().match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  return `${match[1]}:${match[2]}:${match[3] || '00'}`;
};

const isoDateTime = (value: unknown) => {
  const raw = textOf(value).trim();
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

const writeField = (field: ProfileField, values: ProfileRecord) => {
  const format = fieldFormat(field, 'edit');
  const value = values[field.key];
  if (field.optionsKey && (field.multiple || format === 'chips')) {
    return idList(value)
      .map((item) => Number(item))
      .filter((item) => Number.isInteger(item));
  }
  if (field.optionsKey) {
    const id = Number(idText(value));
    return Number.isInteger(id) && id > 0 ? id : null;
  }
  if (format === 'boolean') return value === true;
  if (format === 'number') {
    if (value === '' || value == null) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }
  if (format === 'chips' || field.multiple) return stringList(value);
  if (format === 'json') return jsonObject(value);
  if (format === 'location') return pointOrNull(value) || pointOrNull(values);
  if (format === 'date') return isoDate(value) || null;
  if (format === 'time') return clockTime(value);
  if (format === 'datetime') return isoDateTime(value);
  if (format === 'choice' || format === 'chip') return textOf(value).trim() || null;
  if (field.key === 'country') return textOf(value).trim() || 'India';
  const written = textOf(value).trim();
  return written || null;
};

const recordPayload = (fields: ProfileField[], values: ProfileRecord) => {
  const payload: ProfileRecord = {};
  const id = values.id;
  if (id !== '' && id != null) {
    const numeric = Number(id);
    payload.id = Number.isInteger(numeric) ? numeric : id;
  }
  for (const field of fields) {
    if (field.key === 'id' || field.editable === false) continue;
    payload[field.key] = writeField(field, values);
  }
  return payload;
};

export const sectionBody = (section: ProfileSection, values: ProfileRecord): StudentProfileBody => {
  const grouped: Record<string, ProfileRecord> = {};
  for (const field of section.fields) {
    if (!field.group || field.editable === false || field.key === 'id') continue;
    if (!grouped[field.group]) grouped[field.group] = {};
    grouped[field.group][field.key] = writeField(field, values);
  }
  return grouped as StudentProfileBody;
};

export const collectionBody = (section: ProfileSection, rows: ProfileRecord[]): StudentProfileBody => {
  const list = rows.map((row) => recordPayload(section.fields, row));
  if (section.sectionKey === 'addresses') return { addresses: list };
  if (section.sectionKey === 'guardians') return { guardians: list };
  if (section.sectionKey === 'preferred_time_slots') return { preferred_time_slots: list };
  if (section.sectionKey === 'documents') return { documents: list };
  return { service_requirements: list };
};

export const withOptionChoices = (sections: ProfileSection[], maps: Record<MasterOptionKey, ChoiceMap>) =>
  sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => (field.optionsKey ? { ...field, choices: maps[field.optionsKey] || {} } : field))
  }));

const mapAddress = (item: ProfileRecord): ProfileRecord => ({
  id: item.id ?? '',
  address_type: textOf(item.address_type || item.addressType),
  country: textOf(item.country || 'India'),
  state: textOf(item.state),
  district: textOf(item.district),
  city: textOf(item.city),
  locality: textOf(item.locality),
  house_number: textOf(item.house_number || item.houseNumber),
  street_address: textOf(item.street_address || item.streetAddress),
  pincode: textOf(item.pincode),
  landmark: textOf(item.landmark),
  location: pointOrNull(item.location) || pointOrNull(item),
  commute_available: item.commute_available === true || item.can_travel_to_tutor === true,
  is_primary_service_location: item.is_primary_service_location === true || item.is_primary === true || item.isPrimary === true,
  service_radius_km: item.service_radius_km ?? ''
});

const mapGuardian = (item: ProfileRecord): ProfileRecord => {
  const combined = textOf(item.name).trim().split(/\s+/).filter(Boolean);
  return {
    id: item.id ?? '',
    first_name: textOf(item.first_name || item.firstName || combined[0]),
    last_name: textOf(item.last_name || item.lastName || combined.slice(1).join(' ')),
    relation: textOf(item.relation || item.relationship),
    mobile: textOf(item.mobile || item.mobile_number || item.mobileNumber),
    whatsapp: textOf(item.whatsapp || item.whatsapp_number),
    email: textOf(item.email),
    profession: textOf(item.profession),
    job_type: textOf(item.job_type),
    designation: textOf(item.designation),
    annual_income: textOf(item.annual_income || item.annual_income_range),
    tag: textOf(item.tag),
    enable_notifications: item.enable_notifications !== false
  };
};

const mapServiceRequirement = (item: ProfileRecord): ProfileRecord => ({
  id: item.id ?? '',
  requirement_type: textOf(item.requirement_type),
  service_type: textOf(item.service_type),
  subject: idText(item.subject),
  subject_name: textOf(item.subject_name || asRecord(item.subject).subject_name),
  class_name: idText(item.class_name),
  class_name_label: textOf(item.class_name_label || asRecord(item.class_name).class_name),
  board: textOf(item.board),
  medium: textOf(item.medium),
  teaching_mode: textOf(item.teaching_mode),
  budget_range: textOf(item.budget_range),
  exam_name: textOf(item.exam_name),
  examination_category: textOf(item.examination_category),
  language_name: textOf(item.language_name),
  requirement_details: textOf(item.requirement_details)
});

const mapDocument = (item: ProfileRecord): ProfileRecord => ({
  id: item.id ?? '',
  document_type: textOf(item.document_type || item.documentType),
  file: textOf(item.file),
  consent_given: item.consent_given === true,
  is_verified: item.is_verified === true,
  notes: textOf(item.notes)
});

const mapTimeSlot = (item: ProfileRecord): ProfileRecord => ({
  id: item.id ?? '',
  start_time: textOf(item.start_time),
  end_time: textOf(item.end_time)
});

const subjectRows = (value: unknown) => (Array.isArray(value) ? value.map(asRecord) : []);

export const normalizeStudentProfile = (input: ProfileRecord | null | undefined): ProfileView => {
  const data = asRecord(input);
  const academic = asRecord(data.academic_details);
  const tutoring = asRecord(data.tutoring_preferences);
  const tutor = asRecord(data.tutor_preference);
  const referral = asRecord(data.referral_source);
  const user = asRecord(data.user);
  const specialisations = subjectRows(tutor.subject_specialisations);
  const requirements = (Array.isArray(data.service_requirements) ? data.service_requirements.map(asRecord) : []).map(mapServiceRequirement);
  const timeSlots = (Array.isArray(data.preferred_time_slots) ? data.preferred_time_slots.map(asRecord) : []).map(mapTimeSlot);
  const documents = (Array.isArray(data.documents) ? data.documents.map(asRecord) : []).map(mapDocument);
  const classId = idText(academic.class_name);
  const classLabel = textOf(academic.class_name_label);
  const fullName =
    textOf(data.full_name || user.full_name) || [data.first_name, data.last_name].filter(Boolean).join(' ');
  const account = accountState(data.account_status ?? data.is_active ?? user.is_active);

  const values: ProfileRecord = {
    student_id: textOf(data.student_id),
    full_name: fullName,
    first_name: textOf(data.first_name),
    last_name: textOf(data.last_name),
    mobile: textOf(data.mobile || user.mobile),
    email: textOf(data.email || user.email),
    country: countryName(data.country || user.country),
    date_of_birth: isoDate(data.date_of_birth),
    gender: textOf(data.gender),
    religion: textOf(data.religion),
    whatsapp_number: textOf(data.whatsapp_number),
    alternate_mobile: textOf(data.alternate_mobile),
    registration_type: textOf(data.registration_type),
    signing_date: textOf(data.signing_date),
    email_verified: data.email_verified === true,
    student_profile_status: textOf(data.student_profile_status),
    class_name: classId,
    academic_stream: textOf(academic.academic_stream),
    academic_discipline: textOf(academic.academic_discipline),
    institute: textOf(academic.institute),
    university: textOf(academic.university),
    board: textOf(academic.board),
    course: textOf(academic.course),
    course_specialisation: textOf(academic.course_specialisation),
    medium: textOf(academic.medium),
    syllabus_type: textOf(academic.syllabus_type),
    achievements: textOf(academic.achievements),
    learning_challenges: textOf(academic.learning_challenges),
    previous_tuition: academic.previous_tuition === true,
    previous_tuition_details: textOf(academic.previous_tuition_details),
    learning_mode: textOf(tutoring.learning_mode),
    service_type: textOf(tutoring.service_type),
    class_mode: textOf(tutoring.class_mode),
    batch_type: textOf(tutoring.batch_type),
    class_location: textOf(tutoring.class_location),
    additional_scheduling_instructions: textOf(tutoring.additional_scheduling_instructions),
    gender_preference: textOf(tutor.gender_preference),
    religion_preference: textOf(tutor.religion_preference),
    marital_status: textOf(tutor.marital_status),
    age_preference: textOf(tutor.age_preference),
    tutor_categories: stringList(tutor.tutor_categories),
    minimum_qualification: textOf(tutor.minimum_qualification),
    experience: textOf(tutor.experience),
    subject_specialisations: idList(specialisations),
    preferred_languages: stringList(tutor.preferred_languages),
    additional_requirements: textOf(tutor.additional_requirements),
    hobbies: stringList(tutor.hobbies),
    source: textOf(referral.source),
    other_details: textOf(referral.other_details),
    display_name: fullName || 'Student'
  };

  const addresses = (Array.isArray(data.addresses) ? data.addresses.map(asRecord) : []).map(mapAddress);
  const guardians = (Array.isArray(data.guardians) ? data.guardians.map(asRecord) : []).map(mapGuardian);
  const picture = textOf(data.profile_picture);
  const primaryGuardian = guardians.find((guardian) => guardian.tag === 'Primary Contact') || guardians[0];

  return {
    values,
    addresses,
    guardians,
    serviceRequirements: requirements,
    preferredTimeSlots: timeSlots,
    documents,
    optionLabels: {
      classes: labelMap([
        ...(classId && classLabel ? [[classId, classLabel] as [string, string]] : []),
        ...requirements.map((requirement) => [textOf(requirement.class_name), textOf(requirement.class_name_label)] as [string, string])
      ]),
      subjects: labelMap([
        ...specialisations.map((subject) => [idText(subject), textOf(subject.subject_name)] as [string, string]),
        ...requirements.map((requirement) => [textOf(requirement.subject), textOf(requirement.subject_name)] as [string, string])
      ])
    },
    picture,
    contactMobile: textOf(values.mobile || primaryGuardian?.mobile),
    contactEmail: textOf(values.email || primaryGuardian?.email),
    createdAt: formatDate(data.created_at),
    updatedAt: formatDate(data.updated_at),
    joinedOn: textOf(data.signup_date) || formatDate(data.created_at || user.date_joined),
    lastActive: formatDate(data.last_active || data.last_login || user.last_login),
    accountStatus: account.label,
    accountActive: account.active,
    studentType: textOf(data.student_type || user.student_type)
  };
};
