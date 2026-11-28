export type EmploymentStatus = 'Active' | 'Probation' | 'Resigned';
export type EmploymentType = 'Full-time' | 'Contract' | 'Intern';
export type Designation = 'HR Executive' | 'HR Manager' | 'Compliance Officer' | 'Talent Acquisition Lead';

export const documentCategories = [
  'Offer Letter',
  'ID Proofs',
  'Experience Certificates',
  'Appraisal Letters',
  'Salary Slips',
  'Policy Documents',
  'Contracts'
] as const;

export type DocumentCategory = (typeof documentCategories)[number];

export type AddressKind = 'Permanent' | 'Current';

export interface StaffAddress {
  kind: AddressKind;
  address: string;
  city: string;
  pincode: string;
}

export interface StaffContact {
  name: string;
  relationship: string;
  mobile: string;
}

export type BankAccountType = 'Savings' | 'Current';

export interface BankDetails {
  accountHolder: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
  accountType: BankAccountType;
}

export interface CounsellorProfile {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  mobile: string;
  email: string;
  addresses: StaffAddress[];
  emergencyContacts: StaffContact[];
  bank: BankDetails;
  employeeId: string;
  designation: Designation;
  department: string;
  reportingManager: string;
  dateOfJoining: string;
  workLocation: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  lastActive: string;
  picture?: string;
}

export interface StaffDocument {
  id: string;
  category: DocumentCategory;
  title: string;
  reference: string;
  updatedOn: string;
  autoUpdated: boolean;
}

export interface ProfileField {
  key?: string;
  label: string;
  value: string;
  wide?: boolean;
  kind?: 'text' | 'chip' | 'status';
}

export const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Counsellor Profile',
    breadcrumbs: [
      { title: 'Home', disabled: false, to: { name: 'Default' } },
      { title: 'Counsellors', disabled: true },
      { title: 'Profile', disabled: true }
    ]
  }
};

export const profileSections = [
  { key: 'personal', navTitle: 'Personal', title: 'Personal Information' },
  { key: 'address', navTitle: 'Address', title: 'Address' },
  { key: 'emergency', navTitle: 'Emergency', title: 'Emergency Contact' },
  { key: 'employment', navTitle: 'Employment', title: 'Employment' },
  { key: 'bank', navTitle: 'Bank', title: 'Bank Details' },
  { key: 'documents', navTitle: 'Documents', title: 'My Documents' }
] as const;

export const statusColor = (status: string) => {
  if (status === 'Active') return 'success';
  if (status === 'Probation') return 'warning';
  return 'error';
};

export const dummyCounsellor: CounsellorProfile = {
  firstName: 'Ananya',
  lastName: 'Sharma',
  gender: 'Female',
  dateOfBirth: '12 Mar 1994',
  mobile: '+91 98450 22118',
  email: 'ananya.sharma@indianmentors.example',
  addresses: [
    {
      kind: 'Permanent',
      address: 'Flat 12, Lake View Apartments, MG Road',
      city: 'Jaipur',
      pincode: '302001'
    },
    {
      kind: 'Current',
      address: 'Flat 204, Maple Residency, 12th Main, Indiranagar',
      city: 'Bengaluru',
      pincode: '560038'
    }
  ],
  emergencyContacts: [
    { name: 'Vikram Sharma', relationship: 'Brother', mobile: '+91 98450 77821' },
    { name: 'Meera Sharma', relationship: 'Mother', mobile: '+91 98290 11024' }
  ],
  bank: {
    accountHolder: 'Ananya Sharma',
    bankName: 'HDFC Bank',
    branch: 'Koramangala, Bengaluru',
    accountNumber: '50100234824821',
    ifsc: 'HDFC0001842',
    accountType: 'Savings'
  },
  employeeId: 'IM-HR-0142',
  designation: 'HR Manager',
  department: 'Human Resources',
  reportingManager: 'Meera Iyer',
  dateOfJoining: '15 Jun 2022',
  workLocation: 'Bengaluru — Koramangala',
  employmentType: 'Full-time',
  status: 'Active',
  lastActive: 'Today'
};

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Late' | 'Leave' | 'Absent';
  detail: string;
}

export interface PayoutRow {
  period: string;
  amount: string;
  status: 'Paid' | 'Processing';
  reference: string;
}

export const attendanceRecords: AttendanceRecord[] = [
  { date: '2026-10-01', status: 'Present', detail: 'In 9:31 AM' },
  { date: '2026-10-02', status: 'Present', detail: 'In 9:27 AM' },
  { date: '2026-10-05', status: 'Present', detail: 'In 9:29 AM' },
  { date: '2026-10-06', status: 'Late', detail: 'In 10:06 AM' },
  { date: '2026-10-07', status: 'Present', detail: 'In 9:24 AM' },
  { date: '2026-10-08', status: 'Present', detail: 'In 9:33 AM' },
  { date: '2026-10-09', status: 'Present', detail: 'In 9:26 AM' },
  { date: '2026-10-12', status: 'Present', detail: 'In 9:30 AM' },
  { date: '2026-10-13', status: 'Present', detail: 'In 9:22 AM' },
  { date: '2026-10-14', status: 'Absent', detail: 'No check-in' },
  { date: '2026-10-15', status: 'Present', detail: 'In 9:28 AM' },
  { date: '2026-10-16', status: 'Leave', detail: 'Casual leave' },
  { date: '2026-10-19', status: 'Present', detail: 'In 9:35 AM' },
  { date: '2026-10-20', status: 'Present', detail: 'In 9:25 AM' },
  { date: '2026-10-21', status: 'Late', detail: 'In 10:14 AM' },
  { date: '2026-10-22', status: 'Present', detail: 'In 9:28 AM' },
  { date: '2026-10-23', status: 'Present', detail: 'In 9:32 AM' }
];

export const payoutSummary = [
  { label: 'Monthly gross', value: '₹85,000' },
  { label: 'Last payout', value: '₹72,400' },
  { label: 'Paid on', value: '01 Oct 2026' },
  { label: 'Next payout', value: '01 Nov 2026' }
];

export const payoutRows: PayoutRow[] = [
  { period: 'Sep 2026', amount: '₹72,400', status: 'Paid', reference: 'PAY-2026-09' },
  { period: 'Aug 2026', amount: '₹72,400', status: 'Paid', reference: 'PAY-2026-08' },
  { period: 'Jul 2026', amount: '₹71,850', status: 'Paid', reference: 'PAY-2026-07' }
];

export const settingsFields = [
  { label: 'Portal login email', value: 'ananya.sharma@indianmentors.example' },
  { label: 'Mobile number', value: '+91 98450 22118' },
  { label: 'Email alerts', value: 'On' },
  { label: 'SMS alerts', value: 'On' },
  { label: 'Password', value: 'Last changed 12 Jan 2026' }
];

export const personalFields = (profile: CounsellorProfile): ProfileField[] => [
  { key: 'firstName', label: 'First Name', value: profile.firstName },
  { key: 'lastName', label: 'Last Name', value: profile.lastName },
  { key: 'gender', label: 'Gender', value: profile.gender },
  { key: 'dateOfBirth', label: 'Date of Birth', value: profile.dateOfBirth },
  { key: 'mobile', label: 'Mobile Number', value: profile.mobile },
  { key: 'email', label: 'Email (Portal Login Email)', value: profile.email }
];

export const bankFields = (profile: CounsellorProfile): ProfileField[] => [
  { key: 'accountHolder', label: 'Account Holder', value: profile.bank.accountHolder },
  { key: 'bankName', label: 'Bank Name', value: profile.bank.bankName },
  { key: 'branch', label: 'Branch', value: profile.bank.branch },
  { key: 'accountNumber', label: 'Account Number', value: profile.bank.accountNumber },
  { key: 'ifsc', label: 'IFSC', value: profile.bank.ifsc },
  { key: 'accountType', label: 'Account Type', value: profile.bank.accountType, kind: 'chip' }
];

export const maskedAccountLabel = (bank: BankDetails) => `•••• ${bank.accountNumber.slice(-4)}`;

export const employmentFields = (profile: CounsellorProfile): ProfileField[] => [
  { key: 'employeeId', label: 'Employee ID', value: profile.employeeId },
  { key: 'designation', label: 'Designation', value: profile.designation, kind: 'chip' },
  { key: 'department', label: 'Department', value: profile.department },
  { key: 'reportingManager', label: 'Reporting Manager', value: profile.reportingManager },
  { key: 'dateOfJoining', label: 'Date of Joining', value: profile.dateOfJoining },
  { key: 'workLocation', label: 'Work Location', value: profile.workLocation },
  { key: 'employmentType', label: 'Employment Type', value: profile.employmentType, kind: 'chip' },
  { key: 'status', label: 'Status', value: profile.status, kind: 'status' }
];

export const dummyDocuments: StaffDocument[] = [
  {
    id: 'offer-letter',
    category: 'Offer Letter',
    title: 'Offer letter',
    reference: 'IM/HR/OL/2022/0142',
    updatedOn: '10 Jun 2022',
    autoUpdated: false
  },
  {
    id: 'aadhaar',
    category: 'ID Proofs',
    title: 'Aadhaar (masked)',
    reference: 'XXXX XXXX 4821',
    updatedOn: '08 Jun 2022',
    autoUpdated: false
  },
  {
    id: 'pan',
    category: 'ID Proofs',
    title: 'PAN',
    reference: 'ABCDE1234F',
    updatedOn: '08 Jun 2022',
    autoUpdated: false
  },
  {
    id: 'experience',
    category: 'Experience Certificates',
    title: 'Previous employer experience certificate',
    reference: 'EXP-2019-088',
    updatedOn: '01 Jun 2022',
    autoUpdated: false
  },
  {
    id: 'appraisal-2025',
    category: 'Appraisal Letters',
    title: 'Appraisal letter FY 2024–25',
    reference: 'IM/HR/APR/2025/0142',
    updatedOn: '02 Apr 2025',
    autoUpdated: false
  },
  {
    id: 'appraisal-2024',
    category: 'Appraisal Letters',
    title: 'Appraisal letter FY 2023–24',
    reference: 'IM/HR/APR/2024/0142',
    updatedOn: '28 Mar 2024',
    autoUpdated: false
  },
  {
    id: 'slip-sep',
    category: 'Salary Slips',
    title: 'Salary slip — Sep 2026',
    reference: 'PAY-2026-09',
    updatedOn: '01 Oct 2026',
    autoUpdated: false
  },
  {
    id: 'slip-aug',
    category: 'Salary Slips',
    title: 'Salary slip — Aug 2026',
    reference: 'PAY-2026-08',
    updatedOn: '01 Sep 2026',
    autoUpdated: false
  },
  {
    id: 'slip-jul',
    category: 'Salary Slips',
    title: 'Salary slip — Jul 2026',
    reference: 'PAY-2026-07',
    updatedOn: '01 Aug 2026',
    autoUpdated: false
  },
  {
    id: 'policy-handbook',
    category: 'Policy Documents',
    title: 'Employee handbook',
    reference: 'POL-HB-2026.3',
    updatedOn: '01 Oct 2026',
    autoUpdated: true
  },
  {
    id: 'policy-leave',
    category: 'Policy Documents',
    title: 'Leave and attendance policy',
    reference: 'POL-LV-2026.2',
    updatedOn: '15 Sep 2026',
    autoUpdated: true
  },
  {
    id: 'policy-conduct',
    category: 'Policy Documents',
    title: 'Code of conduct',
    reference: 'POL-CC-2026.1',
    updatedOn: '12 Aug 2026',
    autoUpdated: true
  },
  {
    id: 'contract-employment',
    category: 'Contracts',
    title: 'Employment agreement',
    reference: 'IM/HR/CON/2022/0142',
    updatedOn: '15 Jun 2022',
    autoUpdated: false
  },
  {
    id: 'contract-confidentiality',
    category: 'Contracts',
    title: 'Confidentiality agreement',
    reference: 'IM/HR/NDA/2022/0142',
    updatedOn: '15 Jun 2022',
    autoUpdated: false
  }
];
