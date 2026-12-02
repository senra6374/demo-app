export type TestCategoryId =
  | 'hematology'
  | 'biochemistry'
  | 'diabetes'
  | 'thyroid'
  | 'lipid-profile'
  | 'clinical-pathology'
  | 'immunology';

export interface TestCategory {
  id: TestCategoryId;
  name: string;
  description: string;
  iconName: string;
  accentColor: string;
}

export type SampleType =
  | 'Blood (EDTA)'
  | 'Blood (Serum)'
  | 'Blood (Fluoride)'
  | 'Urine'
  | 'Urine (Culture)';

export interface TestParameterDefinition {
  id: string;
  name: string;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
  referenceText: string;
  patientFriendlyNote: string;
}

export interface DiagnosticTest {
  id: string;
  code: string;
  name: string;
  shortName: string;
  categoryId: TestCategoryId;
  categoryName: string;
  description: string;
  price: number;
  sampleType: SampleType;
  fastingRequired: boolean;
  fastingHours?: number;
  preparationInstructions: string[];
  estimatedTurnaroundText: string;
  turnaroundHours: number;
  isPopular: boolean;
  parameters: TestParameterDefinition[];
  isDemoRecord: true;
}

export type TestSortOption = 'RECOMMENDED' | 'PRICE_ASC' | 'PRICE_DESC' | 'FASTEST';

export interface TestCatalogueQuery {
  search?: string;
  categoryId?: TestCategoryId | 'ALL';
  sortBy?: TestSortOption;
}
