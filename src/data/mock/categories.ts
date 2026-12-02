import { TestCategory } from '@/models/test';

export const SEED_CATEGORIES: TestCategory[] = [
  {
    id: 'hematology',
    name: 'Hematology',
    description: 'Blood cell counts, hemoglobin & anemia screening',
    iconName: 'Droplet',
    accentColor: '#DC2626',
  },
  {
    id: 'biochemistry',
    name: 'Biochemistry',
    description: 'Liver, kidney, electrolytes & vitamin panels',
    iconName: 'FlaskConical',
    accentColor: '#1D6FD8',
  },
  {
    id: 'diabetes',
    name: 'Diabetes',
    description: 'Blood glucose & 3-month HbA1c monitoring',
    iconName: 'Activity',
    accentColor: '#0D9488',
  },
  {
    id: 'thyroid',
    name: 'Thyroid',
    description: 'TSH, T3 & T4 hormone evaluation',
    iconName: 'HeartPulse',
    accentColor: '#7C3AED',
  },
  {
    id: 'lipid-profile',
    name: 'Lipid Profile',
    description: 'Cholesterol, HDL, LDL & triglyceride checks',
    iconName: 'Stethoscope',
    accentColor: '#D97706',
  },
  {
    id: 'clinical-pathology',
    name: 'Clinical Pathology',
    description: 'Urine analysis & culture screenings',
    iconName: 'Microscope',
    accentColor: '#0284C7',
  },
  {
    id: 'immunology',
    name: 'Immunology',
    description: 'Inflammation, allergy & immune markers',
    iconName: 'ShieldCheck',
    accentColor: '#059669',
  },
];
