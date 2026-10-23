export type ChoiceMap = Record<string, string>;

export const choiceLabels = (choices: ChoiceMap) => Object.values(choices);

export const choiceOptions = (choices: ChoiceMap) => Object.entries(choices).map(([value, label]) => ({ value, label }));

export const genderChoices: ChoiceMap = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  prefer_not_to_say: 'Prefer not to say'
};

export const basicGenderChoices: ChoiceMap = {
  male: 'Male',
  female: 'Female',
  other: 'Other'
};

export const streamChoices: ChoiceMap = {
  science: 'Science',
  commerce: 'Commerce',
  arts: 'Arts',
  general: 'General'
};

export const boardChoices: ChoiceMap = {
  cbse: 'CBSE',
  icse: 'ICSE',
  ib: 'IB',
  igcse: 'IGCSE',
  state_board: 'State board',
  other: 'Other'
};

export const learningModeChoices: ChoiceMap = {
  online: 'Online',
  offline: 'Offline',
  hybrid: 'Hybrid'
};

export const languageChoices: ChoiceMap = {
  english: 'English',
  hindi: 'Hindi',
  regional: 'Regional',
  other: 'Other',
  no_preference: 'No preference'
};

export const addressTypeChoices: ChoiceMap = {
  permanent: 'Permanent',
  current: 'Current',
  hostel: 'Hostel'
};

export const offlineLocationChoices: ChoiceMap = {
  student_home: 'Student home',
  tutor_home: 'Tutor home',
  tuition_centre: 'Tuition centre',
  coaching_centre: 'Coaching centre'
};

export const batchChoices: ChoiceMap = {
  one_on_one: 'One to one',
  group_2_5: 'Group (2–5)',
  small_batch_6_15: 'Small batch (6–15)',
  large_batch: 'Large batch'
};

export const weekChoices: ChoiceMap = {
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  both: 'Both'
};

export const budgetChoices: ChoiceMap = {
  '3000_5000': '₹3,000–5,000',
  '5000_10000': '₹5,000–10,000',
  '10000_15000': '₹10,000–15,000',
  '15000_20000': '₹15,000–20,000',
  '20000_plus': '₹20,000+',
  custom: 'Custom'
};

export const hiringChoices: ChoiceMap = {
  immediately: 'Immediately',
  within_week: 'Within a week',
  within_month: 'Within a month',
  next_academic_session: 'Next academic session'
};

export const planChoices: ChoiceMap = {
  gold: 'Gold',
  diamond: 'Diamond',
  platinum: 'Platinum'
};

export const tutorGenderChoices: ChoiceMap = {
  male: 'Male',
  female: 'Female',
  no_preference: 'No preference'
};

export const religionChoices: ChoiceMap = {
  hindu: 'Hindu',
  muslim: 'Muslim',
  sikh: 'Sikh',
  christian: 'Christian',
  jain: 'Jain',
  buddhist: 'Buddhist',
  no_preference: 'No preference'
};

export const agePreferenceChoices: ChoiceMap = {
  young_20_30: 'Young (20–30)',
  experienced_30_45: 'Experienced (30–45)',
  senior_45_plus: 'Senior (45+)',
  no_preference: 'No preference'
};

export const tutorTypeChoices: ChoiceMap = {
  college_student: 'College student',
  college_graduate: 'College graduate',
  school_teacher: 'School teacher',
  college_lecturer: 'College lecturer',
  coaching_tutor: 'Coaching tutor',
  professional_home_tutor: 'Professional home tutor',
  anyone: 'Anyone'
};

export const qualificationChoices: ChoiceMap = {
  graduate: 'Graduate',
  post_graduate: 'Post graduate',
  phd: 'PhD',
  professional_certification: 'Professional certification'
};

export const experienceChoices: ChoiceMap = {
  beginner_0_2: 'Beginner (0–2 years)',
  intermediate_3_5: 'Intermediate (3–5 years)',
  experienced_6_10: 'Experienced (6–10 years)',
  expert_10_plus: 'Expert (10+ years)',
  no_preference: 'No preference'
};

export const teachingStyleChoices: ChoiceMap = {
  strict: 'Strict',
  friendly_supportive: 'Friendly and supportive',
  exam_oriented: 'Exam oriented',
  concept_oriented: 'Concept oriented',
  adaptive_flexible: 'Adaptive and flexible',
  anyone: 'Anyone'
};

export const relationshipChoices: ChoiceMap = {
  father: 'Father',
  mother: 'Mother',
  guardian: 'Guardian',
  other: 'Other'
};

export const professionChoices: ChoiceMap = {
  business: 'Business',
  job: 'Job',
  politician: 'Politician',
  homemaker: 'Homemaker',
  retired: 'Retired',
  other: 'Other'
};

export const jobTypeChoices: ChoiceMap = {
  government: 'Government',
  private: 'Private',
  self_employed: 'Self employed',
  na: 'Not applicable'
};

export const incomeChoices: ChoiceMap = {
  '1_4_lakhs': '₹1–4 lakhs',
  '5_9_lakhs': '₹5–9 lakhs',
  '10_14_lakhs': '₹10–14 lakhs',
  '15_plus_lakhs': '₹15+ lakhs'
};

export const documentTypeChoices: ChoiceMap = {
  report_card: 'Report card',
  assignment: 'Assignment',
  id_proof: 'ID proof',
  school_id: 'School ID',
  other: 'Other'
};

export const roleChoices: ChoiceMap = {
  billing: 'Billing',
  academic: 'Academic',
  emergency: 'Emergency',
  approval: 'Approval',
  primary: 'Primary contact'
};

export const grades = [
  'Nursery',
  'LKG',
  'UKG',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
  'UG',
  'PG'
];

export const boards = ['CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board', 'Other'];

export const subjects = [
  'Math',
  'Science',
  'English',
  'Hindi',
  'Physics',
  'Chemistry',
  'Biology',
  'History',
  'Geography',
  'Economics',
  'Commerce',
  'Accounts',
  'Computer Science',
  'Art',
  'Music',
  'Physical Education',
  'Sanskrit',
  'French',
  'German',
  'Other'
];

export const interactionLanguages = ['English', 'Hindi', 'Regional', 'Other'];

export const syllabusCoverage = ['Full Syllabus', 'Subject-Specific', 'Exam-Oriented'];

export const syllabusTypes = ['Annual', 'Semester', 'Trimester'];

export const yesNo = ['Yes', 'No'];

export const classLocations = [
  'Online',
  "Offline (Student's Home)",
  "Offline (Tutor's Place)",
  'Offline (Tuition Center)',
  'Offline (Coaching Center)',
  'Hybrid'
];

export const batchSizes = [
  'One-on-One (Individual)',
  'Group Tuition (2–5 students)',
  'Small Batch (6–15 students)',
  'Large Batch/Coaching'
];

export const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const dayParts = ['Morning', 'Afternoon', 'Evening', 'Night', 'Midnight', 'Custom'];

export const sessionDurations = ['1 hr', '1.5 hrs', '2 hrs', 'Other'];

export const budgetBands = ['₹3K–₹5K', '₹5K–₹10K', '₹10K–₹15K', '₹15K–₹20K', '₹20K+', 'Custom'];

export const hiringTimelines = ['Immediately', 'Within a Week', 'Within a Month', 'In Next Academic Session'];

export const tutorGenders = ['Male', 'Female', 'No Preference'];

export const religions = ['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'No Preference'];

export const tutorAges = ['Young (20–30)', 'Experienced (30–45)', 'Senior (45+)', 'No Preference'];

export const tutorTypes = [
  'College-going Student',
  'College Completed',
  'School Teacher',
  'College Lecturer',
  'Coaching Tutor',
  'Professional Home Tutor',
  'Anyone'
];

export const qualifications = ['Graduate', 'Post-Graduate', 'PhD', 'Professional Certification (CA, CS, JEE/NEET Faculty, etc.)'];

export const experiences = ['0–2 yrs (Beginner)', '3–5 yrs (Intermediate)', '6–10 yrs (Experienced)', '10+ yrs (Expert)'];

export const tutorLanguages = ['English', 'Hindi', 'Regional', 'No Preference'];

export const teachingStyles = [
  'Strict/Disciplinarian',
  'Friendly/Supportive',
  'Exam-Oriented',
  'Concept-Oriented',
  'Adaptive/Flexible',
  'Anyone'
];

export const parentJobTypes = ['Govt', 'Private', 'Self-employed', 'NA'];

export const parentIncomes = ['1–4 Lacs', '5–9 Lacs', '10–14 Lacs', '15+ Lacs'];

export const referralSources = [
  'Google Search',
  'Justdial / Sulekha',
  'Social Media (Facebook / Instagram / LinkedIn / YouTube / WhatsApp)',
  'Word of Mouth (Family/Friends/Relatives)',
  'Referral (Parent / Student / Tutor / Employee / Partner)',
  'School/College Recommendation',
  'Channel Partner / Agent',
  'Flyer / Poster / Newspaper Ad',
  'Events / Seminars / Workshops',
  'WhatsApp / SMS Campaign',
  'Others'
];

export const formAddressTypes = [
  { value: 'Permanent', label: 'Permanent' },
  { value: 'Temporary', label: 'Temporary' }
];

export const genderLabels = choiceLabels(genderChoices);
export const learningModeLabels = choiceLabels(learningModeChoices);
export const streamLabels = choiceLabels(streamChoices);
export const addressTypeLabels = choiceLabels(addressTypeChoices);
export const weekLabels = choiceLabels(weekChoices);
export const planLabels = choiceLabels(planChoices);
export const relationshipLabels = choiceLabels(relationshipChoices);
export const professionLabels = choiceLabels(professionChoices);
export const learningModeOptions = choiceOptions(learningModeChoices);
export const basicGenderOptions = choiceOptions(basicGenderChoices);
