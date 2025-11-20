export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const APP_NAME = 'KL Alumni Platform';

export const ROLES = {
  ALUMNI: 'alumni',
  STUDENT: 'student',
  FACULTY: 'faculty',
  ADMIN: 'admin'
};

export const JOB_TYPES = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  REMOTE: 'Remote'
};

export const EVENT_TYPES = {
  NETWORKING: 'Networking',
  WORKSHOP: 'Workshop',
  SEMINAR: 'Seminar',
  REUNION: 'Reunion',
  SOCIAL: 'Social',
  PROFESSIONAL: 'Professional'
};

export const DONATION_CAMPAIGNS = {
  SCHOLARSHIP: 'Student Scholarship Fund',
  INFRASTRUCTURE: 'Infrastructure Development',
  RESEARCH: 'Research & Innovation',
  SPORTS: 'Sports & Recreation'
};

export const DEPARTMENTS = [
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil Engineering',
  'Information Technology',
  'Electrical',
  'Biotechnology',
  'Chemical Engineering'
];

export const BATCH_YEARS = Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString());

export const SKILLS = [
  'JavaScript',
  'Python',
  'Java',
  'React',
  'Node.js',
  'Angular',
  'Vue.js',
  'AWS',
  'Docker',
  'Kubernetes',
  'Machine Learning',
  'Data Science',
  'DevOps',
  'Product Management',
  'UI/UX Design'
];

export const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Singapore',
  'Germany',
  'UAE'
];
