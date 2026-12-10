export type ChoiceMap = Record<string, string>;

export const choiceLabels = (choices: ChoiceMap) => Object.values(choices);

export const choiceOptions = (choices: ChoiceMap) => Object.entries(choices).map(([value, label]) => ({ value, label }));

export const genderChoices: ChoiceMap = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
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

export const weekdayChoices: ChoiceMap = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun'
};

export const timeSlotChoices: ChoiceMap = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night'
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

export const boards = ['CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board', 'NIOS', 'Other'];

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

/** Stored value and label are the same string the student profile API expects. */
export const exactChoices = (values: readonly string[]): ChoiceMap =>
  Object.fromEntries(values.map((value) => [value, value]));

export const studentGenderChoices = exactChoices(['Male', 'Female', 'Other', 'Prefer not to say']);

export const studentReligionChoices = exactChoices([
  'Hindu',
  'Muslim',
  'Sikh',
  'Christian',
  'Jain',
  'Buddhist',
  'Zoroastrian (Parsi)',
  'Jewish',
  'Baháʼí',
  'Indigenous / Tribal',
  'Other',
  'No Preference'
]);

export const studentBoardChoices = exactChoices(['CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board', 'NIOS', 'Other']);

export const studentMediumChoices = exactChoices(['English', 'Hindi', 'Regional', 'Other']);

export const studentSyllabusTypeChoices = exactChoices(['Annual', 'Semester', 'Trimester']);

export const studentStreamChoices = exactChoices([
  'Science',
  'Science – PCM',
  'Science – PCB',
  'Science – PCMB',
  'Commerce',
  'Commerce with Mathematics',
  'Commerce without Mathematics',
  'Arts',
  'Arts & Humanities',
  'General',
  'Vocational',
  'Other'
]);

export const studentDisciplineChoices = exactChoices([
  'Science',
  'Commerce',
  'Arts & Humanities',
  'Engineering & Technology',
  'Computer Science & IT',
  'Management',
  'Medical & Healthcare',
  'Pharmacy',
  'Law',
  'Education',
  'Architecture & Design',
  'Hotel Management',
  'Professional Studies',
  'Other'
]);

export const studentLearningModeChoices = exactChoices(['Online', 'Offline', 'Hybrid', 'Flexible']);

export const studentServiceTypeChoices = exactChoices([
  'Home Tutor',
  'Online Tutor',
  'Hybrid Tutor',
  'Shadow Tutor',
  'Travel Tutor',
  'Live in Tutor',
  'Special Educators',
  'Homeschooling support',
  'Other'
]);

export const studentRequirementTypeChoices = exactChoices([
  'Academic tuition',
  'Competitive exam prep',
  'Language',
  'Other'
]);

export const studentExamCategoryChoices = exactChoices([
  'School Entrance',
  'Engineering Entrance',
  'Medical Entrance',
  'University Entrance',
  'Management Entrance',
  'Law Entrance',
  'Government Recruitment',
  'Defence',
  'Teaching Eligibility',
  'Professional Examination',
  'Olympiad',
  'Other'
]);

export const studentDocumentTypeChoices = exactChoices([
  'Student Profile Photograph',
  'School / College ID',
  'Academic Report Card',
  'Assignment / Syllabus',
  'Academic Certificates',
  'Learning Support Assessment',
  'Learning Plan / Educational Report',
  'Address Proof',
  'Parent / Guardian Verification',
  'Additional Documents'
]);

export const studentGuardianTagChoices = exactChoices([
  'Primary Contact',
  'Billing',
  'Academic',
  'Tutor Allocation',
  'Fee Payment',
  'Class Schedule'
]);

export const studentProfessionChoices = exactChoices([
  'Salaried Employee',
  'Government Employee',
  'Private Employee',
  'Business Owner',
  'Self-employed',
  'Homemaker',
  'Retired',
  'Other',
  'Prefer Not to Say'
]);

export const studentProfileStatusChoices = exactChoices(['In-compete', 'Verification Pending', 'Profile Verified']);

export const studentPriorityChoices = exactChoices(['High', 'Medium', 'Low']);

export const studentPerformanceChoices = exactChoices(['Below Average', 'Average', 'Above Average', 'Excellent']);

export const studentSessionChoices = exactChoices(['1 Hour', '1.5 Hours', '2 Hours', 'Custom']);

export const studentAddressTypeChoices = exactChoices(['Permanent', 'Current', 'Hostel', 'Other', 'Service']);

export const studentClassModeChoices = exactChoices([
  'Online',
  "Offline - Student's Home",
  "Offline - Tutor's Place",
  'Tuition Center',
  'Coaching Center',
  'Hybrid'
]);

export const studentBatchChoices = exactChoices([
  'One-on-One',
  'Group (2–5)',
  'Small Batch (6–15)',
  'Large Batch / Coaching'
]);

export const studentWeekChoices = exactChoices(['Weekdays', 'Weekends', 'Both']);

export const studentWeekdayChoices = exactChoices([
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
]);

export const studentBudgetChoices = exactChoices([
  '₹3,000 – ₹5,000',
  '₹5,000 – ₹10,000',
  '₹10,000 – ₹15,000',
  '₹15,000 – ₹20,000',
  '₹20,000+'
]);

export const studentHireChoices = exactChoices([
  'Immediately',
  'Within a Week',
  'Within a Month',
  'Next Academic Session'
]);

export const studentTutorGenderChoices = exactChoices(['Male', 'Female', 'No Preference']);

export const studentAgeChoices = exactChoices(['20–30', '30–45', '31–45', '45+', '46+', 'No Preference']);

export const studentTutorTypeChoices = exactChoices([
  'College Student',
  'College-going Student',
  'Graduate',
  'Postgraduate',
  'School Teacher',
  'College Lecturer',
  'Coaching Faculty',
  'Coaching Tutor',
  'Professional Home Tutor',
  'Special Educator',
  'Anyone',
  'No Preference'
]);

export const studentQualificationChoices = exactChoices([
  '12th Passed',
  'Undergraduate',
  'Graduate',
  'Post Graduate',
  'PhD',
  'Professional Certification',
  'Teaching Certification',
  'No Preference'
]);

export const studentExperienceChoices = exactChoices(['0–2 years', '3–5 years', '6–10 years', '10+ years', 'No Preference']);

export const studentTeachingStyleChoices = exactChoices([
  'Strict',
  'Friendly',
  'Exam-Oriented',
  'Concept-Oriented',
  'Adaptive/Flexible',
  'Anyone'
]);

export const studentRelationChoices = exactChoices([
  'Father',
  'Mother',
  'Guardian',
  'Legal Guardian',
  'Relative',
  'Other'
]);

export const studentJobTypeChoices = exactChoices(['Government', 'Private', 'Self-employed', 'Not Applicable', 'Other']);

export const studentIncomeChoices = exactChoices(['₹1–4 Lacs', '₹5–9 Lacs', '₹10–14 Lacs', '₹15+ Lacs']);

export const studentCourseChoices = exactChoices([
  'BA',
  'BCom',
  'BSc',
  'BBA',
  'MCA',
  'MSc',
  'MCom',
  'BCA',
  'MA',
  'MBA',
  'BTech',
  'MTech',
  'PhD',
  'LLB',
  'LLM',
  'Other',
  'BS',
  'B.Sc.',
  'B.Sc. (Hons.)',
  'B.Com.',
  'B.Com. (Hons.)',
  'BA (Hons.)',
  'BFA',
  'MFA',
  'BE',
  'ME',
  'B.Sc. IT',
  'B.Sc. Computer Science',
  'M.Sc.',
  'M.Sc. IT',
  'M.Sc. Computer Science',
  'M.Com.',
  'BBM',
  'BMS',
  'MMS',
  'PGDM',
  'MBBS',
  'BDS',
  'BAMS',
  'BHMS',
  'BPT',
  'B.Sc. Nursing',
  'MD',
  'MS (Medical)',
  'MDS',
  'MPT',
  'M.Sc. Nursing',
  'B.Pharm.',
  'M.Pharm.',
  'BA LLB',
  'BBA LLB',
  'B.Com. LLB',
  'B.Ed.',
  'B.El.Ed.',
  'Integrated B.Ed.',
  'M.Ed.',
  'MA Education',
  'B.Arch.',
  'B.Des.',
  'M.Arch.',
  'M.Des.',
  'BHM',
  'B.Sc. Hospitality',
  'MHM',
  'M.Sc. Hospitality',
  'Other Undergraduate Course',
  'Other Postgraduate Course'
]);

export const studentClassLocationChoices = exactChoices([
  "Student's Home",
  "Tutor's Home",
  'Tuition Centre',
  'Coaching Centre',
  'Other'
]);

export const studentRegistrationChoices = exactChoices([
  'Student Registration',
  'Parent/Guardian Registration',
  'Other'
]);

export const studentMaritalChoices = exactChoices(['Single', 'Married', 'Widow', 'No Preference']);

export const studentLanguageChoices = exactChoices([
  'Marathi',
  'Kannada',
  'Telugu',
  'Tamil',
  'Urdu',
  'Hindi',
  'English',
  'Bengoli',
  'Bhojpuri',
  'Assamese',
  'Kashmiri',
  'Malayalam',
  'Nepali',
  'Odia',
  'Punjabi',
  'Sindhi',
  'Sanskrit',
  'Tulu',
  'French',
  'Japanese',
  'Korean',
  'Spanish',
  'German',
  'Italian',
  'Portuguese',
  'Russian',
  'Turkish',
  'Arabic',
  'Regional Language',
  'Bilingual',
  'No Preference'
]);

export const studentHobbyChoices = exactChoices([
  'Reading',
  'Sports',
  'Music',
  'Singing',
  'Dance',
  'Drawing',
  'Painting',
  'Arts & Crafts',
  'Coding',
  'Robotics',
  'Gaming',
  'Public Speaking',
  'Photography',
  'Writing',
  'Travelling',
  'Volunteering',
  'Other',
  'No Preference'
]);

export const studentReferralChoices = exactChoices([
  'Google Search',
  'Justdial / Sulekha',
  'Social Media',
  'Word of Mouth',
  'Referral',
  'School Recommendation',
  'Channel Partner / Agent',
  'Event / Seminar',
  'WhatsApp / SMS',
  'Other'
]);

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
