import { DiagnosticTest, TestCatalogueQuery, TestCategory } from '@/models/test';

export interface ICatalogueRepository {
  getCategories(): Promise<TestCategory[]>;
  getTests(query?: TestCatalogueQuery): Promise<DiagnosticTest[]>;
  getPopularTests(): Promise<DiagnosticTest[]>;
  getTestById(testId: string): Promise<DiagnosticTest>;
  getTestsByIds(testIds: string[]): Promise<DiagnosticTest[]>;
}
