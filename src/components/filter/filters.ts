export const ALL_FILTERS = [
  'country',
  'state',
  'city',
  'pincode',
  'grade',
  'class',
  'board',
  'subject',
  'status',
  'profileStatus',
  'blocked',
  'signup',
  'lastActive',
  'academicCounsellor',
  'admissionCounsellor',
  'admissionCoordinator',
  'customerSupport',
  'tutorRecruiter',
  'tutor'
] as const;

export type FilterKey = (typeof ALL_FILTERS)[number];

/**
 * Filters the student list API can apply.
 * Lead status and customer support are not stored on a student, so they stay off this screen.
 */
export const STUDENT_FILTERS: FilterKey[] = ALL_FILTERS.filter(
  (key) => key !== 'status' && key !== 'customerSupport'
);

export interface FilterValues {
  countryId: number | null;
  state: string;
  cityId: number | null;
  pincode: string;
  gradeId: number | null;
  classId: number | null;
  board: string;
  subjectId: number | null;
  status: string;
  profileStatus: string;
  /** Empty means any. `yes` is blocked, `no` is not blocked. */
  blocked: '' | 'yes' | 'no';
  signupFrom: string;
  signupTo: string;
  lastActiveFrom: string;
  lastActiveTo: string;
  academicCounsellorId: number | null;
  admissionCounsellorId: number | null;
  admissionCoordinatorId: number | null;
  customerSupportId: number | null;
  tutorRecruiterId: number | null;
  tutorId: number | null;
}

const FILTER_FIELDS: Record<FilterKey, (keyof FilterValues)[]> = {
  country: ['countryId'],
  state: ['state'],
  city: ['cityId'],
  pincode: ['pincode'],
  grade: ['gradeId'],
  class: ['classId'],
  board: ['board'],
  subject: ['subjectId'],
  status: ['status'],
  profileStatus: ['profileStatus'],
  blocked: ['blocked'],
  signup: ['signupFrom', 'signupTo'],
  lastActive: ['lastActiveFrom', 'lastActiveTo'],
  academicCounsellor: ['academicCounsellorId'],
  admissionCounsellor: ['admissionCounsellorId'],
  admissionCoordinator: ['admissionCoordinatorId'],
  customerSupport: ['customerSupportId'],
  tutorRecruiter: ['tutorRecruiterId'],
  tutor: ['tutorId']
};

export function emptyFilters(): FilterValues {
  return {
    countryId: null,
    state: '',
    cityId: null,
    pincode: '',
    gradeId: null,
    classId: null,
    board: '',
    subjectId: null,
    status: '',
    profileStatus: '',
    blocked: '',
    signupFrom: '',
    signupTo: '',
    lastActiveFrom: '',
    lastActiveTo: '',
    academicCounsellorId: null,
    admissionCounsellorId: null,
    admissionCoordinatorId: null,
    customerSupportId: null,
    tutorRecruiterId: null,
    tutorId: null
  };
}

function filled(value: FilterValues[keyof FilterValues]) {
  return value !== '' && value !== null;
}

export function activeFilterCount(filters: FilterValues, enabled: readonly FilterKey[] = ALL_FILTERS) {
  return enabled.filter((key) => FILTER_FIELDS[key].some((field) => filled(filters[field]))).length;
}

/** Copy only the filters this screen has turned on. */
export function filtersFor(source: FilterValues, enabled: readonly FilterKey[]): FilterValues {
  const next = emptyFilters();
  const allowed = new Set<keyof FilterValues>(enabled.flatMap((key) => FILTER_FIELDS[key]));
  for (const field of allowed) Object.assign(next, { [field]: source[field] });
  return next;
}

const QUERY_PARAMS: Record<keyof FilterValues, string> = {
  countryId: 'country_id',
  state: 'state',
  cityId: 'city_id',
  pincode: 'pincode',
  gradeId: 'grade_id',
  classId: 'class_id',
  board: 'board',
  subjectId: 'subject_id',
  status: 'status',
  profileStatus: 'profile_status',
  blocked: 'blocked',
  signupFrom: 'signup_from',
  signupTo: 'signup_to',
  lastActiveFrom: 'last_active_from',
  lastActiveTo: 'last_active_to',
  academicCounsellorId: 'academic_counsellor_id',
  admissionCounsellorId: 'admission_counsellor_id',
  admissionCoordinatorId: 'admission_coordinator_id',
  customerSupportId: 'customer_support_id',
  tutorRecruiterId: 'tutor_recruiter_id',
  tutorId: 'tutor_id'
};

/** Query params for filters that are turned on and have a value. Empty filters are omitted. */
export function filterQueryParams(
  filters: FilterValues,
  enabled: readonly FilterKey[] = ALL_FILTERS
): Record<string, string | number> {
  const selected = filtersFor(filters, enabled);
  const params: Record<string, string | number> = {};
  for (const field of Object.keys(QUERY_PARAMS) as (keyof FilterValues)[]) {
    const value = selected[field];
    if (value === '' || value === null) continue;
    params[QUERY_PARAMS[field]] = value;
  }
  return params;
}
